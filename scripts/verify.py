#!/usr/bin/env python3
"""
Schnurr & Wusel — Automatische Projekt-Verifikation.

Prüft:
  1. ES-Modul-Syntax aller .js-Dateien unter src/ via macOS JavaScriptCore (jsc)
  2. Klammer-Balance ({ === }) & Kommentar-Integrität aller .css-Dateien unter styles/
     sowie die Kaskaden-Ladereihenfolge in index.html
  3. Konsistente ?v=N-Versionierung über index.html und alle src/**/*.js-Imports
  4. Gibt eine übersichtliche Zeilenstatistik (wc -l) aus

Exit-Code: 0 bei Erfolg, 1 bei mindestens einem Fehler.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
STYLES_DIR = ROOT / "styles"
INDEX_HTML = ROOT / "index.html"

DEFAULT_JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
EXPECTED_STYLES_ORDER = [
    "styles/base.css",
    "styles/hud.css",
    "styles/sheets.css",
    "styles/overlays.css",
    "styles/responsive.css",
]


def find_jsc() -> str | None:
    if os.path.isfile(DEFAULT_JSC) and os.access(DEFAULT_JSC, os.X_OK):
        return DEFAULT_JSC
    return shutil.which("jsc")


def count_lines(path: Path) -> int:
    with path.open("rb") as f:
        data = f.read()
    if not data:
        return 0
    return data.count(b"\n") + (0 if data.endswith(b"\n") else 1)


def check_js_modules() -> tuple[list[str], list[tuple[Path, int]]]:
    errors: list[str] = []
    stats: list[tuple[Path, int]] = []
    js_files = sorted(SRC_DIR.rglob("*.js"))

    if not js_files:
        errors.append("Keine .js-Dateien unter src/ gefunden.")
        return errors, stats

    jsc = find_jsc()
    if not jsc:
        errors.append(f"JavaScriptCore (jsc) nicht gefunden (erwartet unter {DEFAULT_JSC}).")
        return errors, stats

    # Batch-Prüfung per Einzelaufruf pro Datei für präzise Fehlermeldungen
    for js_path in js_files:
        stats.append((js_path, count_lines(js_path)))
        expr = f"checkModuleSyntax(readFile({json.dumps(str(js_path))}));"
        proc = subprocess.run(
            [jsc, "-e", expr],
            capture_output=True,
            text=True,
        )
        if proc.returncode != 0:
            rel = js_path.relative_to(ROOT)
            msg = (proc.stderr or proc.stdout).strip() or f"Exit-Code {proc.returncode}"
            errors.append(f"JS-Syntaxfehler in {rel}: {msg}")

    return errors, stats


def analyze_css_braces(text: str) -> tuple[int, int, int, bool, bool]:
    """Prüft rohe sowie String-/Kommentar-bewusste Klammer-Balance."""
    raw_open = text.count("{")
    raw_close = text.count("}")
    depth = 0
    min_depth = 0
    in_comment = False
    in_string: str | None = None
    i = 0
    n = len(text)

    while i < n:
        ch = text[i]
        if in_comment:
            if text[i : i + 2] == "*/":
                in_comment = False
                i += 2
                continue
            i += 1
            continue
        if in_string is not None:
            if ch == "\\":
                i += 2
                continue
            if ch == in_string:
                in_string = None
            i += 1
            continue
        if text[i : i + 2] == "/*":
            in_comment = True
            i += 2
            continue
        if ch in ('"', "'"):
            in_string = ch
            i += 1
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < min_depth:
                min_depth = depth
        i += 1

    return raw_open, raw_close, depth, (min_depth < 0), (in_comment or in_string is not None)


def check_css_files() -> tuple[list[str], list[tuple[Path, int, int]]]:
    errors: list[str] = []
    stats: list[tuple[Path, int, int]] = []

    if not STYLES_DIR.is_dir():
        errors.append("Verzeichnis styles/ existiert nicht.")
        return errors, stats

    css_files = sorted(STYLES_DIR.glob("*.css"))
    if not css_files:
        errors.append("Keine .css-Dateien unter styles/ gefunden.")
        return errors, stats

    for css_path in css_files:
        text = css_path.read_text(encoding="utf-8")
        lines = count_lines(css_path)
        raw_open, raw_close, final_depth, dipped_neg, unclosed = analyze_css_braces(text)
        stats.append((css_path, lines, raw_open))
        rel = css_path.relative_to(ROOT)

        if raw_open != raw_close:
            errors.append(f"CSS-Klammerfehler (roh) in {rel}: '{{'={raw_open}, '}}'={raw_close}")
        if final_depth != 0 or dipped_neg:
            errors.append(
                f"CSS-Klammer-Tiefe ungültig in {rel}: Endtiefe={final_depth}, negativ={dipped_neg}"
            )
        if unclosed:
            errors.append(f"Unbeendeter Kommentar oder String in {rel}")

    # Kaskaden-Reihenfolge in index.html prüfen
    if INDEX_HTML.is_file():
        html = re.sub(r"<!--.*?-->", "", INDEX_HTML.read_text(encoding="utf-8"), flags=re.S)
        found_links = re.findall(
            r'<link\b[^>]*rel=["\']stylesheet["\'][^>]*href=["\']([^"\'?#]+)(?:\?[^"\']*)?["\']',
            html,
            flags=re.I,
        )
        if found_links != EXPECTED_STYLES_ORDER:
            errors.append(
                f"Stylesheet-Kaskaden-Reihenfolge in index.html weicht ab:\n"
                f"  Erwartet: {EXPECTED_STYLES_ORDER}\n"
                f"  Gefunden: {found_links}"
            )
    else:
        errors.append("index.html nicht gefunden.")

    return errors, stats


def strip_js_comments(source: str) -> str:
    """Entfernt // und /* */ Kommentare zeilen-erhaltend, ohne Strings zu verändern."""
    out: list[str] = []
    i = 0
    n = len(source)
    in_str: str | None = None

    while i < n:
        ch = source[i]
        if in_str is not None:
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(source[i + 1])
                i += 2
                continue
            if ch == in_str:
                in_str = None
            i += 1
            continue

        if ch in ('"', "'", "`"):
            in_str = ch
            out.append(ch)
            i += 1
            continue
        if source[i : i + 2] == "//":
            while i < n and source[i] != "\n":
                i += 1
            continue
        if source[i : i + 2] == "/*":
            end = source.find("*/", i + 2)
            if end == -1:
                out.append("\n" * source[i:].count("\n"))
                break
            out.append("\n" * source[i : end + 2].count("\n"))
            i = end + 2
            continue

        out.append(ch)
        i += 1

    return "".join(out)


