/* ============================================================
   Hand-crafted SVG illustrations matching every screenshot
   - Hero glowing sky lantern with heart cutout & flame
   - Background mini sky lanterns
   - Three ornate firework rockets + golden satin ribbon bow
   - Purple & gold diagonal-striped confetti popper
   - Two shimmering champagne flutes with rising bubbles
   - Rectangular manifestation heart lantern + cream heart charm
   ============================================================ */

export function heroLanternSVG() {
  return `
  <svg viewBox="0 0 220 265" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lanBody" x1="0" y1="0" x2="1" y2="0.85">
        <stop offset="0%" stop-color="#f7c87e"/>
        <stop offset="40%" stop-color="#fbe4aa"/>
        <stop offset="72%" stop-color="#f9d282"/>
        <stop offset="100%" stop-color="#ea9f58"/>
      </linearGradient>
      <radialGradient id="lanInnerGlow" cx="50%" cy="76%" r="58%">
        <stop offset="0%" stop-color="#fffef2" stop-opacity="0.98"/>
        <stop offset="35%" stop-color="#ffea99" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#f39c4b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="lanRim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff8d6"/>
        <stop offset="100%" stop-color="#e39d5b"/>
      </linearGradient>
      <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="#ffe066"/>
        <stop offset="100%" stop-color="#ff8c1a" stop-opacity="0"/>
      </radialGradient>
      <filter id="paperNoise" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" stitchTiles="stitch" result="noise"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.72  0 0 0 0 0.42  0 0 0 0 0.16  0 0 0 0.14 0" in="noise" result="coloredNoise"/>
        <feComposite operator="in" in="coloredNoise" in2="SourceGraphic"/>
      </filter>
    </defs>

    <!-- Main cylinder body -->
    <path d="M40,42 C42,22 178,22 180,42 L173,205 C173,225 47,225 47,205 Z" fill="url(#lanBody)"/>
    <!-- Subtle paper texture overlay -->
    <path d="M40,42 C42,22 178,22 180,42 L173,205 C173,225 47,225 47,205 Z" fill="#c97236" opacity="0.16" filter="url(#paperNoise)"/>
    <!-- Vertical paper rib lines -->
    <path d="M110,27 L110,218" stroke="#c87b3a" stroke-opacity="0.18" stroke-width="1.5"/>
    <path d="M72,33 L76,214" stroke="#c87b3a" stroke-opacity="0.12" stroke-width="1.2"/>
    <path d="M148,33 L144,214" stroke="#c87b3a" stroke-opacity="0.12" stroke-width="1.2"/>

    <!-- Warm inner candle illumination -->
    <path d="M40,42 C42,22 178,22 180,42 L173,205 C173,225 47,225 47,205 Z" fill="url(#lanInnerGlow)"/>

    <!-- Heart cutout motif -->
    <g transform="translate(106, 108) rotate(-4)">
      <path d="M0,28 C-26,8 -42,-8 -40,-24 C-38,-38 -20,-42 -8,-30 C-3,-25 -1,-20 0,-18 C1,-20 3,-25 8,-30 C20,-42 38,-38 40,-24 C42,-8 26,8 0,28 Z" fill="#bc6a44" opacity="0.72"/>
      <!-- Heart fold highlight -->
      <path d="M0,-18 C1,-20 3,-25 8,-30 C20,-42 38,-38 40,-24 C42,-8 26,8 0,28 Z" fill="#a85633" opacity="0.3"/>
      <circle cx="15" cy="-16" r="4" fill="#fbe1a6" opacity="0.78"/>
    </g>

    <!-- Decorative sparkles -->
    <path d="M150,82 l3,9 l9,3 l-9,3 l-3,9 l-3,-9 l-9,-3 l9,-3 z" fill="#b7663e" opacity="0.55"/>
    <path d="M154,132 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 l6,-2 z" fill="#b7663e" opacity="0.45"/>
    <circle cx="62" cy="144" r="3" fill="#be6b40" opacity="0.38"/>

    <!-- Subtle scalloped lower paper petals -->
    <g fill="#e59c5b" opacity="0.35">
      <ellipse cx="64" cy="182" rx="6" ry="12" transform="rotate(-12 64 182)"/>
      <ellipse cx="90" cy="188" rx="6" ry="13"/>
      <ellipse cx="130" cy="188" rx="6" ry="13"/>
      <ellipse cx="156" cy="182" rx="6" ry="12" transform="rotate(12 156 182)"/>
    </g>

    <!-- Top rounded crown -->
    <ellipse cx="110" cy="39" rx="70" ry="12" fill="url(#lanRim)" opacity="0.65"/>

    <!-- Bottom opening ring -->
    <ellipse cx="110" cy="206" rx="63" ry="19" fill="#fdf3d3" stroke="#e4a96a" stroke-width="2.5"/>
    <ellipse cx="110" cy="206" rx="54" ry="14" fill="url(#flameGlow)"/>

    <!-- Animated flame -->
    <g>
      <path d="M110,192 C116,202 117,212 110,217 C103,212 104,202 110,192 Z" fill="#ffb838">
        <animate attributeName="d" values="M110,192 C116,202 117,212 110,217 C103,212 104,202 110,192 Z;M111,189 C118,200 116,212 110,217 C103,212 102,200 111,189 Z;M110,192 C116,202 117,212 110,217 C103,212 104,202 110,192 Z" dur="0.9s" repeatCount="indefinite"/>
      </path>
      <ellipse cx="110" cy="209" rx="4.5" ry="7" fill="#fffdf0"/>
    </g>
  </svg>`;
}

