#!/usr/bin/env python3
"""
Schnurr & Wusel — Atomares Versions-Bump-Skript für ?v=N Cache-Busting.

Verwendung:
    python3 scripts/bump_version.py 28
    python3 scripts/bump_version.py 28 --dry-run

Aktualisiert atomar alle lokalen ?v=<alt>-Query-Strings in:
  - index.html (lokale href/src-Attribute außerhalb von HTML-Kommentaren)
  - src/**/*.js (lokale ES-Module-Import-/Export-Pfade außerhalb von Kommentaren)

Kommentare und externe URLs (http://, https://, //, data:) bleiben unangetastet.
"""

from __future__ import annotations

import argparse
import os
import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
INDEX_HTML = ROOT / "index.html"

EXTERNAL_URL_RE = re.compile(r"^(?:https?:|//|data:)", re.I)
HTML_ATTR_RE = re.compile(r'(\b(?:href|src)\s*=\s*)(["\'])([^"\']+)\2', re.I)
JS_IMPORT_RE = re.compile(
    r"""((?:from\s+|import\s*\(\s*|import\s+))(["'])([^"']+)\2"""
)
VERSION_QUERY_RE = re.compile(r"(\?v=)(\d+)\b")


def bump_html(text: str, new_version: str) -> tuple[str, int]:
    """Ersetzt ?v=<alt> nur in lokalen href/src-Attributen außerhalb von HTML-Kommentaren."""
    count = 0
    parts: list[str] = []
    pos = 0
    n = len(text)

    def replace_attr(match: re.Match[str]) -> str:
        nonlocal count
        prefix, quote, url = match.group(1), match.group(2), match.group(3)
        if EXTERNAL_URL_RE.match(url):
            return match.group(0)
        new_url, n_sub = VERSION_QUERY_RE.subn(rf"\g<1>{new_version}", url)
        if n_sub:
            count += n_sub
            return f"{prefix}{quote}{new_url}{quote}"
        return match.group(0)

    while pos < n:
        cmt_start = text.find("<!--", pos)
        if cmt_start == -1:
            chunk = text[pos:]
            parts.append(HTML_ATTR_RE.sub(replace_attr, chunk))
            break
        chunk = text[pos:cmt_start]
        parts.append(HTML_ATTR_RE.sub(replace_attr, chunk))
        cmt_end = text.find("-->", cmt_start + 4)
        if cmt_end == -1:
            parts.append(text[cmt_start:])
            break
        parts.append(text[cmt_start : cmt_end + 3])
        pos = cmt_end + 3

    return "".join(parts), count


def bump_js(text: str, new_version: str) -> tuple[str, int]:
    """
    Ersetzt ?v=<alt> nur in lokalen Import-/Export-Pfaden außerhalb von JS-Kommentaren.
    Lässt Kommentare (//, /* */) und externe URLs vollständig unberührt.
    """
    count = 0
    out: list[str] = []
    i = 0
    n = len(text)

    def replace_code_segment(seg: str) -> str:
        nonlocal count

        def _repl(match: re.Match[str]) -> str:
            nonlocal count
            prefix, quote, url = match.group(1), match.group(2), match.group(3)
            if EXTERNAL_URL_RE.match(url):
                return match.group(0)
            new_url, n_sub = VERSION_QUERY_RE.subn(rf"\g<1>{new_version}", url)
            if n_sub:
                count += n_sub
                return f"{prefix}{quote}{new_url}{quote}"
            return match.group(0)

        return JS_IMPORT_RE.sub(_repl, seg)

    seg_start = 0
    in_str: str | None = None

    while i < n:
        ch = text[i]
        if in_str is not None:
            if ch == "\\" and i + 1 < n:
                i += 2
                continue
            if ch == in_str:
                in_str = None
            i += 1
            continue

        if ch in ('"', "'", "`"):
            in_str = ch
            i += 1
            continue

        if text[i : i + 2] == "//":
            if i > seg_start:
                out.append(replace_code_segment(text[seg_start:i]))
            eol = text.find("\n", i + 2)
            if eol == -1:
                out.append(text[i:])
                seg_start = n
                break
            out.append(text[i : eol + 1])
            i = eol + 1
            seg_start = i
            continue

        if text[i : i + 2] == "/*":
            if i > seg_start:
                out.append(replace_code_segment(text[seg_start:i]))
            end = text.find("*/", i + 2)
            if end == -1:
                out.append(text[i:])
                seg_start = n
                break
            out.append(text[i : end + 2])
            i = end + 2
            seg_start = i
            continue

        i += 1

    if seg_start < n:
        out.append(replace_code_segment(text[seg_start:n]))

    return "".join(out), count


def atomic_write_text(path: Path, content: str) -> None:
    """Schreibt atomar über eine temporäre Datei im Zielverzeichnis + os.replace()."""
    mode = path.stat().st_mode & 0o777
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as tmp_file:
            tmp_file.write(content)
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
        os.chmod(tmp_name, mode)
        os.replace(tmp_name, path)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Aktualisiert atomar alle lokalen ?v=<alt>-Query-Strings in index.html & src/**/*.js."
    )
    parser.add_argument("version", help="Neue positive Ganzzahl-Versionsnummer (z. B. 28)")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Zeigt geplante Änderungen an, ohne Dateien zu schreiben.",
    )
    args = parser.parse_args()

    if not re.fullmatch(r"[1-9]\d*", args.version):
        print(f"Fehler: Ungültige Versionsnummer '{args.version}'. Erwartet wird eine positive Ganzzahl (z. B. 28).", file=sys.stderr)
        return 1

    new_version = args.version
    pending_writes: list[tuple[Path, str, int]] = []
    total_refs = 0

    if INDEX_HTML.is_file():
        old_html = INDEX_HTML.read_text(encoding="utf-8")
        new_html, n_hits = bump_html(old_html, new_version)
        total_refs += n_hits
        if new_html != old_html:
            pending_writes.append((INDEX_HTML, new_html, n_hits))

    for js_path in sorted(SRC_DIR.rglob("*.js")):
        old_js = js_path.read_text(encoding="utf-8")
        new_js, n_hits = bump_js(old_js, new_version)
        total_refs += n_hits
        if new_js != old_js:
            pending_writes.append((js_path, new_js, n_hits))

    if args.dry_run:
        print(f"[DRY-RUN] Zielversion: ?v={new_version}")
        for path, _, hits in pending_writes:
            print(f"  würde aktualisieren: {path.relative_to(ROOT)} ({hits} Referenzen)")
        print(f"[DRY-RUN] {len(pending_writes)} Dateien würden geändert ({total_refs} lokale ?v=-Referenzen gesamt).")
        return 0

    # Erst nach kompletter Berechnung alle geänderten Dateien atomar ersetzen
    for path, content, hits in pending_writes:
        atomic_write_text(path, content)
        print(f"  ✓ {path.relative_to(ROOT)} ({hits} Referenzen -> ?v={new_version})")

    if not pending_writes:
        print(f"Keine Änderungen nötig — alle {total_refs} Referenzen sind bereits auf ?v={new_version}.")
    else:
        print(f"\n✅ {len(pending_writes)} Dateien atomar auf ?v={new_version} aktualisiert ({total_refs} Referenzen gesamt).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