def check_versions() -> tuple[list[str], dict[str, list[tuple[str, int, str]]]]:
    errors: list[str] = []
    versions: dict[str, list[tuple[str, int, str]]] = {}

    # 1) index.html (nur lokale href/src außerhalb von HTML-Kommentaren)
    if INDEX_HTML.is_file():
        raw_html = INDEX_HTML.read_text(encoding="utf-8")
        # Kommentare durch Zeilenumbrüche gleicher Zeilenzahl ersetzen
        clean_html = re.sub(
            r"<!--.*?-->",
            lambda m: "\n" * m.group(0).count("\n"),
            raw_html,
            flags=re.S,
        )
        for m in re.finditer(
            r'\b(?:href|src)\s*=\s*(["\'])([^"\']+)\1',
            clean_html,
            flags=re.I,
        ):
            url = m.group(2)
            if re.match(r"^(?:https?:|//|data:)", url, flags=re.I):
                continue
            vm = re.search(r"\?v=(\d+)\b", url)
            if vm:
                line_no = clean_html[: m.start()].count("\n") + 1
                versions.setdefault(vm.group(1), []).append(("index.html", line_no, url))

    # 2) src/**/*.js (nur lokale Import-/Export-Spezifizierer außerhalb von Kommentaren)
    import_url_re = re.compile(
        r"""(?:from\s+|import\s*\(\s*|import\s+)(["'])([^"']+\?v=(\d+)(?:[^"']*))\1"""
    )
    for js_path in sorted(SRC_DIR.rglob("*.js")):
        rel = str(js_path.relative_to(ROOT))
        clean_js = strip_js_comments(js_path.read_text(encoding="utf-8"))
        for m in import_url_re.finditer(clean_js):
            url = m.group(2)
            ver = m.group(3)
            if re.match(r"^(?:https?:|//)", url, flags=re.I):
                continue
            line_no = clean_js[: m.start()].count("\n") + 1
            versions.setdefault(ver, []).append((rel, line_no, url))

    if not versions:
        errors.append("Keine ?v=N-Versionsparameter in index.html oder src/**/*.js gefunden.")
    elif len(versions) > 1:
        summary = ", ".join(f"?v={v} ({len(occ)}x)" for v, occ in sorted(versions.items()))
        details = []
        for ver, occ in sorted(versions.items()):
            sample = ", ".join(f"{f}:{ln}" for f, ln, _ in occ[:5])
            if len(occ) > 5:
                sample += f", … (+{len(occ) - 5})"
            details.append(f"  ?v={ver}: {sample}")
        errors.append(f"Inkonsistente ?v=N-Versionierung gefunden ({summary}):\n" + "\n".join(details))

    return errors, versions