export function miniLanternSVG() {
  return `
  <svg viewBox="0 0 60 76" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="miniL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f7d58b"/>
        <stop offset="70%" stop-color="#fde8aa"/>
        <stop offset="100%" stop-color="#fff8d6"/>
      </linearGradient>
    </defs>
    <path d="M10,10 C12,4 48,4 50,10 L47,58 C47,64 13,64 13,58 Z" fill="url(#miniL)"/>
    <path d="M30,41 C22,34 18,29 19,24 C20,20 26,19 30,24 C34,19 40,20 41,24 C42,29 38,34 30,41 Z" fill="#b8643f" opacity="0.45"/>
    <ellipse cx="30" cy="59" rx="16" ry="5" fill="#fffef0"/>
  </svg>`;
}

export function rocketSVG(variant) {
  // 0 = purple w/ stars, 1 = crimson w/ starburst, 2 = purple-gold diagonal stripes
  if (variant === 0) {
    return `
    <svg viewBox="0 0 70 215" width="66" height="202" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rStick0" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#9e743f"/><stop offset="50%" stop-color="#f2d68d"/><stop offset="100%" stop-color="#7c562c"/>
        </linearGradient>
        <linearGradient id="rBody0" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#35195e"/><stop offset="48%" stop-color="#6e3c9c"/><stop offset="100%" stop-color="#2a124a"/>
        </linearGradient>
        <linearGradient id="rCone0" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4e267d"/><stop offset="50%" stop-color="#9359c2"/><stop offset="100%" stop-color="#331757"/>
        </linearGradient>
        <linearGradient id="rGold0" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#a67c32"/><stop offset="50%" stop-color="#ffe8a6"/><stop offset="100%" stop-color="#9a6d28"/>
        </linearGradient>
      </defs>
      <!-- Stick -->
      <rect x="31" y="106" width="8" height="104" rx="3" fill="url(#rStick0)"/>
      <path d="M31 120l8 8M31 138l8 8M31 156l8 8M31 174l8 8" stroke="#532882" stroke-width="2.5" opacity="0.55"/>
      <!-- Fuse -->
      <path d="M27,108 Q18,120 22,130" fill="none" stroke="#d8c39b" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="22" cy="130" r="3" fill="#ffcf54"/>
      <!-- Rocket body -->
      <rect x="13" y="42" width="44" height="62" rx="4" fill="url(#rBody0)"/>
      <!-- Gold bands -->
      <rect x="11" y="38" width="48" height="8" rx="3" fill="url(#rGold0)"/>
      <rect x="11" y="99" width="48" height="8" rx="3" fill="url(#rGold0)"/>
      <!-- Stars on body -->
      <g fill="#f6d57a">
        <path d="M26 56l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/>
        <path d="M44 72l2 4.5 4.5.8-3.4 2.8.8 4.4-3.9-2.4-3.9 2.4.8-4.4-3.4-2.8 4.5-.8z"/>
        <circle cx="24" cy="84" r="2.2"/>
        <circle cx="43" cy="54" r="1.8"/>
      </g>
      <!-- Nose cone -->
      <path d="M11,40 L35,4 L59,40 Z" fill="url(#rCone0)"/>
      <path d="M35,4 L43,40 L35,40 Z" fill="#fff" opacity="0.12"/>
    </svg>`;
  }

  if (variant === 1) {
    return `
    <svg viewBox="0 0 70 225" width="68" height="218" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rStick1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#9e743f"/><stop offset="50%" stop-color="#f5dc99"/><stop offset="100%" stop-color="#7c562c"/>
        </linearGradient>
        <linearGradient id="rBody1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#691637"/><stop offset="50%" stop-color="#b53363"/><stop offset="100%" stop-color="#52102b"/>
        </linearGradient>
        <linearGradient id="rCone1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#871f47"/><stop offset="50%" stop-color="#d44d7f"/><stop offset="100%" stop-color="#601331"/>
        </linearGradient>
        <linearGradient id="rGold1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#a67c32"/><stop offset="50%" stop-color="#ffeaa8"/><stop offset="100%" stop-color="#9a6d28"/>
        </linearGradient>
      </defs>
      <rect x="31" y="114" width="8" height="106" rx="3" fill="url(#rStick1)"/>
      <path d="M31 128l8 8M31 146l8 8M31 164l8 8M31 182l8 8" stroke="#7d2248" stroke-width="2.5" opacity="0.5"/>
      <path d="M27,114 Q17,128 23,138" fill="none" stroke="#d8c39b" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="23" cy="138" r="3" fill="#ffcf54"/>
      <rect x="12" y="46" width="46" height="66" rx="4" fill="url(#rBody1)"/>
      <rect x="10" y="42" width="50" height="8" rx="3" fill="url(#rGold1)"/>
      <rect x="10" y="106" width="50" height="8" rx="3" fill="url(#rGold1)"/>
      <!-- Gold starburst -->
      <g stroke="#ffe398" stroke-width="1.6" stroke-linecap="round" transform="translate(35, 76)">
        <line x1="0" y1="-13" x2="0" y2="13"/>
        <line x1="-13" y1="0" x2="13" y2="0"/>
        <line x1="-9" y1="-9" x2="9" y2="9"/>
        <line x1="9" y1="-9" x2="-9" y2="9"/>
        <line x1="-5" y1="-11" x2="5" y2="11" opacity="0.6"/>
        <line x1="5" y1="-11" x2="-5" y2="11" opacity="0.6"/>
        <circle cx="0" cy="0" r="3.2" fill="#fff3c8" stroke="none"/>
      </g>
      <circle cx="22" cy="96" r="1.8" fill="#ffe7a6"/>
      <circle cx="48" cy="60" r="1.8" fill="#ffe7a6"/>
      <path d="M10,44 L35,4 L60,44 Z" fill="url(#rCone1)"/>
      <path d="M35,4 L44,44 L35,44 Z" fill="#fff" opacity="0.14"/>
    </svg>`;
  }

  return `
  <svg viewBox="0 0 70 215" width="66" height="202" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="rStick2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#9e743f"/><stop offset="50%" stop-color="#f5dc99"/><stop offset="100%" stop-color="#7c562c"/>
      </linearGradient>
      <linearGradient id="rBody2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#35195e"/><stop offset="50%" stop-color="#6b3b9c"/><stop offset="100%" stop-color="#2a124a"/>
      </linearGradient>
      <linearGradient id="rGold2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#a67c32"/><stop offset="50%" stop-color="#ffe8a6"/><stop offset="100%" stop-color="#9a6d28"/>
      </linearGradient>
      <clipPath id="bodyClip2"><rect x="13" y="42" width="44" height="62" rx="4"/></clipPath>
    </defs>
    <rect x="31" y="106" width="8" height="104" rx="3" fill="url(#rStick2)"/>
    <path d="M31 120l8 8M31 138l8 8M31 156l8 8M31 174l8 8" stroke="#532882" stroke-width="2.5" opacity="0.55"/>
    <path d="M43,108 Q52,120 48,130" fill="none" stroke="#d8c39b" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="48" cy="130" r="3" fill="#ffcf54"/>
    <rect x="13" y="42" width="44" height="62" rx="4" fill="url(#rBody2)"/>
    <!-- Diagonal gold stripes -->
    <g clip-path="url(#bodyClip2)" fill="url(#rGold2)" opacity="0.92">
      <polygon points="0,58 68,26 68,36 0,68"/>
      <polygon points="0,78 68,46 68,56 0,88"/>
      <polygon points="0,98 68,66 68,76 0,108"/>
      <polygon points="0,118 68,86 68,96 0,128"/>
    </g>
    <rect x="11" y="38" width="48" height="8" rx="3" fill="url(#rGold2)"/>
    <rect x="11" y="99" width="48" height="8" rx="3" fill="url(#rGold2)"/>
    <path d="M11,40 L35,4 L59,40 Z" fill="url(#rBody2)"/>
    <path d="M35,4 L43,40 L35,40 Z" fill="#fff" opacity="0.14"/>
  </svg>`;
}

