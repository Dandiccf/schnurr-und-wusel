// Liebevolle, superleichte Vektor-Illustrations- & Piktogramm-Bibliothek
// Warmer Holzspielzeug- & Pastell-Bilderbuch-Stil — 100 % Inline-SVG, 0 externe Assets, Retina-scharf.

// ============================================================================
// 1) Weltkarten-Postkarten (viewBox="0 0 240 96")
// ============================================================================

const WORLD_LOCATION_ART = {
  // Warmes Puppenhaus mit Terrakotta-Dach, leuchtendem Fenster, grüner Wiese, Sonne & Blümchen
  home: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-home-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#bfe5f8"/>
          <stop offset="68%" stop-color="#e9f4df"/>
          <stop offset="100%" stop-color="#fff4d8"/>
        </linearGradient>
        <radialGradient id="ca-home-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff6be"/>
          <stop offset="58%" stop-color="#fbd26b"/>
          <stop offset="100%" stop-color="#fbd26b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ca-home-hill-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a7d29b"/>
          <stop offset="100%" stop-color="#88bb80"/>
        </linearGradient>
        <linearGradient id="ca-home-hill-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8ec484"/>
          <stop offset="100%" stop-color="#6fa86a"/>
        </linearGradient>
        <linearGradient id="ca-home-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#df7b59"/>
          <stop offset="100%" stop-color="#c35d3e"/>
        </linearGradient>
        <radialGradient id="ca-home-win-glow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stop-color="#fff9cf"/>
          <stop offset="65%" stop-color="#ffdc7a"/>
          <stop offset="100%" stop-color="#f2b149"/>
        </radialGradient>
      </defs>

      <!-- Himmel -->
      <rect width="240" height="96" fill="url(#ca-home-sky)"/>

      <!-- Warme Sonne -->
      <circle cx="38" cy="24" r="24" fill="url(#ca-home-sun)" class="ca-pulse"/>
      <circle cx="38" cy="24" r="11.5" fill="#ffe78f"/>
      <circle cx="35" cy="21" r="3.5" fill="#fff9d6" opacity="0.8"/>

      <!-- Flauschige Wolken -->
      <g class="ca-float" opacity="0.92">
        <path d="M168 23a7 7 0 0 1 13.2-2.2A5.8 5.8 0 0 1 191 25h-24.5a4.5 4.5 0 0 1 1.5-2z" fill="#fffdf8"/>
      </g>
      <g class="ca-float" style="animation-delay:-2.1s" opacity="0.86">
        <path d="M72 19a5.2 5.2 0 0 1 9.6-1.5 4.4 4.4 0 0 1 7.2 3.3H71a3.2 3.2 0 0 1 1-1.8z" fill="#fffdf8"/>
      </g>

      <!-- Sanfte Wiesen-Hügel -->
      <path d="M0 72 Q58 56 122 68 T240 64 L240 96 L0 96 Z" fill="url(#ca-home-hill-back)"/>
      <path d="M0 80 Q74 66 146 77 T240 74 L240 96 L0 96 Z" fill="url(#ca-home-hill-front)"/>

      <!-- Garten-Büsche & Bäumchen -->
      <g>
        <rect x="44" y="59" width="5" height="15" rx="2.5" fill="#8b5d3b"/>
        <circle cx="46.5" cy="52" r="11" fill="#77b373"/>
        <circle cx="39" cy="55" r="7.5" fill="#8cc685"/>
        <circle cx="53" cy="55" r="7" fill="#6aa567"/>
      </g>
      <g>
        <rect x="193" y="60" width="5" height="14" rx="2.5" fill="#8b5d3b"/>
        <circle cx="195.5" cy="53" r="10.5" fill="#7db878"/>
        <circle cx="202" cy="56" r="7" fill="#6da669"/>
        <circle cx="189" cy="56" r="6.5" fill="#92ca8b"/>
      </g>

      <!-- Geschwungener Steinweg -->
      <path d="M119 80 Q114 88 106 96 L128 96 Q126 87 125 80 Z" fill="#f3dfc0" opacity="0.9"/>
      <ellipse cx="118" cy="87" rx="5.5" ry="2.2" fill="#e5c89e"/>
      <ellipse cx="114" cy="93" rx="6.5" ry="2.4" fill="#e5c89e"/>

      <!-- Puppenhaus -->
      <g>
        <!-- Schornstein mit sanftem Wölkchen -->
        <rect x="140" y="23" width="9" height="16" rx="2" fill="#c96b4d" stroke="#7c412c" stroke-width="1.2"/>
        <rect x="138.5" y="22" width="12" height="3.5" rx="1.5" fill="#b4563a"/>
        <circle cx="145" cy="16" r="3.4" fill="#fffaf0" opacity="0.72" class="ca-smoke"/>

        <!-- Hauskörper -->
        <rect x="86" y="42" width="68" height="39" rx="5" fill="#fff4e0" stroke="#855a3c" stroke-width="1.5"/>
        <!-- Fachwerk / Sockel -->
        <rect x="86" y="74" width="68" height="7" rx="2.5" fill="#e8cfa9"/>

        <!-- Terrakotta-Dach -->
        <path d="M77 45 L120 19 L163 45 Z" fill="url(#ca-home-roof)" stroke="#7c412c" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M84 44 L120 23 L156 44" fill="none" stroke="#f0a082" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
        <!-- Kleines Dachfenster -->
        <circle cx="120" cy="34" r="5.5" fill="url(#ca-home-win-glow)" stroke="#855a3c" stroke-width="1.3"/>
        <path d="M120 29v10M115 34h10" stroke="#855a3c" stroke-width="1"/>

        <!-- Tür -->
        <path d="M113 81 V63 a7 7 0 0 1 14 0 V81 Z" fill="#c78349" stroke="#7c4a26" stroke-width="1.3"/>
        <circle cx="124" cy="71" r="1.4" fill="#ffe599"/>

        <!-- Leuchtende Fenster links & rechts -->
        <g>
          <rect x="93" y="51" width="15" height="15" rx="3" fill="url(#ca-home-win-glow)" stroke="#855a3c" stroke-width="1.3"/>
          <path d="M100.5 51v15M93 58.5h15" stroke="#855a3c" stroke-width="1"/>
          <path d="M93.5 51.5 Q97 56 93.5 60 Z" fill="#e98c9d" opacity="0.78"/>
          <rect x="91.5" y="66" width="18" height="3" rx="1.5" fill="#d97b59"/>
        </g>
        <g>
          <rect x="132" y="51" width="15" height="15" rx="3" fill="url(#ca-home-win-glow)" stroke="#855a3c" stroke-width="1.3"/>
          <path d="M139.5 51v15M132 58.5h15" stroke="#855a3c" stroke-width="1"/>
          <path d="M146.5 51.5 Q143 56 146.5 60 Z" fill="#e98c9d" opacity="0.78"/>
          <rect x="130.5" y="66" width="18" height="3" rx="1.5" fill="#d97b59"/>
        </g>
      </g>

      <!-- Kleine Wiesen-Blümchen -->
      <g>
        <circle cx="24" cy="83" r="3" fill="#fff9e8"/>
        <circle cx="24" cy="83" r="1.3" fill="#f3b63f"/>
        <circle cx="64" cy="86" r="2.8" fill="#f7a8be"/>
        <circle cx="64" cy="86" r="1.2" fill="#ffe57f"/>
        <circle cx="164" cy="85" r="3" fill="#fff9e8"/>
        <circle cx="164" cy="85" r="1.3" fill="#f3b63f"/>
        <circle cx="182" cy="88" r="2.6" fill="#ffd970"/>
        <circle cx="182" cy="88" r="1.1" fill="#e28743"/>
        <circle cx="216" cy="82" r="2.8" fill="#f7a8be"/>
        <circle cx="216" cy="82" r="1.2" fill="#ffe57f"/>
      </g>
    </svg>
  `,

  // Honigbraunes Wald-Blockhaus mit spitzen Tannen, dampfendem Schornstein, glühendem Kaminfenster & Mond/Sternen
  forestCabin: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-cabin-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3f5578"/>
          <stop offset="56%" stop-color="#6b7f9c"/>
          <stop offset="100%" stop-color="#d7a882"/>
        </linearGradient>
        <linearGradient id="ca-cabin-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7c4e2e"/>
          <stop offset="100%" stop-color="#5a361d"/>
        </linearGradient>
        <radialGradient id="ca-cabin-hearth" cx="50%" cy="62%" r="65%">
          <stop offset="0%" stop-color="#fff4b8"/>
          <stop offset="52%" stop-color="#ffaa44"/>
          <stop offset="100%" stop-color="#d85f28"/>
        </radialGradient>
        <radialGradient id="ca-cabin-glow-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffbc5c" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#ffbc5c" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Abenddämmerung am Waldrand -->
      <rect width="240" height="96" fill="url(#ca-cabin-sky)"/>

      <!-- Kleiner Mond & funkelnde Sterne -->
      <path d="M35 16a9.5 9.5 0 1 0 10.6 12.2A7.8 7.8 0 1 1 35 16z" fill="#fff2b5"/>
      <g fill="#fff8d6">
        <circle cx="66" cy="17" r="1.6" class="ca-twinkle"/>
        <circle cx="96" cy="12" r="1.2" class="ca-twinkle" style="animation-delay:-1.1s"/>
        <circle cx="176" cy="15" r="1.7" class="ca-twinkle" style="animation-delay:-0.5s"/>
        <circle cx="208" cy="21" r="1.3" class="ca-twinkle" style="animation-delay:-2s"/>
        <circle cx="152" cy="11" r="1.1" class="ca-twinkle" style="animation-delay:-1.7s"/>
      </g>

      <!-- Ferne Waldhügel -->
      <path d="M0 73 Q65 57 128 69 T240 65 L240 96 L0 96 Z" fill="#4f6d55"/>
      <path d="M0 81 Q95 72 175 79 T240 76 L240 96 L0 96 Z" fill="#3e5944"/>

      <!-- Spitze Tannen links & rechts -->
      <g>
        <path d="M22 76 L34 40 L46 76 Z" fill="#355843"/>
        <path d="M25 63 L34 38 L43 63 Z" fill="#436d53"/>
        <path d="M46 78 L58 46 L70 78 Z" fill="#2f4f3c"/>
        <path d="M49 65 L58 43 L67 65 Z" fill="#3d644c"/>

        <path d="M174 78 L187 43 L200 78 Z" fill="#355843"/>
        <path d="M177 64 L187 40 L197 64 Z" fill="#447056"/>
        <path d="M198 79 L213 37 L228 79 Z" fill="#2c4a38"/>
        <path d="M202 64 L213 35 L224 64 Z" fill="#3a6049"/>
      </g>

      <!-- Dampfender Steinschornstein -->
      <g>
        <rect x="142" y="24" width="11" height="22" rx="2.5" fill="#9a8c7e" stroke="#5c4b3d" stroke-width="1.2"/>
        <rect x="140.5" y="23" width="14" height="3.5" rx="1.5" fill="#7d6f63"/>
        <circle cx="147" cy="18" r="4" fill="#fff7ec" opacity="0.72" class="ca-smoke"/>
        <circle cx="151" cy="12" r="5" fill="#fff7ec" opacity="0.56" class="ca-smoke" style="animation-delay:-1.8s"/>
        <circle cx="145" cy="15" r="3.2" fill="#fff7ec" opacity="0.65" class="ca-smoke" style="animation-delay:-3.4s"/>
      </g>

      <!-- Honigbraunes Blockhaus -->
      <g>
        <!-- Holzstämme -->
        <rect x="82" y="46" width="76" height="36" rx="4" fill="#b87b44" stroke="#5d381c" stroke-width="1.5"/>
        <path d="M82 54h76M82 62h76M82 70h76M82 77h76" stroke="#8f5829" stroke-width="1.3" opacity="0.7"/>
        <!-- Überstehende Blockenden -->
        <circle cx="81" cy="50" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="81" cy="58" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="81" cy="66" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="81" cy="74" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="159" cy="50" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="159" cy="58" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="159" cy="66" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>
        <circle cx="159" cy="74" r="2.6" fill="#d3965b" stroke="#5d381c" stroke-width="1"/>

        <!-- Dach -->
        <path d="M72 49 L120 22 L168 49 Z" fill="url(#ca-cabin-roof)" stroke="#482914" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M79 48 L120 26 L161 48" fill="none" stroke="#c88d55" stroke-width="1.5" opacity="0.55"/>

        <!-- Warmes Kamin-Fenster mit Glühen -->
        <circle cx="137" cy="62" r="19" fill="url(#ca-cabin-glow-halo)" class="ca-pulse"/>
        <rect x="127" y="53" width="20" height="18" rx="3.5" fill="url(#ca-cabin-hearth)" stroke="#5d381c" stroke-width="1.4"/>
        <path d="M137 53v18M127 62h20" stroke="#5d381c" stroke-width="1.1"/>

        <!-- Holztür links -->
        <rect x="94" y="57" width="16" height="25" rx="3" fill="#8b5228" stroke="#522f15" stroke-width="1.3"/>
        <circle cx="106.5" cy="69" r="1.4" fill="#ffd978"/>
        <!-- Kleiner Holzstapel -->
        <rect x="155" y="75" width="14" height="8" rx="2" fill="#9a6334" stroke="#5a361d" stroke-width="1"/>
        <circle cx="159" cy="79" r="1.8" fill="#dfb07c"/>
        <circle cx="164" cy="79" r="1.8" fill="#dfb07c"/>
      </g>
    </svg>
  `,

  // Gemütlicher Steinofen mit warmem Glühen, goldbraunem Croissant, Brezel & schwebender Mehl-Wolke
  bakery: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-bak-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff4de"/>
          <stop offset="100%" stop-color="#f3d9b1"/>
        </linearGradient>
        <radialGradient id="ca-bak-fire" cx="50%" cy="72%" r="62%">
          <stop offset="0%" stop-color="#fff5b8"/>
          <stop offset="48%" stop-color="#ffa940"/>
          <stop offset="100%" stop-color="#c94b24"/>
        </radialGradient>
        <radialGradient id="ca-bak-glow" cx="50%" cy="62%" r="54%">
          <stop offset="0%" stop-color="#ffb854" stop-opacity="0.48"/>
          <stop offset="100%" stop-color="#ffb854" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ca-bak-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d89b5d"/>
          <stop offset="100%" stop-color="#b4753a"/>
        </linearGradient>
      </defs>

      <!-- Warme Backstuben-Wand -->
      <rect width="240" height="96" fill="url(#ca-bak-wall)"/>
      <!-- Gemütliche Wimpelkette oben -->
      <path d="M0 11 Q60 22 120 12 T240 13" fill="none" stroke="#b98658" stroke-width="1.2"/>
      <polygon points="18,14 28,16 22,23" fill="#e98468"/>
      <polygon points="44,17 54,17 49,25" fill="#f5c25b"/>
      <polygon points="186,16 196,15 191,24" fill="#89b890"/>
      <polygon points="212,14 222,13 217,22" fill="#e98468"/>

      <!-- Gemütlicher Steinofen links-mitte -->
      <g>
        <path d="M24 72 V44 a34 30 0 0 1 68 0 V72 Z" fill="#d9c0a3" stroke="#8c6849" stroke-width="1.5"/>
        <!-- Ziegel-Akzente -->
        <rect x="33" y="34" width="10" height="4.5" rx="1.5" fill="#c79e7c" opacity="0.65"/>
        <rect x="70" y="32" width="11" height="4.5" rx="1.5" fill="#c79e7c" opacity="0.65"/>
        <rect x="29" y="54" width="9" height="4.5" rx="1.5" fill="#c79e7c" opacity="0.55"/>
        <rect x="78" y="51" width="9" height="4.5" rx="1.5" fill="#c79e7c" opacity="0.55"/>
        <!-- Ofen-Glühen & Öffnung -->
        <circle cx="58" cy="59" r="30" fill="url(#ca-bak-glow)" class="ca-pulse"/>
        <path d="M39 72 V57 a19 17 0 0 1 38 0 V72 Z" fill="#a86245" stroke="#78422a" stroke-width="1.4"/>
        <path d="M43 72 V58 a15 13 0 0 1 30 0 V72 Z" fill="url(#ca-bak-fire)" class="ca-pulse"/>
        <!-- Flämmchen -->
        <path d="M53 71 Q55 61 58 65 Q61 58 63 71 Z" fill="#fff5ba" opacity="0.9"/>
      </g>

      <!-- Holztheke -->
      <rect x="0" y="71" width="240" height="25" fill="url(#ca-bak-wood)"/>
      <rect x="0" y="71" width="240" height="4.5" fill="#e9b77c"/>

      <!-- Schwebende Mehl- & Duftwolken -->
      <g class="ca-float">
        <circle cx="129" cy="30" r="8" fill="#ffffff" opacity="0.82"/>
        <circle cx="139" cy="27" r="10.5" fill="#ffffff" opacity="0.86"/>
        <circle cx="150" cy="31" r="7.5" fill="#ffffff" opacity="0.8"/>
        <circle cx="140" cy="34" r="7" fill="#ffffff" opacity="0.82"/>
      </g>
      <g class="ca-float" style="animation-delay:-1.9s" opacity="0.72">
        <circle cx="195" cy="36" r="5" fill="#ffffff"/>
        <circle cx="202" cy="34" r="6.5" fill="#ffffff"/>
        <circle cx="208" cy="37" r="4.5" fill="#ffffff"/>
      </g>

      <!-- Goldbraunes Croissant auf Holzbrett -->
      <g>
        <ellipse cx="141" cy="76" rx="28" ry="6" fill="#9c612c" opacity="0.45"/>
        <path d="M117 72 C121 55, 161 55, 165 72 C158 76, 151 73, 141 73 C131 73, 124 76, 117 72 Z" fill="#e69a3c" stroke="#854d1b" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M128 60 Q131 67 128 73 M154 60 Q151 67 154 73" fill="none" stroke="#9f5d20" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M135 58 Q141 62 147 58" fill="none" stroke="#ffd88c" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
      </g>

      <!-- Gedrehte Brezel rechts -->
      <g transform="translate(186 48)">
        <ellipse cx="16" cy="28" rx="18" ry="4.5" fill="#9c612c" opacity="0.38"/>
        <path d="M7 22 C1 14, 7 4, 16 8 C25 4, 31 14, 25 22 C20 28, 12 28, 7 22 Z" fill="none" stroke="#a65d24" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M7 22 C1 14, 7 4, 16 8 C25 4, 31 14, 25 22 C20 28, 12 28, 7 22 Z" fill="none" stroke="#cc7b35" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M8 14 L24 23 M24 14 L8 23" stroke="#b96b2b" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Salzkörnchen -->
        <circle cx="11" cy="9" r="1.1" fill="#fffdf6"/>
        <circle cx="21" cy="9" r="1.1" fill="#fffdf6"/>
        <circle cx="16" cy="19" r="1.1" fill="#fffdf6"/>
        <circle cx="25" cy="18" r="1" fill="#fffdf6"/>
      </g>
    </svg>
  `,

  // Pastell-Schaumwanne mit gelber Quietsche-Ente & aufsteigenden schillernden Seifenblasen
  salon: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-sal-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fdebf2"/>
          <stop offset="65%" stop-color="#f8e3ee"/>
          <stop offset="100%" stop-color="#e3eef8"/>
        </linearGradient>
        <linearGradient id="ca-sal-tub" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="60%" stop-color="#f4d8e4"/>
          <stop offset="100%" stop-color="#e5b8cc"/>
        </linearGradient>
        <radialGradient id="ca-sal-bubble" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#d9f2ff" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#f6c4df" stop-opacity="0.72"/>
        </radialGradient>
      </defs>

      <!-- Pastell-Salon-Wand mit sanften Kacheln -->
      <rect width="240" height="96" fill="url(#ca-sal-bg)"/>
      <g stroke="#ffffff" stroke-width="1" opacity="0.52">
        <path d="M0 24h240M0 48h240M40 0v72M80 0v72M120 0v72M160 0v72M200 0v72"/>
      </g>
      <rect x="0" y="74" width="240" height="22" fill="#e6d6e2" opacity="0.65"/>

      <!-- Schaum-Wolken hinter der Wanne -->
      <g fill="#ffffff">
        <circle cx="84" cy="52" r="10"/>
        <circle cx="98" cy="48" r="12"/>
        <circle cx="115" cy="51" r="11"/>
        <circle cx="134" cy="49" r="12.5"/>
        <circle cx="151" cy="52" r="10"/>
        <circle cx="163" cy="54" r="8"/>
      </g>

      <!-- Gelbe Quietsche-Ente sanft wippend im Schaum -->
      <g class="ca-float">
        <!-- Entenkörper -->
        <ellipse cx="122" cy="50" rx="14" ry="9.5" fill="#ffd952" stroke="#b57d1f" stroke-width="1.3"/>
        <path d="M111 49 Q116 44 123 48" fill="none" stroke="#f0b731" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Kopf -->
        <circle cx="131" cy="39" r="8.5" fill="#ffe169" stroke="#b57d1f" stroke-width="1.3"/>
        <!-- Schnabel -->
        <path d="M138.5 38.5 Q145 37.5 144 41.2 Q140 42.5 138 41.2 Z" fill="#f3863b" stroke="#a6521b" stroke-width="1"/>
        <!-- Auge & rosa Bäckchen -->
        <circle cx="134" cy="37.2" r="1.6" fill="#472d1d"/>
        <circle cx="134.6" cy="36.6" r="0.55" fill="#ffffff"/>
        <ellipse cx="132" cy="41" rx="2.1" ry="1.2" fill="#f497a9" opacity="0.72"/>
      </g>

      <!-- Schaumkrone vorne -->
      <g fill="#fffefe">
        <circle cx="77" cy="57" r="7.5"/>
        <circle cx="91" cy="56" r="8.5"/>
        <circle cx="106" cy="57" r="7.5"/>
        <circle cx="145" cy="56" r="8.5"/>
        <circle cx="159" cy="57" r="7"/>
      </g>

      <!-- Pastell-Badewanne -->
      <g>
        <!-- Füßchen -->
        <path d="M88 84 Q86 89 81 89 M152 84 Q154 89 159 89" fill="none" stroke="#c88d55" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Wanne -->
        <path d="M68 57 H172 L166 77 a14 14 0 0 1 -14 10 H88 a14 14 0 0 1 -14 -10 Z" fill="url(#ca-sal-tub)" stroke="#b37a93" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Wannenrand -->
        <rect x="64" y="54" width="112" height="6" rx="3" fill="#ffffff" stroke="#b37a93" stroke-width="1.4"/>
        <!-- Glanzstreifen -->
        <path d="M82 65 Q92 78 118 79" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
      </g>

      <!-- Aufsteigende schillernde Seifenblasen -->
      <g class="ca-bubble">
        <circle cx="48" cy="44" r="9" fill="url(#ca-sal-bubble)" stroke="#ffffff" stroke-width="1.1"/>
        <path d="M44 40 a4.5 4.5 0 0 1 5 -2" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <g class="ca-bubble" style="animation-delay:-1.4s">
        <circle cx="72" cy="28" r="6.5" fill="url(#ca-sal-bubble)" stroke="#ffffff" stroke-width="1"/>
        <circle cx="69.5" cy="25.5" r="1.4" fill="#ffffff"/>
      </g>
      <g class="ca-bubble" style="animation-delay:-2.6s">
        <circle cx="176" cy="34" r="10" fill="url(#ca-sal-bubble)" stroke="#ffffff" stroke-width="1.1"/>
        <path d="M171.5 29.5 a5 5 0 0 1 5.5 -2.2" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <g class="ca-bubble" style="animation-delay:-0.8s">
        <circle cx="201" cy="49" r="7" fill="url(#ca-sal-bubble)" stroke="#ffffff" stroke-width="1"/>
        <circle cx="198.5" cy="46.5" r="1.5" fill="#ffffff"/>
      </g>
      <g class="ca-bubble" style="animation-delay:-3.3s">
        <circle cx="152" cy="22" r="5" fill="url(#ca-sal-bubble)" stroke="#ffffff" stroke-width="0.9"/>
      </g>
    </svg>
  `,

  // Gewölbte Holz-Brücke über glitzerndem blauem Bach, Tannen, roter Fliegenpilz & blinkende goldene Glühwürmchen
  forest: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-for-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c4e6d8"/>
          <stop offset="62%" stop-color="#e5f4dc"/>
          <stop offset="100%" stop-color="#d2e9be"/>
        </linearGradient>
        <linearGradient id="ca-for-stream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#9ad8f4"/>
          <stop offset="55%" stop-color="#69b8e3"/>
          <stop offset="100%" stop-color="#4e9bc9"/>
        </linearGradient>
        <linearGradient id="ca-for-moss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7eb97a"/>
          <stop offset="100%" stop-color="#538f58"/>
        </linearGradient>
      </defs>

      <!-- Sanftes Waldlicht -->
      <rect width="240" height="96" fill="url(#ca-for-sky)"/>

      <!-- Hintergrund-Tannen -->
      <g opacity="0.88">
        <path d="M12 68 L26 24 L40 68 Z" fill="#5e9868"/>
        <path d="M36 66 L52 18 L68 66 Z" fill="#4b8356"/>
        <path d="M168 66 L184 20 L200 66 Z" fill="#4d8559"/>
        <path d="M196 68 L212 26 L228 68 Z" fill="#5f996a"/>
      </g>

      <!-- Moos-Ufer links & rechts -->
      <path d="M0 64 Q48 56 96 68 L96 96 L0 96 Z" fill="url(#ca-for-moss)"/>
      <path d="M144 68 Q192 56 240 64 L240 96 L144 96 Z" fill="url(#ca-for-moss)"/>

      <!-- Glitzernder blauer Bach -->
      <path d="M98 63 Q120 67 142 63 L166 96 L74 96 Z" fill="url(#ca-for-stream)"/>
      <!-- Wasser-Glitzer -->
      <g stroke="#e9f8ff" stroke-width="1.6" stroke-linecap="round" opacity="0.82">
        <path d="M106 76 Q116 74 124 76"/>
        <path d="M114 84 Q126 82 136 84"/>
        <path d="M98 90 Q108 88 117 90"/>
      </g>

      <!-- Gewölbte Holz-Brücke -->
      <g>
        <!-- Geländer hinten -->
        <path d="M74 60 Q120 40 166 60" fill="none" stroke="#9e6435" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Brückenpfosten -->
        <g stroke="#784621" stroke-width="2.6" stroke-linecap="round">
          <line x1="78" y1="60" x2="78" y2="71"/>
          <line x1="99" y1="53" x2="99" y2="65"/>
          <line x1="120" y1="50" x2="120" y2="62"/>
          <line x1="141" y1="53" x2="141" y2="65"/>
          <line x1="162" y1="60" x2="162" y2="71"/>
        </g>
        <!-- Brückenbogen -->
        <path d="M70 72 Q120 51 170 72 L166 79 Q120 60 74 79 Z" fill="#c78349" stroke="#75431e" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Geländer vorne -->
        <path d="M74 61 Q120 41 166 61" fill="none" stroke="#d59457" stroke-width="2.4" stroke-linecap="round"/>
      </g>

      <!-- Roter Fliegenpilz mit weißen Pünktchen -->
      <g transform="translate(30 62)">
        <rect x="8.5" y="13" width="7" height="12" rx="3" fill="#fff6e4" stroke="#855a3c" stroke-width="1.2"/>
        <path d="M1 15 C1 4, 23 4, 23 15 Z" fill="#dc5046" stroke="#822922" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="8" cy="10" r="1.9" fill="#fffdf8"/>
        <circle cx="15" cy="9" r="1.6" fill="#fffdf8"/>
        <circle cx="12" cy="13" r="1.3" fill="#fffdf8"/>
        <circle cx="18.5" cy="12.5" r="1.2" fill="#fffdf8"/>
      </g>

      <!-- Kleines Pilzchen rechts -->
      <g transform="translate(194 71)">
        <rect x="5" y="8" width="4.5" height="7.5" rx="2" fill="#fff6e4" stroke="#855a3c" stroke-width="1"/>
        <path d="M0.5 9.5 C0.5 2.5, 14 2.5, 14 9.5 Z" fill="#e46055" stroke="#822922" stroke-width="1.1"/>
        <circle cx="5.5" cy="6.2" r="1.2" fill="#fffdf8"/>
        <circle cx="9.8" cy="7" r="1.1" fill="#fffdf8"/>
      </g>

      <!-- Blinkende goldene Glühwürmchen -->
      <g>
        <g class="ca-twinkle">
          <circle cx="66" cy="36" r="6" fill="#ffe77a" opacity="0.4"/>
          <circle cx="66" cy="36" r="2.3" fill="#fff8c4"/>
        </g>
        <g class="ca-twinkle" style="animation-delay:-1.2s">
          <circle cx="120" cy="28" r="6.5" fill="#ffe77a" opacity="0.42"/>
          <circle cx="120" cy="28" r="2.4" fill="#fff8c4"/>
        </g>
        <g class="ca-twinkle" style="animation-delay:-2.3s">
          <circle cx="164" cy="40" r="5.5" fill="#ffe77a" opacity="0.38"/>
          <circle cx="164" cy="40" r="2.1" fill="#fff8c4"/>
        </g>
        <g class="ca-twinkle" style="animation-delay:-0.6s">
          <circle cx="195" cy="54" r="5" fill="#ffe77a" opacity="0.36"/>
          <circle cx="195" cy="54" r="1.9" fill="#fff8c4"/>
        </g>
      </g>
    </svg>
  `,

  // Zwei niedliche kleine Häuser verbunden durch einen geschwungenen Pfoten-Pfad & schwebendes Herz
  visitFriend: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-vis-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d2e7fb"/>
          <stop offset="68%" stop-color="#f5eef8"/>
          <stop offset="100%" stop-color="#fff3df"/>
        </linearGradient>
        <linearGradient id="ca-vis-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9cc993"/>
          <stop offset="100%" stop-color="#76ad71"/>
        </linearGradient>
      </defs>

      <!-- Sanfter Pastell-Himmel -->
      <rect width="240" height="96" fill="url(#ca-vis-sky)"/>

      <!-- Wolken -->
      <g class="ca-float" opacity="0.88">
        <path d="M22 22a6 6 0 0 1 11-1.5 4.8 4.8 0 0 1 8 3.5H20.5a3.5 3.5 0 0 1 1.5-2z" fill="#ffffff"/>
      </g>
      <g class="ca-float" style="animation-delay:-1.7s" opacity="0.88">
        <path d="M192 20a6 6 0 0 1 11.2-1.8 4.8 4.8 0 0 1 7.8 3.8h-20.5a3.5 3.5 0 0 1 1.5-2z" fill="#ffffff"/>
      </g>

      <!-- Hügel -->
      <path d="M0 70 Q62 56 120 68 T240 66 L240 96 L0 96 Z" fill="url(#ca-vis-hill)"/>

      <!-- Geschwungener Pfoten-Pfad zwischen den Häusern -->
      <path d="M62 77 C86 90, 114 70, 128 77 C144 85, 162 84, 178 76" fill="none" stroke="#f4e0be" stroke-width="11" stroke-linecap="round"/>
      <!-- Winzige Pfoten-Spuren auf dem Weg -->
      <g fill="#c28d57" opacity="0.85">
        <circle cx="88" cy="82" r="2"/>
        <circle cx="85.8" cy="79.5" r="0.85"/>
        <circle cx="88.5" cy="78.8" r="0.85"/>
        <circle cx="90.8" cy="80" r="0.85"/>

        <circle cx="118" cy="75.5" r="2"/>
        <circle cx="116" cy="73" r="0.85"/>
        <circle cx="118.5" cy="72.4" r="0.85"/>
        <circle cx="120.8" cy="73.6" r="0.85"/>

        <circle cx="149" cy="82" r="2"/>
        <circle cx="147" cy="79.5" r="0.85"/>
        <circle cx="149.5" cy="79" r="0.85"/>
        <circle cx="151.8" cy="80.2" r="0.85"/>
      </g>

      <!-- Linkes Häuschen (Terrakotta) -->
      <g transform="translate(26 35)">
        <rect x="7" y="16" width="38" height="27" rx="4" fill="#fff5e2" stroke="#855a3c" stroke-width="1.4"/>
        <path d="M2 18 L26 2 L50 18 Z" fill="#df7b59" stroke="#7c412c" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M21 43 V31 a5 5 0 0 1 10 0 V43 Z" fill="#c78349" stroke="#7c4a26" stroke-width="1.2"/>
        <rect x="11" y="22" width="8" height="8" rx="2" fill="#ffe184" stroke="#855a3c" stroke-width="1.1"/>
        <rect x="33" y="22" width="8" height="8" rx="2" fill="#ffe184" stroke="#855a3c" stroke-width="1.1"/>
      </g>

      <!-- Rechtes Häuschen (Freunde-Häuschen in Himmelblau/Salbei) -->
      <g transform="translate(162 35)">
        <rect x="7" y="16" width="38" height="27" rx="4" fill="#fff8ec" stroke="#6c5243" stroke-width="1.4"/>
        <path d="M2 18 L26 2 L50 18 Z" fill="#6b9be0" stroke="#42679e" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M21 43 V31 a5 5 0 0 1 10 0 V43 Z" fill="#e59c4d" stroke="#8c5620" stroke-width="1.2"/>
        <rect x="11" y="22" width="8" height="8" rx="2" fill="#ffe184" stroke="#6c5243" stroke-width="1.1"/>
        <rect x="33" y="22" width="8" height="8" rx="2" fill="#ffe184" stroke="#6c5243" stroke-width="1.1"/>
      </g>

      <!-- Schwebendes Herz & Sternchen in der Mitte -->
      <g class="ca-float">
        <circle cx="120" cy="36" r="15" fill="#ffd6df" opacity="0.45"/>
        <path d="M120 45 C112 39, 107 34.5, 107 29.8 A6.6 6.6 0 0 1 120 28.4 A6.6 6.6 0 0 1 133 29.8 C133 34.5, 128 39, 120 45 Z" fill="#eb6c83" stroke="#9e394d" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M113.5 29.5 a2.8 2.8 0 0 1 3.4 -1.6" fill="none" stroke="#ffdce3" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <g fill="#f7c443">
        <circle cx="98" cy="27" r="2" class="ca-twinkle"/>
        <circle cx="142" cy="26" r="2" class="ca-twinkle" style="animation-delay:-1.3s"/>
        <circle cx="120" cy="14" r="1.6" class="ca-twinkle" style="animation-delay:-0.7s"/>
      </g>
    </svg>
  `,

  // Sonniger Sandstrand mit türkisen Wellen, Sandburg, gestreiftem Schirm, Palme & rosa Seestern
  beach: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-bch-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8fd5f4"/>
          <stop offset="65%" stop-color="#d5f2fc"/>
          <stop offset="100%" stop-color="#fff4d6"/>
        </linearGradient>
        <linearGradient id="ca-bch-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3eb5d8"/>
          <stop offset="100%" stop-color="#69d2e6"/>
        </linearGradient>
        <linearGradient id="ca-bch-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fae2a8"/>
          <stop offset="100%" stop-color="#ecc479"/>
        </linearGradient>
      </defs>

      <!-- Himmel & Sonne -->
      <rect width="240" height="96" fill="url(#ca-bch-sky)"/>
      <circle cx="204" cy="22" r="14" fill="#ffe580" class="ca-pulse"/>
      <circle cx="204" cy="22" r="9.5" fill="#fff6be"/>

      <!-- Türkises Meer & weiße Schaum-Wellen -->
      <rect x="0" y="45" width="240" height="24" fill="url(#ca-bch-sea)"/>
      <path d="M0 53 Q30 49 60 53 T120 53 T180 53 T240 53" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.72" class="ca-float"/>
      <path d="M0 61 Q36 57 72 61 T144 61 T216 61 T240 61" fill="none" stroke="#eefcff" stroke-width="2.4" opacity="0.85"/>

      <!-- Goldener Sandstrand -->
      <path d="M0 66 Q65 59 135 66 T240 63 L240 96 L0 96 Z" fill="url(#ca-bch-sand)"/>

      <!-- Gestreifter Sonnenschirm links -->
      <g transform="translate(22 30)">
        <line x1="25" y1="18" x2="22" y2="54" stroke="#9e6b3c" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M4 26 C8 8, 42 8, 46 26 Z" fill="#f07268" stroke="#993e38" stroke-width="1.3"/>
        <path d="M16 26 C18 11, 32 11, 34 26 Z" fill="#fffaf0"/>
        <circle cx="25" cy="11" r="2.2" fill="#f7c852"/>
      </g>

      <!-- Wachsende 3D-Sandburg in der Mitte -->
      <g transform="translate(96 42)">
        <rect x="8" y="19" width="38" height="22" rx="3" fill="#e8ba6c" stroke="#9d7033" stroke-width="1.3"/>
        <rect x="4" y="13" width="12" height="28" rx="2.5" fill="#f0c578" stroke="#9d7033" stroke-width="1.3"/>
        <rect x="38" y="13" width="12" height="28" rx="2.5" fill="#f0c578" stroke="#9d7033" stroke-width="1.3"/>
        <rect x="20" y="9" width="14" height="32" rx="2.5" fill="#f6cf84" stroke="#9d7033" stroke-width="1.3"/>
        <path d="M23 41 V32 a4 4 0 0 1 8 0 V41 Z" fill="#9c6b32"/>
        <!-- Fähnchen -->
        <line x1="27" y1="9" x2="27" y2="1" stroke="#855a3c" stroke-width="1.3"/>
        <polygon points="27,1 36,4 27,7" fill="#ef6d66"/>
      </g>

      <!-- Kleiner Eis-Steg & rosa Seestern rechts -->
      <rect x="172" y="64" width="68" height="7" rx="2" fill="#c98e54" stroke="#7c4e24" stroke-width="1.2"/>
      <rect x="180" y="71" width="5" height="15" rx="1.5" fill="#9c6535"/>
      <rect x="216" y="71" width="5" height="15" rx="1.5" fill="#9c6535"/>
      <!-- Seestern & Muschel -->
      <path d="M168 83 l2.2-4.6 2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5-2.5 -4.5 2.5 1-5 -3.7-3.4 Z" fill="#f27d8b" stroke="#a6424e" stroke-width="1"/>
      <ellipse cx="78" cy="84" rx="6" ry="4.5" fill="#fff3e2" stroke="#b98a62" stroke-width="1.1"/>
    </svg>
  `,

  // Weiße Küsten-Villa auf grüner Klippe mit rot-weißem Leuchtturm, blauem Meer & Holz-Segelboot
  coastalVilla: () => `
    <svg class="wm-art-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ca-cst-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87c8ef"/>
          <stop offset="65%" stop-color="#d8f0fc"/>
          <stop offset="100%" stop-color="#fff5dd"/>
        </linearGradient>
        <linearGradient id="ca-cst-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a9fd0"/>
          <stop offset="100%" stop-color="#60c2e0"/>
        </linearGradient>
        <radialGradient id="ca-cst-beam" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#fff5a8" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#fff5a8" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Himmel & Möwen -->
      <rect width="240" height="96" fill="url(#ca-cst-sky)"/>
      <path d="M148 20 q4-4 8 0 q4-4 8 0" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" class="ca-float"/>
      <path d="M172 28 q3-3 6 0 q3-3 6 0" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" class="ca-float" style="animation-delay:-1.4s"/>

      <!-- Blaues Meer -->
      <rect x="0" y="54" width="240" height="42" fill="url(#ca-cst-sea)"/>
      <path d="M0 65 Q30 61 60 65 T120 65 T180 65 T240 65" fill="none" stroke="#d8f7ff" stroke-width="1.6" opacity="0.65"/>

      <!-- Schaukelndes kleines Holz-Segelboot rechts -->
      <g class="ca-float" transform="translate(184 52)">
        <path d="M4 22 H34 L29 29 H9 Z" fill="#c77f45" stroke="#70421d" stroke-width="1.2"/>
        <line x1="18" y1="22" x2="18" y2="4" stroke="#70421d" stroke-width="1.5"/>
        <polygon points="18,5 32,20 18,20" fill="#fffdf8" stroke="#99a8b8" stroke-width="1"/>
        <polygon points="17,8 8,20 17,20" fill="#f27a6e" stroke="#994038" stroke-width="1"/>
      </g>

      <!-- Grüne Küsten-Klippe -->
      <path d="M0 68 Q62 54 134 66 Q162 72 178 96 L0 96 Z" fill="#89be84"/>
      <path d="M0 78 Q55 70 112 78 Q145 83 160 96 L0 96 Z" fill="#6fa66d"/>

      <!-- Rot-weißer Leuchtturm links -->
      <g transform="translate(24 14)">
        <circle cx="15" cy="14" r="18" fill="url(#ca-cst-beam)" class="ca-pulse"/>
        <polygon points="9,58 12,18 18,18 21,58" fill="#ffffff" stroke="#6f5848" stroke-width="1.3"/>
        <polygon points="10.2,44 19.8,44 19,34 11,34" fill="#df5b50"/>
        <polygon points="11.3,28 18.7,28 18.2,21 11.8,21" fill="#df5b50"/>
        <rect x="11" y="11" width="8" height="7" rx="1.5" fill="#ffe785" stroke="#6f5848" stroke-width="1.2"/>
        <path d="M9.5 11 L15 5 L20.5 11 Z" fill="#d94e43" stroke="#6f5848" stroke-width="1.2"/>
      </g>

      <!-- Weiße Küsten-Villa mit schieferblauem Dach -->
      <g transform="translate(72 30)">
        <rect x="8" y="21" width="66" height="34" rx="4" fill="#fffdf8" stroke="#5b7894" stroke-width="1.5"/>
        <path d="M2 23 L41 4 L80 23 Z" fill="#5e8db5" stroke="#3c6182" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Rundes Bullauge im Giebel -->
        <circle cx="41" cy="15" r="4.5" fill="#ffe588" stroke="#3c6182" stroke-width="1.3"/>
        <!-- Tür & Fenster -->
        <path d="M35 55 V39 a6 6 0 0 1 12 0 V55 Z" fill="#6aa5c9" stroke="#3c6182" stroke-width="1.2"/>
        <rect x="15" y="30" width="13" height="13" rx="2.5" fill="#ffe68c" stroke="#5b7894" stroke-width="1.2"/>
        <rect x="54" y="30" width="13" height="13" rx="2.5" fill="#ffe68c" stroke="#5b7894" stroke-width="1.2"/>
      </g>
    </svg>
  `
};

export function getWorldLocationArtSvg(locationId) {
  const renderer = WORLD_LOCATION_ART[locationId] || WORLD_LOCATION_ART.home;
  return renderer().trim();
}

// ============================================================================
// 2) Tierarzt- & Gesundheits-Medaillons (viewBox="0 0 56 56")
// ============================================================================

const VET_BADGE_ART = {
  // Warmes korallrotes Herz-Pflaster & Thermometer mit sanftem .ca-pulse
  urgent: () => `
    <svg class="ca-medallion-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-vet-urgent-bg" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#fff3f0"/>
          <stop offset="100%" stop-color="#fbd6cf"/>
        </radialGradient>
      </defs>
      <circle cx="28" cy="28" r="26" fill="url(#ca-vet-urgent-bg)" stroke="#e79a8d" stroke-width="2"/>
      <!-- Pulsierendes korallrotes Herz -->
      <g class="ca-pulse">
        <path d="M26 42 C16.5 35.5, 11.5 30.2, 11.5 24.4 A7.8 7.8 0 0 1 26 22.6 A7.8 7.8 0 0 1 40.5 24.4 C40.5 30.2, 35.5 35.5, 26 42 Z" fill="#e66457" stroke="#9e362c" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Niedliches Creme-Pflaster diagonal über dem Herz -->
        <g transform="rotate(-28 26 29)">
          <rect x="16.5" y="25.2" width="19" height="7.6" rx="3.8" fill="#fff4de" stroke="#b97b49" stroke-width="1.2"/>
          <rect x="22.8" y="26.2" width="6.4" height="5.6" rx="1.2" fill="#f3d8b4"/>
          <circle cx="19.8" cy="29" r="0.8" fill="#c7956a"/>
          <circle cx="32.2" cy="29" r="0.8" fill="#c7956a"/>
        </g>
      </g>
      <!-- Kleines Thermometer rechts -->
      <g transform="translate(38 14)">
        <rect x="2" y="1" width="5.5" height="17" rx="2.75" fill="#ffffff" stroke="#8c5443" stroke-width="1.2"/>
        <circle cx="4.75" cy="19.5" r="4" fill="#e65347" stroke="#8c5443" stroke-width="1.2"/>
        <rect x="3.7" y="7" width="2.1" height="11" rx="1" fill="#e65347"/>
      </g>
    </svg>
  `,

  // Goldenes freundliches Stethoskop mit sanftem .ca-float
  warn: () => `
    <svg class="ca-medallion-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-vet-warn-bg" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#fffbef"/>
          <stop offset="100%" stop-color="#fae2b1"/>
        </radialGradient>
      </defs>
      <circle cx="28" cy="28" r="26" fill="url(#ca-vet-warn-bg)" stroke="#e2b15a" stroke-width="2"/>
      <g class="ca-float">
        <!-- Ohrbügel & Schlauch -->
        <path d="M17 15 v7 a9 9 0 0 0 18 0 v-7" fill="none" stroke="#8d5c2a" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="17" cy="14.5" r="2.6" fill="#d98929" stroke="#7c4b18" stroke-width="1.1"/>
        <circle cx="35" cy="14.5" r="2.6" fill="#d98929" stroke="#7c4b18" stroke-width="1.1"/>
        <path d="M26 31 v4 c0 6.5 11.5 6.5 11.5 0 v-3" fill="none" stroke="#c57924" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Freundlicher Brustkopf -->
        <circle cx="37.5" cy="30.5" r="6" fill="#f7c85c" stroke="#8d5c2a" stroke-width="1.5"/>
        <circle cx="37.5" cy="30.5" r="2.7" fill="#fff6d6"/>
        <!-- Kleines goldenes Sternchen -->
        <circle cx="15" cy="37" r="2" fill="#e59d34" class="ca-twinkle"/>
      </g>
    </svg>
  `,

  // Frisches salbeigrünes Schutzschild mit Herzchen & Sternchen (.ca-twinkle)
  ok: () => `
    <svg class="ca-medallion-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-vet-ok-bg" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#f4fbf6"/>
          <stop offset="100%" stop-color="#d2ebd9"/>
        </radialGradient>
        <linearGradient id="ca-vet-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#69a985"/>
          <stop offset="100%" stop-color="#488464"/>
        </linearGradient>
      </defs>
      <circle cx="28" cy="28" r="26" fill="url(#ca-vet-ok-bg)" stroke="#8fc4a4" stroke-width="2"/>
      <!-- Weiches Schutzschild -->
      <path d="M28 11 L41 16 V27 C41 36, 34.5 41.8, 28 45 C21.5 41.8, 15 36, 15 27 V16 Z" fill="url(#ca-vet-shield)" stroke="#336249" stroke-width="1.5" stroke-linejoin="round"/>
      <!-- Kleines Herzchen im Schild -->
      <path d="M28 34.2 C23.8 31.2, 21.6 28.7, 21.6 26.2 A3.6 3.6 0 0 1 28 25.3 A3.6 3.6 0 0 1 34.4 26.2 C34.4 28.7, 32.2 31.2, 28 34.2 Z" fill="#fff7ec"/>
      <!-- Funkelnde Sternchen -->
      <g class="ca-twinkle" fill="#f5c044">
        <path d="M44 13 l1.1 2.5 2.5 1.1 -2.5 1.1 -1.1 2.5 -1.1 -2.5 -2.5 -1.1 2.5 -1.1 Z"/>
      </g>
      <circle cx="12" cy="39" r="2" fill="#f5c044" class="ca-twinkle" style="animation-delay:-1.4s"/>
    </svg>
  `
};

export function getVetBadgeArtSvg(tone = 'ok') {
  const key = tone === 'urgent' || tone === 'warn' ? tone : 'ok';
  return VET_BADGE_ART[key]().trim();
}

// ============================================================================
// 3) DIY-Bastelrezept-Illustrationen (viewBox="0 0 56 56")
// ============================================================================

const DIY_RECIPE_ART = {
  // Zweistöckige Holz-Etagere mit Croissant & Keks
  craft_bakery_display: () => `
    <svg class="ca-diy-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-diy-bak-bg" cx="35%" cy="28%" r="74%">
          <stop offset="0%" stop-color="#fffbf0"/>
          <stop offset="100%" stop-color="#f8e3be"/>
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="52" height="52" rx="14" fill="url(#ca-diy-bak-bg)" stroke="#e1bf8a" stroke-width="1.6"/>
      <!-- Mittelstange & Holzsockel -->
      <rect x="26.2" y="13" width="3.6" height="31" rx="1.8" fill="#a86d3b"/>
      <ellipse cx="28" cy="45.5" rx="11" ry="3.2" fill="#b97b45" stroke="#7c4a21" stroke-width="1.2"/>
      <!-- Unterer Teller + Keks -->
      <rect x="11" y="37" width="34" height="4" rx="2" fill="#d99e60" stroke="#7c4a21" stroke-width="1.2"/>
      <circle cx="19" cy="33.5" r="4.5" fill="#e5a654" stroke="#854e1d" stroke-width="1.1"/>
      <circle cx="17.8" cy="32.5" r="0.85" fill="#6b3b18"/>
      <circle cx="20.4" cy="34.2" r="0.85" fill="#6b3b18"/>
      <circle cx="37" cy="33.5" r="4.2" fill="#f0b868" stroke="#854e1d" stroke-width="1.1"/>
      <circle cx="37" cy="33.5" r="1.4" fill="#df6e7a"/>
      <!-- Oberer Teller + goldbraunes Croissant -->
      <rect x="15" y="24" width="26" height="3.6" rx="1.8" fill="#dfaa6c" stroke="#7c4a21" stroke-width="1.2"/>
      <g class="ca-float">
        <path d="M18.5 23 C20.5 14.5, 35.5 14.5, 37.5 23 C34.5 24.5, 31.5 23.2, 28 23.2 C24.5 23.2, 21.5 24.5, 18.5 23 Z" fill="#e89a38" stroke="#854b19" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M23.5 17.5 Q24.5 20.5 23.5 23 M32.5 17.5 Q31.5 20.5 32.5 23" fill="none" stroke="#9f5a1e" stroke-width="1.1" stroke-linecap="round"/>
      </g>
      <circle cx="28" cy="11.5" r="2.2" fill="#d99e60" stroke="#7c4a21" stroke-width="1.1"/>
    </svg>
  `,

  // Pastell-Schale mit schwebenden Seifenblasen (.ca-bubble)
  craft_bubble_fountain: () => `
    <svg class="ca-diy-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-diy-bub-bg" cx="35%" cy="28%" r="74%">
          <stop offset="0%" stop-color="#fdf4f9"/>
          <stop offset="100%" stop-color="#dceef9"/>
        </radialGradient>
        <radialGradient id="ca-diy-orb" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
          <stop offset="55%" stop-color="#d2f0ff" stop-opacity="0.58"/>
          <stop offset="100%" stop-color="#f4bedd" stop-opacity="0.78"/>
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="52" height="52" rx="14" fill="url(#ca-diy-bub-bg)" stroke="#b6cde3" stroke-width="1.6"/>
      <!-- Schwebende Seifenblasen -->
      <g class="ca-bubble">
        <circle cx="21" cy="21" r="6" fill="url(#ca-diy-orb)" stroke="#ffffff" stroke-width="1"/>
        <circle cx="19" cy="19" r="1.4" fill="#ffffff"/>
      </g>
      <g class="ca-bubble" style="animation-delay:-1.7s">
        <circle cx="34" cy="17" r="7" fill="url(#ca-diy-orb)" stroke="#ffffff" stroke-width="1.1"/>
        <path d="M31 14 a3.2 3.2 0 0 1 3.5 -1.4" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>
      </g>
      <g class="ca-bubble" style="animation-delay:-2.9s">
        <circle cx="28" cy="27" r="4.5" fill="url(#ca-diy-orb)" stroke="#ffffff" stroke-width="0.9"/>
      </g>
      <!-- Schaum & Pastell-Schale -->
      <ellipse cx="28" cy="34.5" rx="15" ry="3.6" fill="#bce6fa"/>
      <circle cx="20" cy="33.5" r="3.4" fill="#ffffff"/>
      <circle cx="26" cy="33" r="3.8" fill="#ffffff"/>
      <circle cx="33" cy="33.5" r="3.6" fill="#ffffff"/>
      <circle cx="38" cy="34.2" r="2.6" fill="#ffffff"/>
      <path d="M11 35 H45 L41.5 43.5 a6 6 0 0 1 -5.6 3.5 H20.1 a6 6 0 0 1 -5.6 -3.5 Z" fill="#f3c5d9" stroke="#ab748e" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="21" y="47" width="14" height="3" rx="1.5" fill="#dfabc2" stroke="#ab748e" stroke-width="1.1"/>
    </svg>
  `,

  // Glas-Kuppel mit grünem Moos, kleinem rotem Pilz & Glühwürmchen (.ca-twinkle)
  craft_moss_terrarium: () => `
    <svg class="ca-diy-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-diy-moss-bg" cx="35%" cy="28%" r="74%">
          <stop offset="0%" stop-color="#f6fcf4"/>
          <stop offset="100%" stop-color="#d8ebd5"/>
        </radialGradient>
        <linearGradient id="ca-diy-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
          <stop offset="55%" stop-color="#e4f7f2" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#b8dfd5" stop-opacity="0.46"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="52" height="52" rx="14" fill="url(#ca-diy-moss-bg)" stroke="#9fc49e" stroke-width="1.6"/>
      <!-- Holzsockel -->
      <rect x="13" y="42" width="30" height="5.5" rx="2.75" fill="#b87c46" stroke="#754721" stroke-width="1.3"/>
      <!-- Glas-Kuppel -->
      <path d="M15 42 V27 a13 13 0 0 1 26 0 V42 Z" fill="url(#ca-diy-glass)" stroke="#78a69a" stroke-width="1.5"/>
      <!-- Grüner Moos-Hügel -->
      <path d="M15.8 41.2 Q22 33 29 36 Q35 33 40.2 41.2 Z" fill="#68a869"/>
      <path d="M16 41.2 Q25 36.5 34 38.5 T40 41.2 Z" fill="#518e55"/>
      <!-- Kleiner roter Pilz -->
      <rect x="24.4" y="31" width="3.2" height="6.5" rx="1.4" fill="#fff6e4"/>
      <path d="M20.5 32.5 C20.5 26.8, 31.5 26.8, 31.5 32.5 Z" fill="#de5248" stroke="#8a2c24" stroke-width="1"/>
      <circle cx="24.2" cy="29.8" r="1" fill="#ffffff"/>
      <circle cx="28" cy="30.2" r="0.9" fill="#ffffff"/>
      <!-- Kleines Farnblatt -->
      <path d="M33 38 Q35 32 37.5 30" fill="none" stroke="#457f49" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Blinkende goldene Glühwürmchen -->
      <g class="ca-twinkle">
        <circle cx="23" cy="21" r="3.4" fill="#ffe678" opacity="0.45"/>
        <circle cx="23" cy="21" r="1.4" fill="#fffbe0"/>
      </g>
      <g class="ca-twinkle" style="animation-delay:-1.5s">
        <circle cx="34" cy="24" r="3" fill="#ffe678" opacity="0.42"/>
        <circle cx="34" cy="24" r="1.2" fill="#fffbe0"/>
      </g>
      <!-- Glas-Glanzbogen -->
      <path d="M18.5 26 a9.5 9.5 0 0 1 5.5 -8.2" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.88"/>
      <!-- Kleiner Kuppel-Knauf -->
      <circle cx="28" cy="12" r="2.2" fill="#e6f7f3" stroke="#78a69a" stroke-width="1.2"/>
    </svg>
  `,

  // Treibholz-Bogen mit hängenden Pastell-Muscheln, Koralle & Glasperle (.ca-float)
  craft_shell_chime: () => `
    <svg class="ca-diy-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ca-diy-shl-bg" cx="35%" cy="28%" r="74%">
          <stop offset="0%" stop-color="#f2fbff"/>
          <stop offset="100%" stop-color="#d3edf7"/>
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="52" height="52" rx="14" fill="url(#ca-diy-shl-bg)" stroke="#9ac6da" stroke-width="1.6"/>
      <!-- Treibholz-Querstab -->
      <path d="M12 17 Q28 13 44 18" fill="none" stroke="#a67c52" stroke-width="4.2" stroke-linecap="round"/>
      <!-- Hängende Schnüre & Muscheln -->
      <g class="ca-float">
        <line x1="18" y1="17" x2="18" y2="33" stroke="#8aa8b8" stroke-width="1.2"/>
        <ellipse cx="18" cy="35" rx="5" ry="4" fill="#ffd9df" stroke="#b56c78" stroke-width="1.1"/>
        <line x1="28" y1="15.5" x2="28" y2="38" stroke="#8aa8b8" stroke-width="1.2"/>
        <circle cx="28" cy="27" r="3" fill="#8fdaf0" stroke="#488ea6" stroke-width="1"/>
        <ellipse cx="28" cy="41" rx="6" ry="4.8" fill="#fff4dd" stroke="#b98a56" stroke-width="1.2"/>
        <line x1="38" y1="17.5" x2="38" y2="34" stroke="#8aa8b8" stroke-width="1.2"/>
        <ellipse cx="38" cy="36" rx="5" ry="4" fill="#d9f5ec" stroke="#5a9c86" stroke-width="1.1"/>
      </g>
      <circle cx="43" cy="25" r="1.8" fill="#f7c852" class="ca-twinkle"/>
    </svg>
  `,

  // Sanfter Fallback für künftige Bastelrezepte
  default: () => `
    <svg class="ca-diy-svg" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="52" height="52" rx="14" fill="#fff8eb" stroke="#dfbe8b" stroke-width="1.6"/>
      <path class="ca-float" d="M28 13 l4.2 9.4 10.2 1.2 -7.6 6.9 2.1 10.1 -8.9 -5.1 -8.9 5.1 2.1 -10.1 -7.6 -6.9 10.2 -1.2 Z" fill="#f5c050" stroke="#9e641d" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>
  `
};

export function getDiyRecipeArtSvg(recipeId) {
  const renderer = DIY_RECIPE_ART[recipeId] || DIY_RECIPE_ART.default;
  return renderer().trim();
}

// ============================================================================
// 4) Superkurzes 1–3-Wort Gesundheits-Badge
// ============================================================================

const COMPACT_CONDITION_MAP = {
  tummyAche: 'Bauchgrummeln',
  sniffles: 'Kleiner Schnupfen',
  pawSplinter: 'Pfoten-Splitter',
  checkupDue: 'Check-up fällig'
};

export function getCompactConditionLabel(healthInfo) {
  if (!healthInfo) return 'Topfit!';

  // Falls ein Rohtext / Condition-Key direkt übergeben wurde
  if (typeof healthInfo === 'string') {
    const raw = healthInfo.trim();
    if (!raw) return 'Topfit!';
    if (COMPACT_CONDITION_MAP[raw]) return COMPACT_CONDITION_MAP[raw];
    const lower = raw.toLowerCase();
    if (lower.includes('bauch') || lower.includes('tummy')) return 'Bauchgrummeln';
    if (lower.includes('schnupf') || lower.includes('nies') || lower.includes('sniff')) return 'Kleiner Schnupfen';
    if (lower.includes('splitter')) return 'Pfoten-Splitter';
    if (lower.includes('pfot') || lower.includes('müd') || lower.includes('schlapp') || lower.includes('letharg')) return 'Müde Pfötchen';
    if (lower.includes('check') || lower.includes('vorsorge') || lower.includes('kontrolle')) return 'Check-up fällig';
    if (lower.includes('impf') || lower.includes('vax')) return 'Impfung offen';
    if (lower.includes('gesund') || lower.includes('topfit') || lower.includes('munter')) return 'Topfit!';
    // Auf max. 3 kurze Wörter einkürzen
    return raw.split(/\s+/).slice(0, 3).join(' ');
  }

  const cond = healthInfo.condition || null;
  if (cond && COMPACT_CONDITION_MAP[cond]) {
    return COMPACT_CONDITION_MAP[cond];
  }

  if (healthInfo.isAilment || healthInfo.needsVet) {
    const shortLabel = healthInfo.conditionMeta?.shortLabel || healthInfo.conditionMeta?.label || '';
    if (shortLabel) return getCompactConditionLabel(shortLabel);
    return 'Müde Pfötchen';
  }

  const healthPct = typeof healthInfo.healthPct === 'number'
    ? healthInfo.healthPct
    : (typeof healthInfo.health === 'number' ? Math.round(healthInfo.health * 100) : 100);

  if (healthPct < 65) {
    return 'Müde Pfötchen';
  }

  if (healthInfo.vaccinated === false) {
    return 'Impfung offen';
  }

  return 'Topfit!';
}

// ============================================================================
// 5) Kompakte Raum-Piktogramm-Chips
// ============================================================================

const ROOM_PICTOGRAM_META = {
  living: { icon: '🛋️', title: 'Wohnzimmer' },
  kitchen: { icon: '🍲', title: 'Küche' },
  garden: { icon: '🌿', title: 'Sonnengarten' },
  loft: { icon: '✨', title: 'Dachboden' },
  bedroom: { icon: '🛏️', title: 'Schlafzimmer' },
  atelier: { icon: '🫧', title: 'Atelier' }
};

export function getRoomPictogramsHtml(roomIds = []) {
  if (!roomIds) return '';
  const list = typeof roomIds === 'string'
    ? [roomIds]
    : (typeof roomIds[Symbol.iterator] === 'function' ? Array.from(roomIds) : []);
  if (!list.length) return '';

  const seen = new Set();
  const chips = [];
  for (const id of list) {
    if (typeof id !== 'string' || seen.has(id)) continue;
    const meta = ROOM_PICTOGRAM_META[id];
    if (!meta) continue;
    seen.add(id);
    chips.push(`<span class="room-picto" title="${meta.title}" aria-label="${meta.title}">${meta.icon}</span>`);
  }
  return chips.join('');
}

// ============================================================================
// 6) Visueller Abenteuer-Weg („Master-Weg“ mit 8 interaktiven Stationen)
// ============================================================================

export function getMasterPathStations(sim, houseLevel = 1) {
  const unlockedRooms = sim?.unlockedRooms instanceof Set ? sim.unlockedRooms : new Set(['living']);
  const unlockedHouses = sim?.unlockedHouses instanceof Set ? sim.unlockedHouses : new Set(['home']);
  const byLoc = sim?.outingStats?.byLocation || {};
  const hasVisitedFriend = Object.values(sim?.petFriendships || {}).some((f) => (f?.visits || 0) >= 1) || (byLoc.visitFriend || 0) >= 1;

  const raw = [
    {
      id: 'st_home',
      icon: '🏡',
      title: 'Stadthaus',
      sub: 'Einzug',
      done: true,
      ready: true,
      future: false,
      action: 'house:home',
      hint: 'Dein gemütliches Start-Haus in der Schnurr-Allee'
    },
    {
      id: 'st_bakery',
      icon: '🥐',
      title: 'Bäckerei',
      sub: unlockedRooms.has('kitchen') ? 'Ausflug' : 'Küche',
      done: unlockedRooms.has('kitchen') && (byLoc.bakery || 0) >= 1,
      ready: true,
      future: false,
      action: 'outing:bakery',
      hint: 'Backe mit Bäcker Bruno duftende Pfoten-Kekse!'
    },
    {
      id: 'st_salon',
      icon: '✂️',
      title: 'Pfoten-Salon',
      sub: houseLevel >= 2 ? 'Ausflug' : 'St. 2',
      done: unlockedRooms.has('garden') && (byLoc.salon || 0) >= 1,
      ready: houseLevel >= 2,
      future: false,
      action: 'outing:salon',
      hint: 'Schaumbad & Glanz-Styling bei Friseurin Flora'
    },
    {
      id: 'st_forest',
      icon: '🌲',
      title: 'Flüsterwald',
      sub: houseLevel >= 3 ? 'Ausflug' : 'St. 3',
      done: unlockedRooms.has('loft') && (byLoc.forest || 0) >= 1,
      ready: houseLevel >= 3,
      future: false,
      action: 'outing:forest',
      hint: 'Bach-Brücke, Igel, Frosch & Abend-Glühwürmchen'
    },
    {
      id: 'st_cabin',
      icon: '🪵',
      title: 'Waldhaus',
      sub: unlockedHouses.has('forestCabin') ? '2. Haus' : (houseLevel >= 4 ? '1200 🪙' : 'St. 4'),
      done: unlockedHouses.has('forestCabin'),
      ready: houseLevel >= 4,
      future: false,
      action: 'house:forestCabin',
      hint: 'Dein 2. Traum-Haus mit Steinkamin & +2 Möbelplätzen je Raum!'
    },
    {
      id: 'st_beach',
      icon: '🏖️',
      title: 'Strand',
      sub: houseLevel >= 4 ? 'Ausflug' : 'St. 4',
      done: (byLoc.beach || 0) >= 1,
      ready: houseLevel >= 4,
      future: false,
      action: 'outing:beach',
      hint: 'Sandburg, Muscheln & Eis-Bella am Sonnen-Strand!'
    },
    {
      id: 'st_coast',
      icon: '🌊',
      title: 'Küsten-Villa',
      sub: unlockedHouses.has('coastalVilla') ? '3. Haus' : (houseLevel >= 5 ? '1800 🪙' : 'St. 5'),
      done: unlockedHouses.has('coastalVilla'),
      ready: houseLevel >= 5,
      future: false,
      action: 'house:coastalVilla',
      hint: 'Dein 3. Traum-Haus am Meer mit Leuchtturm & +3 Möbelplätzen je Raum!'
    },
    {
      id: 'st_friends',
      icon: '🤝',
      title: 'Besuche',
      sub: hasVisitedFriend ? 'Freunde 💕' : 'Besuchen',
      done: hasVisitedFriend,
      ready: true,
      future: false,
      action: 'social:friends',
      hint: 'Besuche Freunde in 3D mit deinem Lieblingstier & teile deinen Haus-Code!'
    }
  ];

  // Erste offene Station als aktuelles Ziel markieren
  let currentAssigned = false;
  for (const st of raw) {
    if (!st.done && !currentAssigned) {
      st.isCurrent = true;
      currentAssigned = true;
    } else {
      st.isCurrent = false;
    }
  }
  if (!currentAssigned && raw.length) {
    raw[raw.length - 1].isCurrent = true;
  }

  return raw;
}

export function renderMasterPathHtml(sim, { houseLevel = 1, petAvatarSvg = '', compact = false } = {}) {
  const stations = getMasterPathStations(sim, houseLevel);
  const doneCount = stations.filter((s) => s.done).length;
  const totalCount = stations.length;
  const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);

  return `
    <section class="master-path-card${compact ? ' is-compact' : ''}" aria-label="Dein Abenteuer-Weg">
      <div class="mp-head">
        <div class="mp-head-left">
          <span class="mp-head-icon" aria-hidden="true">🗺️</span>
          <h3 class="mp-title">Dein Abenteuer-Weg</h3>
        </div>
        <div class="mp-head-right">
          <span class="mp-progress-pill">⭐ ${doneCount} / ${totalCount}</span>
          ${compact ? '<button type="button" class="mp-open-map-btn" data-mp-open-map="1">🗺️ Welt</button>' : ''}
        </div>
      </div>

      <div class="mp-bar-track" aria-hidden="true">
        <div class="mp-bar-fill" style="width:${pct}%"></div>
      </div>

      <div class="mp-scroll" role="list" aria-label="Stationen deiner Reise">
        <div class="mp-track">
          ${stations.map((st, idx) => {
            const stateClass = st.future
              ? 'is-future'
              : st.done
                ? 'is-done'
                : st.isCurrent
                  ? 'is-current'
                  : (st.ready ? 'is-ready' : 'is-locked');
            const waveClass = idx % 2 === 0 ? 'mp-wave-up' : 'mp-wave-down';
            const prevDone = idx > 0 && stations[idx - 1].done;
            const connClass = prevDone ? 'mp-connector is-done' : (st.future ? 'mp-connector is-future' : 'mp-connector');
            return `
              ${idx > 0 ? `<span class="${connClass}" aria-hidden="true"></span>` : ''}
              <button
                type="button"
                role="listitem"
                class="mp-station ${stateClass} ${waveClass}"
                data-mp-action="${st.action}"
                data-mp-hint="${st.hint.replace(/"/g, '&quot;')}"
                title="${st.hint.replace(/"/g, '&quot;')}"
              >
                ${st.isCurrent && petAvatarSvg ? `<span class="mp-pet-marker ca-float" aria-hidden="true">${petAvatarSvg}</span>` : ''}
                <span class="mp-medallion${st.isCurrent ? ' ca-pulse' : ''}">
                  <span class="mp-icon" aria-hidden="true">${st.icon}</span>
                  ${st.done ? '<span class="mp-badge-dot is-check" aria-hidden="true">✓</span>' : ''}
                  ${!st.done && !st.ready && !st.future ? '<span class="mp-badge-dot is-lock" aria-hidden="true">🔒</span>' : ''}
                  ${st.future ? '<span class="mp-badge-dot is-soon" aria-hidden="true">✨</span>' : ''}
                </span>
                <span class="mp-label">${st.title}</span>
                <span class="mp-sub">${st.isCurrent && !st.done ? '▶ Weiter' : st.sub}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

// ============================================================================
// 5) Visuelle Trick-Illustrationen (6 animierte Bilderbuch-Piktogramme)
//    Dynamisch eingefärbt in Fellfarbe & Ohrenform des gewählten Haustiers!
// ============================================================================

function _safeHex(color, fallback = '#d98448') {
  return typeof color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(color.trim())
    ? color.trim()
    : fallback;
}

function _trickEarsSvg(species, cx, cy, coat, inner = '#f6c7cc') {
  if (species === 'rabbit') {
    return `
      <ellipse cx="${cx - 5.5}" cy="${cy - 14.5}" rx="3.4" ry="9.5" transform="rotate(-12 ${cx - 5.5} ${cy - 14.5})" fill="${coat}" stroke="#6c452b" stroke-width="1.4"/>
      <ellipse cx="${cx - 5.5}" cy="${cy - 14.5}" rx="1.6" ry="6.2" transform="rotate(-12 ${cx - 5.5} ${cy - 14.5})" fill="${inner}"/>
      <ellipse cx="${cx + 5.5}" cy="${cy - 14.5}" rx="3.4" ry="9.5" transform="rotate(12 ${cx + 5.5} ${cy - 14.5})" fill="${coat}" stroke="#6c452b" stroke-width="1.4"/>
      <ellipse cx="${cx + 5.5}" cy="${cy - 14.5}" rx="1.6" ry="6.2" transform="rotate(12 ${cx + 5.5} ${cy - 14.5})" fill="${inner}"/>
    `;
  }
  if (species === 'dog') {
    return `
      <ellipse cx="${cx - 11.5}" cy="${cy - 1.5}" rx="4.2" ry="7.8" transform="rotate(18 ${cx - 11.5} ${cy - 1.5})" fill="${coat}" stroke="#6c452b" stroke-width="1.4"/>
      <ellipse cx="${cx + 11.5}" cy="${cy - 1.5}" rx="4.2" ry="7.8" transform="rotate(-18 ${cx + 11.5} ${cy - 1.5})" fill="${coat}" stroke="#6c452b" stroke-width="1.4"/>
    `;
  }
  if (species === 'hamster') {
    return `
      <circle cx="${cx - 8.5}" cy="${cy - 8.5}" r="4.3" fill="${coat}" stroke="#6c452b" stroke-width="1.4"/>
      <circle cx="${cx - 8.5}" cy="${cy - 8.5}" r="2.2" fill="${inner}"/>
      <circle cx="${cx + 8.5}" cy="${cy - 8.5}" r="4.3" fill="${coat}" stroke="#6c452b" stroke-width="1.4"/>
      <circle cx="${cx + 8.5}" cy="${cy - 8.5}" r="2.2" fill="${inner}"/>
    `;
  }
  if (species === 'bird') {
    return `
      <path d="M${cx - 2} ${cy - 10} Q${cx} ${cy - 17} ${cx + 3} ${cy - 11} Q${cx + 6} ${cy - 15} ${cx + 5} ${cy - 9}" fill="none" stroke="${coat}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  }
  // Katze (Standard)
  return `
    <path d="M${cx - 10.5} ${cy - 5} L${cx - 8.5} ${cy - 14.5} L${cx - 2.5} ${cy - 9.2} Z" fill="${coat}" stroke="#6c452b" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M${cx - 8.8} ${cy - 6.6} L${cx - 7.8} ${cy - 11.8} L${cx - 4.4} ${cy - 8.8} Z" fill="${inner}"/>
    <path d="M${cx + 10.5} ${cy - 5} L${cx + 8.5} ${cy - 14.5} L${cx + 2.5} ${cy - 9.2} Z" fill="${coat}" stroke="#6c452b" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M${cx + 8.8} ${cy - 6.6} L${cx + 7.8} ${cy - 11.8} L${cx + 4.4} ${cy - 8.8} Z" fill="${inner}"/>
  `;
}

function _trickFaceSvg(species, cx, cy, { happy = false } = {}) {
  const eyes = happy
    ? `<path d="M${cx - 6} ${cy - 1.2} Q${cx - 4} ${cy - 3.6} ${cx - 2} ${cy - 1.2}" fill="none" stroke="#4a2c1a" stroke-width="1.6" stroke-linecap="round"/>
       <path d="M${cx + 2} ${cy - 1.2} Q${cx + 4} ${cy - 3.6} ${cx + 6} ${cy - 1.2}" fill="none" stroke="#4a2c1a" stroke-width="1.6" stroke-linecap="round"/>`
    : `<circle cx="${cx - 4.2}" cy="${cy - 1.5}" r="1.9" fill="#3a2114"/>
       <circle cx="${cx - 4.8}" cy="${cy - 2.2}" r="0.65" fill="#ffffff"/>
       <circle cx="${cx + 4.2}" cy="${cy - 1.5}" r="1.9" fill="#3a2114"/>
       <circle cx="${cx + 3.6}" cy="${cy - 2.2}" r="0.65" fill="#ffffff"/>`;

  const mouth = species === 'bird'
    ? `<path d="M${cx - 2.5} ${cy + 1} L${cx} ${cy + 4.5} L${cx + 2.5} ${cy + 1} Z" fill="#f3a63b" stroke="#854b14" stroke-width="1" stroke-linejoin="round"/>`
    : `<ellipse cx="${cx}" cy="${cy + 2.8}" rx="4.5" ry="3.1" fill="#fff4e4" opacity="0.92"/>
       <circle cx="${cx}" cy="${cy + 1.4}" r="1.35" fill="#e57f8e"/>
       <path d="M${cx - 2.2} ${cy + 3.4} Q${cx} ${cy + 4.8} ${cx + 2.2} ${cy + 3.4}" fill="none" stroke="#6c452b" stroke-width="1.15" stroke-linecap="round"/>`;

  return `
    ${eyes}
    <circle cx="${cx - 7.2}" cy="${cy + 1.5}" r="2.1" fill="#f497a9" opacity="0.5"/>
    <circle cx="${cx + 7.2}" cy="${cy + 1.5}" r="2.1" fill="#f497a9" opacity="0.5"/>
    ${mouth}
  `;
}

export function getTrickArtSvg(trickId, { coat = '#d98448', species = 'cat', level = 0 } = {}) {
  const c = _safeHex(coat, '#d98448');
  const sp = species || 'cat';
  const learned = Number(level) >= 1;
  const mastered = Number(level) >= 3;

  const palettes = {
    sit: { bg1: '#fff5dc', bg2: '#fae6be', ground: '#e9cf9f', accent: '#e59a32' },
    paw: { bg1: '#ffeff2', bg2: '#fbdbe4', ground: '#ecc1cd', accent: '#df6b8a' },
    spin: { bg1: '#eaf7fb', bg2: '#d5eef7', ground: '#b6dce8', accent: '#4895b8' },
    bow: { bg1: '#f5effc', bg2: '#e7dbf7', ground: '#d2c0ea', accent: '#7c5cb0' },
    jump: { bg1: '#eef8ea', bg2: '#d9efd3', ground: '#b9deb0', accent: '#5a9b5e' },
    roll: { bg1: '#fff2e6', bg2: '#fce0c7', ground: '#edc6a3', accent: '#d97b43' }
  };
  const pal = palettes[trickId] || palettes.sit;

  const sparkles = `
    <g class="ca-twinkle" fill="${mastered ? '#f3b229' : pal.accent}" opacity="${learned ? '0.95' : '0.68'}">
      <path d="M22 18 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6 Z"/>
      <path d="M98 15 l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2 Z"/>
    </g>
  `;

  let scene = '';
  if (trickId === 'sit') {
    // Stolzes aufrechtes Sitzen mit wippendem Schwänzchen & Glanz-Krönchen
    scene = `
      <ellipse cx="60" cy="69" rx="22" ry="5.2" fill="${pal.ground}" opacity="0.72"/>
      <g class="tr-anim-gentle">
        <!-- Schwänzchen -->
        <path d="M72 62 Q86 58 84 46" fill="none" stroke="${c}" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M72 62 Q86 58 84 46" fill="none" stroke="#6c452b" stroke-width="1.3" stroke-linecap="round" opacity="0.55"/>
        <!-- Aufrechter Körper -->
        <ellipse cx="60" cy="54" rx="14.5" ry="15.5" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        <ellipse cx="60" cy="57" rx="8.2" ry="9.5" fill="#fff5e6" opacity="0.88"/>
        <!-- Ordentliche Vorderpfötchen -->
        <ellipse cx="53.5" cy="66.5" rx="4.4" ry="3.3" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <ellipse cx="66.5" cy="66.5" rx="4.4" ry="3.3" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <!-- Kopf -->
        ${_trickEarsSvg(sp, 60, 32, c)}
        <circle cx="60" cy="32" r="12.2" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        ${_trickFaceSvg(sp, 60, 33, { happy: learned })}
      </g>
      <!-- Kleiner Stolz-Stern über dem Kopf -->
      <path d="M60 7 l1.8 4.2 4.4 0.4 -3.3 2.8 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.8 4.4 -0.4 Z" fill="#f7be38" stroke="#9e6712" stroke-width="0.9" class="ca-pulse"/>
    `;
  } else if (trickId === 'paw') {
    // Freundliches Pfötchen heben + kleines Herzchen
    scene = `
      <ellipse cx="56" cy="69" rx="22" ry="5.2" fill="${pal.ground}" opacity="0.72"/>
      <g>
        <!-- Körper -->
        <ellipse cx="54" cy="55" rx="14.5" ry="14" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        <ellipse cx="55" cy="57" rx="8" ry="8.5" fill="#fff5e6" opacity="0.86"/>
        <!-- Standpfote -->
        <ellipse cx="47.5" cy="66.5" rx="4.5" ry="3.3" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <!-- Erhobenes winkendes Pfötchen -->
        <g class="tr-anim-wave" style="transform-origin: 65px 52px">
          <path d="M63 54 Q74 47 79 40" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M63 54 Q74 47 79 40" fill="none" stroke="#6c452b" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
          <circle cx="80.5" cy="38.5" r="4.8" fill="#fff5e6" stroke="#6c452b" stroke-width="1.5"/>
          <circle cx="80.5" cy="38.8" r="1.9" fill="#f29cb0"/>
        </g>
        <!-- Kopf -->
        ${_trickEarsSvg(sp, 54, 34, c)}
        <circle cx="54" cy="34" r="12" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        ${_trickFaceSvg(sp, 54, 35, { happy: true })}
      </g>
      <!-- Schwebendes Herzchen über dem Pfötchen -->
      <path d="M88 26 c0-2.8 3.6-4.2 5.4-1.7 c1.8-2.5 5.4-1.1 5.4 1.7 c0 3.6-5.4 6.6-5.4 6.6 s-5.4-3-5.4-6.6 Z" fill="#ef7995" stroke="#993b55" stroke-width="0.9" class="ca-float"/>
    `;
  } else if (trickId === 'spin') {
    // 360°-Pirouette mit geschwungenen Wirbel-Pfeilen
    scene = `
      <ellipse cx="60" cy="69" rx="23" ry="5" fill="${pal.ground}" opacity="0.72"/>
      <!-- Hinterer Wirbelbogen -->
      <path d="M26 48 C22 36 42 29 66 31 C86 33 96 40 92 48" fill="none" stroke="#6db9d6" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round" opacity="0.75"/>
      <g class="tr-anim-spin" style="transform-origin: 60px 48px">
        <!-- Fliegender Körper in Drehung -->
        <ellipse cx="60" cy="52" rx="14" ry="12.5" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        <ellipse cx="60" cy="54" rx="7.8" ry="7.2" fill="#fff5e6" opacity="0.86"/>
        <ellipse cx="48" cy="59" rx="4.2" ry="3.2" fill="#fff5e6" stroke="#6c452b" stroke-width="1.3"/>
        <ellipse cx="72" cy="59" rx="4.2" ry="3.2" fill="#fff5e6" stroke="#6c452b" stroke-width="1.3"/>
        ${_trickEarsSvg(sp, 60, 32, c)}
        <circle cx="60" cy="32" r="11.8" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        ${_trickFaceSvg(sp, 60, 33, { happy: true })}
      </g>
      <!-- Vorderer 360°-Pfeil -->
      <path d="M92 50 C88 61 42 64 28 53" fill="none" stroke="#3c8eb0" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M25 57 L27.5 51 L33.5 53.5" fill="none" stroke="#3c8eb0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  } else if (trickId === 'bow') {
    // Elegante Künstler-Verbeugung mit Zylinder & Bühnenlicht
    scene = `
      <!-- Warmes Bühnen-Spotlight -->
      <polygon points="46,4 74,4 94,72 26,72" fill="#fff6d6" opacity="0.48"/>
      <ellipse cx="60" cy="69" rx="26" ry="5" fill="${pal.ground}" opacity="0.76"/>
      <g class="tr-anim-gentle">
        <!-- Hinterteil hoch, Vorderpfoten tief in Verbeugung -->
        <path d="M74 44 Q88 38 89 28" fill="none" stroke="${c}" stroke-width="4.8" stroke-linecap="round"/>
        <ellipse cx="68" cy="49" rx="14.5" ry="11.5" transform="rotate(-16 68 49)" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        <ellipse cx="76" cy="64" rx="4.5" ry="3.4" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <!-- Tief ausgestreckte Vorderpfoten -->
        <path d="M52 57 L35 65" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="34" cy="65.5" rx="4.6" ry="3" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <!-- Tief geneigter Kopf -->
        ${_trickEarsSvg(sp, 46, 46, c)}
        <circle cx="46" cy="46" r="11.2" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        ${_trickFaceSvg(sp, 46, 47, { happy: true })}
        <!-- Kleiner Künstler-Zylinderhut -->
        <g transform="rotate(-18 46 31)">
          <rect x="38.5" y="21" width="14" height="10" rx="2.2" fill="#4b3a63" stroke="#2c1e40" stroke-width="1.2"/>
          <rect x="38.5" y="27.8" width="14" height="2.4" fill="#f3b63a"/>
          <rect x="34.5" y="30.2" width="22" height="3" rx="1.5" fill="#4b3a63" stroke="#2c1e40" stroke-width="1.1"/>
        </g>
      </g>
    `;
  } else if (trickId === 'jump') {
    // Federleichter Sternen-Sprung hoch über dem Boden!
    scene = `
      <!-- Kleiner Bodenschatten weit unten -->
      <ellipse cx="60" cy="72" rx="15" ry="3.4" fill="${pal.ground}" opacity="0.72"/>
      <!-- Sprungbogen -->
      <path d="M22 68 Q60 22 98 66" fill="none" stroke="#7bc27e" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round" opacity="0.8"/>
      <!-- Funkelnde Sterne unter dem Sprung -->
      <g class="ca-twinkle" fill="#f7be38">
        <path d="M40 57 l1.3 3 3 1.3 -3 1.3 -1.3 3 -1.3 -3 -3 -1.3 3 -1.3 Z"/>
        <path d="M80 55 l1.5 3.4 3.4 1.5 -3.4 1.5 -1.5 3.4 -1.5 -3.4 -3.4 -1.5 3.4 -1.5 Z"/>
      </g>
      <!-- Springendes Tier hoch in der Luft -->
      <g class="tr-anim-hop">
        <path d="M74 36 Q86 30 88 22" fill="none" stroke="${c}" stroke-width="4.8" stroke-linecap="round"/>
        <ellipse cx="62" cy="38" rx="14.5" ry="10.5" transform="rotate(-12 62 38)" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        <ellipse cx="62" cy="40" rx="8" ry="5.5" transform="rotate(-12 62 40)" fill="#fff5e6" opacity="0.82"/>
        <!-- Gestreckte Sprung-Pfötchen -->
        <ellipse cx="45" cy="43" rx="4.5" ry="3" transform="rotate(-24 45 43)" fill="#fff5e6" stroke="#6c452b" stroke-width="1.3"/>
        <ellipse cx="75" cy="46" rx="4.5" ry="3" transform="rotate(24 75 46)" fill="#fff5e6" stroke="#6c452b" stroke-width="1.3"/>
        ${_trickEarsSvg(sp, 50, 26, c)}
        <circle cx="50" cy="26" r="11" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        ${_trickFaceSvg(sp, 50, 27, { happy: true })}
      </g>
    `;
  } else {
    // 'roll' – Fröhliche Kuller-Rolle über den Rücken!
    scene = `
      <ellipse cx="60" cy="70" rx="25" ry="4.8" fill="${pal.ground}" opacity="0.72"/>
      <!-- Roll-Bewegungsbögen rund ums Tier -->
      <path d="M30 40 A30 26 0 0 1 88 36" fill="none" stroke="#e48b53" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 3"/>
      <path d="M84 31 L89.5 36.5 L83.5 40" fill="none" stroke="#e48b53" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Kullerndes rundes Tier auf dem Rücken -->
      <g class="tr-anim-roll" style="transform-origin: 60px 49px">
        <circle cx="60" cy="49" r="16.5" fill="${c}" stroke="#6c452b" stroke-width="1.6"/>
        <ellipse cx="60" cy="47" rx="10" ry="8.5" fill="#fff5e6" opacity="0.88"/>
        <!-- Lustig in die Luft gestreckte Pfötchen -->
        <ellipse cx="47" cy="36" rx="4.2" ry="3.2" transform="rotate(-30 47 36)" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <ellipse cx="73" cy="36" rx="4.2" ry="3.2" transform="rotate(30 73 36)" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <ellipse cx="49" cy="60" rx="4.2" ry="3.1" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <ellipse cx="71" cy="60" rx="4.2" ry="3.1" fill="#fff5e6" stroke="#6c452b" stroke-width="1.4"/>
        <!-- Fröhliches Gesicht -->
        ${_trickFaceSvg(sp, 60, 49, { happy: true })}
      </g>
      <!-- Konfetti-Pünktchen -->
      <circle cx="24" cy="54" r="2.6" fill="#ef7995" class="ca-float"/>
      <circle cx="96" cy="52" r="2.6" fill="#59b5c9" class="ca-float" style="animation-delay:-1.4s"/>
      <circle cx="90" cy="22" r="2.2" fill="#f7be38" class="ca-twinkle"/>
    `;
  }

  return `
    <svg class="trick-art-svg" viewBox="0 0 120 82" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="tr-bg-${trickId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${pal.bg1}"/>
          <stop offset="100%" stop-color="${pal.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="120" height="82" rx="12" fill="url(#tr-bg-${trickId})"/>
      ${sparkles}
      ${scene}
    </svg>
  `;
}