def main() -> int:
    print("══════════════════════════════════════════════════════════════")
    print("  Schnurr & Wusel · Projekt-Verifikation")
    print("══════════════════════════════════════════════════════════════")

    all_errors: list[str] = []

    js_errors, js_stats = check_js_modules()
    all_errors.extend(js_errors)
    print(f"[{'OK' if not js_errors else 'FAIL'}] JS-Module (jsc checkModuleSyntax): {len(js_stats)} Dateien geprüft")

    css_errors, css_stats = check_css_files()
    all_errors.extend(css_errors)
    print(f"[{'OK' if not css_errors else 'FAIL'}] CSS-Stylesheets (Klammern & Kaskade): {len(css_stats)} Dateien geprüft")

    ver_errors, versions = check_versions()
    all_errors.extend(ver_errors)
    if len(versions) == 1:
        ver_num, occ = next(iter(versions.items()))
        print(f"[OK]   Versionierung: einheitlich ?v={ver_num} ({len(occ)} Referenzen)")
    else:
        print(f"[FAIL] Versionierung: {len(versions)} unterschiedliche Versionen gefunden")

    print("\n── Zeilenstatistik (wc -l) ───────────────────────────────────")
    css_total = 0
    for path, lines, braces in css_stats:
        css_total += lines
        rel = str(path.relative_to(ROOT))
        print(f"  {lines:6d}  {rel:<36s}  ({braces} Blöcke)")
    print(f"  {css_total:6d}  {'SUMME styles/*.css':<36s}")

    print("")
    js_total = 0
    for path, lines in js_stats:
        js_total += lines
        rel = str(path.relative_to(ROOT))
        print(f"  {lines:6d}  {rel}")
    print(f"  {js_total:6d}  {'SUMME src/**/*.js'}")

    html_lines = count_lines(INDEX_HTML) if INDEX_HTML.is_file() else 0
    print("")
    print(f"  {html_lines:6d}  index.html")
    print(f"  {css_total + js_total + html_lines:6d}  GESAMT (HTML + CSS + JS)")

    if all_errors:
        print("\n── FEHLER ────────────────────────────────────────────────────")
        for err in all_errors:
            print(f"  ✖ {err}")
        print("══════════════════════════════════════════════════════════════")
        return 1

    print("\n✅ Alle Prüfungen erfolgreich bestanden (0 Fehler)!")
    print("══════════════════════════════════════════════════════════════")
    return 0


if __name__ == "__main__":
    sys.exit(main())