export function bowSVG() {
  return `
  <svg viewBox="0 0 88 52" width="76" height="45" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bowG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f7dfa0"/><stop offset="50%" stop-color="#cfa04d"/><stop offset="100%" stop-color="#9e722d"/>
      </linearGradient>
    </defs>
    <!-- Ribbons -->
    <path d="M44,24 L26,48 L34,44 L38,50 L44,28 Z" fill="url(#bowG)"/>
    <path d="M44,24 L62,48 L54,44 L50,50 L44,28 Z" fill="url(#bowG)"/>
    <!-- Loops -->
    <path d="M42,22 C24,4 4,8 8,24 C10,33 28,32 42,22 Z" fill="url(#bowG)" stroke="#f9e6b2" stroke-width="0.8"/>
    <path d="M46,22 C64,4 84,8 80,24 C78,33 60,32 46,22 Z" fill="url(#bowG)" stroke="#f9e6b2" stroke-width="0.8"/>
    <!-- Knot -->
    <ellipse cx="44" cy="22" rx="7" ry="6" fill="#ffeab0" stroke="#9e722d" stroke-width="1"/>
  </svg>`;
}

export function confettiPopperSVG() {
  return `
  <svg viewBox="0 0 98 164" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="popBody" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#351b5c"/><stop offset="46%" stop-color="#6b3c9e"/><stop offset="100%" stop-color="#2a144a"/>
      </linearGradient>
      <linearGradient id="popGold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#9f742b"/><stop offset="45%" stop-color="#ffe7a4"/><stop offset="100%" stop-color="#8b6220"/>
      </linearGradient>
      <clipPath id="popClip">
        <rect x="20" y="20" width="58" height="122" rx="8"/>
      </clipPath>
    </defs>
    <!-- Pull string -->
    <path d="M49,142 C46,152 56,156 51,162" fill="none" stroke="#e4d6f5" stroke-width="2" stroke-linecap="round"/>
    <!-- Body -->
    <rect x="20" y="20" width="58" height="122" rx="8" fill="url(#popBody)"/>
    <!-- Diagonal stripes -->
    <g clip-path="url(#popClip)" fill="url(#popGold)" opacity="0.9">
      <polygon points="8,44 90,8 90,22 8,58"/>
      <polygon points="8,72 90,36 90,50 8,86"/>
      <polygon points="8,100 90,64 90,78 8,114"/>
      <polygon points="8,128 90,92 90,106 8,142"/>
      <polygon points="8,156 90,120 90,134 8,170"/>
    </g>
    <!-- Top rim opening -->
    <ellipse cx="49" cy="21" rx="30" ry="7" fill="url(#popGold)"/>
    <ellipse cx="49" cy="21" rx="24" ry="4.5" fill="#2b124d"/>
    <!-- Bottom cap -->
    <ellipse cx="49" cy="140" rx="29" ry="6" fill="url(#popGold)"/>
  </svg>`;
}

export function champagneFluteSVG(side) {
  const uid = side === 'left' ? 'L' : 'R';
  return `
  <svg viewBox="0 0 96 226" width="90" height="214" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="glass_${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="rgba(255,255,255,0.42)"/>
        <stop offset="22%" stop-color="rgba(255,255,255,0.12)"/>
        <stop offset="78%" stop-color="rgba(255,255,255,0.08)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0.48)"/>
      </linearGradient>
      <linearGradient id="champ_${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff4bf"/>
        <stop offset="40%" stop-color="#f7da7c"/>
        <stop offset="100%" stop-color="#d9a841"/>
      </linearGradient>
      <linearGradient id="stem_${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="rgba(255,255,255,0.5)"/>
        <stop offset="50%" stop-color="rgba(220,212,240,0.9)"/>
        <stop offset="100%" stop-color="rgba(160,152,190,0.5)"/>
      </linearGradient>
    </defs>

    <!-- Base -->
    <ellipse cx="48" cy="213" rx="28" ry="6.5" fill="rgba(225,220,245,0.45)" stroke="rgba(255,255,255,0.6)" stroke-width="1.2"/>
    <ellipse cx="48" cy="211" rx="18" ry="3.5" fill="rgba(255,255,255,0.32)"/>

    <!-- Stem -->
    <rect x="45.8" y="128" width="4.4" height="84" fill="url(#stem_${uid})"/>

    <!-- Flute glass bowl -->
    <path d="M22,12 L74,12 L68,94 C66,118 57,130 48,130 C39,130 30,118 28,94 Z" fill="url(#glass_${uid})" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>

    <!-- Champagne liquid -->
    <path d="M26,48 L70,48 L66.5,93 C64.8,116 56.5,127 48,127 C39.5,127 31.2,116 29.5,93 Z" fill="url(#champ_${uid})"/>
    <!-- Liquid surface foam -->
    <ellipse cx="48" cy="48" rx="22" ry="4" fill="#fff9d9"/>

    <!-- Rising bubbles -->
    <g fill="#fffdf0" opacity="0.88">
      <circle cx="42" cy="108" r="1.6"><animate attributeName="cy" values="112;50" dur="2.1s" repeatCount="indefinite"/></circle>
      <circle cx="51" cy="96" r="2"><animate attributeName="cy" values="116;50" dur="1.7s" repeatCount="indefinite"/></circle>
      <circle cx="56" cy="82" r="1.4"><animate attributeName="cy" values="110;50" dur="2.4s" repeatCount="indefinite"/></circle>
      <circle cx="38" cy="76" r="1.3"><animate attributeName="cy" values="102;50" dur="1.9s" repeatCount="indefinite"/></circle>
      <circle cx="47" cy="64" r="1.5"><animate attributeName="cy" values="98;50" dur="1.5s" repeatCount="indefinite"/></circle>
    </g>

    <!-- Rim -->
    <ellipse cx="48" cy="12" rx="26" ry="4" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="1.4"/>
    <!-- Vertical reflection gleam -->
    <path d="M30,18 L34,94 C35,108 39,117 42,121" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

export function manifestLanternSVG() {
  return `
  <svg viewBox="0 0 120 154" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="manBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f6c471"/>
        <stop offset="45%" stop-color="#fde39f"/>
        <stop offset="100%" stop-color="#ee9e50"/>
      </linearGradient>
      <radialGradient id="manGlow" cx="50%" cy="78%" r="60%">
        <stop offset="0%" stop-color="#fffef2"/>
        <stop offset="55%" stop-color="#ffe28c" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#ef9b43" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="10" y="6" width="100" height="142" rx="6" fill="url(#manBody)"/>
    <rect x="10" y="6" width="100" height="142" rx="6" fill="url(#manGlow)"/>
    <!-- Heart cutout -->
    <g transform="translate(60, 72) rotate(-3)">
      <path d="M0,26 C-24,8 -38,-7 -36,-22 C-34,-34 -18,-38 -7,-27 C-2,-22 -1,-18 0,-16 C1,-18 2,-22 7,-27 C18,-38 34,-34 36,-22 C38,-7 24,8 0,26 Z" fill="#bf6841" opacity="0.72"/>
      <circle cx="14" cy="-14" r="3.5" fill="#fde3a8" opacity="0.75"/>
    </g>
    <path d="M94,46 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 l6,-2 z" fill="#b7663e" opacity="0.5"/>
    <circle cx="28" cy="108" r="2.8" fill="#b7663e" opacity="0.4"/>
    <rect x="14" y="136" width="92" height="12" rx="4" fill="#fff9d8" opacity="0.62"/>
  </svg>`;
}

export function charmHeartSVG() {
  return `
  <svg viewBox="0 0 56 50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="charmG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff8d6"/>
        <stop offset="100%" stop-color="#f2cf7e"/>
      </linearGradient>
    </defs>
    <path d="M28,45 C10,32 2,21 4,11 C6,3 17,1 24,9 C26,11 27,13 28,14 C29,13 30,11 32,9 C39,1 50,3 52,11 C54,21 46,32 28,45 Z" fill="url(#charmG)"/>
  </svg>`;
}
