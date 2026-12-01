/**
 * Original hand-drawn SVG caravel inspired by a classic ram-prowed sailing ship.
 * Pure original vector art (no official artwork, no skull emblem, no downloaded images).
 * ViewBox 0..260 x 0..220, facing right, nominal waterline around y=178.
 */
const GoingMerry = ({ className = "", idPrefix = "gm" }: { className?: string; idPrefix?: string }) => (
  <svg
    viewBox="0 0 260 220"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id={`${idPrefix}-wood`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b97843" />
        <stop offset="45%" stopColor="#8c5327" />
        <stop offset="100%" stopColor="#563015" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-wood-deep`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6c3f1d" />
        <stop offset="100%" stopColor="#351b09" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-deck`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#7a4722" />
        <stop offset="50%" stopColor="#a96c3a" />
        <stop offset="100%" stopColor="#7a4722" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-sail`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffaf0" />
        <stop offset="55%" stopColor="#f3e6cb" />
        <stop offset="100%" stopColor="#d7c29a" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-sail-shade`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#d6c096" />
        <stop offset="60%" stopColor="#efe2c4" />
        <stop offset="100%" stopColor="#cbb284" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-wool`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fffdf7" />
        <stop offset="65%" stopColor="#efe6d3" />
        <stop offset="100%" stopColor="#cfc0a4" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-horn`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f2cb72" />
        <stop offset="55%" stopColor="#ce9c42" />
        <stop offset="100%" stopColor="#8f621c" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-brass`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f4d678" />
        <stop offset="100%" stopColor="#b08127" />
      </linearGradient>
      <radialGradient id={`${idPrefix}-lantern`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffe89c" stopOpacity="0.95" />
        <stop offset="45%" stopColor="#f6b543" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#f6b543" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Standing rigging: shrouds, forestay, backstay */}
    <g stroke="#d8c39b" strokeOpacity="0.6" strokeWidth="1" fill="none">
      {/* Mainmast forestay to bowsprit */}
      <line x1="142" y1="22" x2="242" y2="132" />
      <line x1="142" y1="54" x2="228" y2="137" />
      {/* Mainmast backstay to stern */}
      <line x1="140" y1="22" x2="62" y2="95" />
      <line x1="62" y1="95" x2="36" y2="146" />
      {/* Shrouds & ratlines */}
      <line x1="138" y1="52" x2="108" y2="152" />
      <line x1="140" y1="52" x2="122" y2="152" />
      <line x1="142" y1="52" x2="152" y2="152" />
      <path d="M126 92 H147 M121 108 H149 M116 124 H151 M112 140 H152" strokeWidth="0.7" />
    </g>

    {/* Aft mizzen mast & lateen sail */}
    <g>
      <line x1="62" y1="94" x2="62" y2="150" stroke="#683d1b" strokeWidth="3.2" strokeLinecap="round" />
      {/* Lateen yard spar */}
      <line x1="32" y1="126" x2="88" y2="80" stroke="#7d4a22" strokeWidth="2.4" strokeLinecap="round" />
      {/* Triangular lateen sail */}
      <path
        d="M35 124 Q60 100 86 82 Q78 112 72 135 Q54 131 35 124 Z"
        fill={`url(#${idPrefix}-sail-shade)`}
        stroke="#4f3319"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M48 116 Q64 109 79 102" fill="none" stroke="#bda67c" strokeWidth="0.8" />
    </g>

    {/* Three lush tangerine trees peeking above the stern quarterdeck */}
    <g>
      {/* Left tree */}
      <line x1="40" y1="144" x2="40" y2="134" stroke="#5b3416" strokeWidth="2" />
      <circle cx="40" cy="130" r="8" fill="#2d6e3e" />
      <circle cx="36" cy="128" r="5" fill="#3a884d" />
      <circle cx="44" cy="131" r="4.5" fill="#245931" />
      <circle cx="38" cy="127" r="1.4" fill="#ff8c26" />
      <circle cx="43" cy="131" r="1.3" fill="#ff8c26" />
      {/* Middle tree */}
      <line x1="51" y1="144" x2="51" y2="131" stroke="#5b3416" strokeWidth="2.2" />
      <circle cx="51" cy="126" r="9" fill="#337c46" />
      <circle cx="47" cy="124" r="5.5" fill="#429857" />
      <circle cx="56" cy="127" r="5" fill="#276136" />
      <circle cx="49" cy="122" r="1.5" fill="#ff8c26" />
      <circle cx="54" cy="126" r="1.4" fill="#ff8c26" />
      <circle cx="50" cy="129" r="1.3" fill="#ff9e3d" />
      {/* Right tree */}
      <line x1="62" y1="144" x2="62" y2="134" stroke="#5b3416" strokeWidth="2" />
      <circle cx="62" cy="130" r="7.5" fill="#2b6b3c" />
      <circle cx="65" cy="128" r="4.5" fill="#3c8b4f" />
      <circle cx="60" cy="128" r="1.3" fill="#ff8c26" />
      <circle cx="64" cy="132" r="1.3" fill="#ff8c26" />
    </g>

    {/* Mainmast */}
    <line x1="140" y1="18" x2="140" y2="160" stroke="#6c3f1d" strokeWidth="4.6" strokeLinecap="round" />
    <line x1="140" y1="18" x2="140" y2="160" stroke="#9e6434" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />

    {/* Masthead finial & fluttering crimson swallowtail pennant */}
    <circle cx="140" cy="16" r="2.6" fill={`url(#${idPrefix}-brass)`} />
    <path
      className="merry-flag"
      d="M142 17 L170 21 L163 26 L170 31 L142 33 Z"
      fill="#c9382d"
      stroke="#5b1812"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />

    {/* Crow's nest lookout */}
    <g>
      <path d="M132 52 H148 L146 61 H134 Z" fill={`url(#${idPrefix}-wood)`} stroke="#3e210d" strokeWidth="1.1" strokeLinejoin="round" />
      <line x1="131" y1="52" x2="149" y2="52" stroke={`url(#${idPrefix}-brass)`} strokeWidth="2" strokeLinecap="round" />
    </g>

    {/* Upper topsail & yard */}
    <line x1="112" y1="44" x2="168" y2="44" stroke="#70401d" strokeWidth="2.8" strokeLinecap="round" />
    <path
      d="M114 45 Q140 40 166 45 Q172 62 164 76 Q140 71 116 76 Q110 62 114 45 Z"
      fill={`url(#${idPrefix}-sail)`}
      stroke="#52341a"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path d="M118 60 Q140 56 162 60" fill="none" stroke="#cbb58d" strokeWidth="0.9" />

    {/* Main yardarm & billowing square mainsail */}
    <line x1="88" y1="81" x2="194" y2="81" stroke="#6c3e1b" strokeWidth="3.4" strokeLinecap="round" />
    <path
      d="M90 83 Q141 76 192 83 Q202 114 188 144 Q141 135 94 144 Q82 114 90 83 Z"
      fill={`url(#${idPrefix}-sail)`}
      stroke="#4b2f16"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Subtle sail seams & wind belly shadow */}
    <path d="M93 102 Q141 96 189 102 M93 123 Q141 117 189 123" fill="none" stroke="#c8b187" strokeWidth="0.95" />
    <path d="M96 86 Q90 113 98 140" fill="none" stroke="#cbb286" strokeWidth="3" strokeOpacity="0.35" strokeLinecap="round" />

    {/* Original golden straw-hat emblem on the mainsail (no skull/Jolly Roger) */}
    <g>
      <ellipse cx="141" cy="118" rx="22" ry="5.2" fill="#e9b949" stroke="#7b5816" strokeWidth="1.2" />
      <path d="M126 117 Q127 101 141 101 Q155 101 156 117 Z" fill="#e9b949" stroke="#7b5816" strokeWidth="1.2" />
      <path d="M126.5 113 Q141 110 155.5 113 L156 116.5 Q141 114 126 116.5 Z" fill="#c8372d" />
    </g>

    {/* Bowsprit spar & jib stay */}
    <line x1="196" y1="152" x2="246" y2="128" stroke="#7a4822" strokeWidth="4" strokeLinecap="round" />
    <line x1="196" y1="152" x2="246" y2="128" stroke="#b97b45" strokeWidth="1.3" strokeLinecap="round" />

    {/* Raised stern quarterdeck cabin & railing */}
    <g>
      <path d="M30 144 H88 L94 156 H28 Z" fill={`url(#${idPrefix}-deck)`} stroke="#3e210d" strokeWidth="1.3" strokeLinejoin="round" />
      {/* Balustrade rail */}
      <line x1="29" y1="138" x2="88" y2="138" stroke="#c68f54" strokeWidth="2" strokeLinecap="round" />
      <path d="M34 138 V144 M44 138 V144 M54 138 V144 M64 138 V144 M74 138 V144 M84 138 V144" stroke="#7a4822" strokeWidth="1.5" />
      {/* Aft cabin glowing window */}
      <rect x="38" y="148" width="12" height="7" rx="3" fill="#ffcf70" stroke="#4f2c11" strokeWidth="1.1" />
      <line x1="44" y1="148" x2="44" y2="155" stroke="#4f2c11" strokeWidth="0.9" />
      {/* Hanging stern brass lantern with warm halo */}
      <circle cx="24" cy="151" r="10" fill={`url(#${idPrefix}-lantern)`} />
      <path d="M29 144 L24 146" stroke="#b08127" strokeWidth="1.2" />
      <rect x="21.5" y="146" width="5" height="7" rx="1.5" fill="#ffd97d" stroke="#754c14" strokeWidth="1" />
    </g>

    {/* Main deck rail & forecastle */}
    <path d="M90 151 H206 L214 144 H222 L212 158 H88 Z" fill={`url(#${idPrefix}-deck)`} stroke="#3e210d" strokeWidth="1.3" strokeLinejoin="round" />

    {/* Sculpted wooden caravel hull */}
    <g>
      {/* Rudder edge at stern */}
      <path d="M30 174 L24 190 L38 190 L42 178 Z" fill="#4f2a12" stroke="#2c1507" strokeWidth="1.1" />
      {/* Main hull body */}
      <path
        d="M28 154 H94 L98 158 H206 L220 148 Q226 164 214 182 Q188 194 128 194 Q68 194 38 182 Q28 170 28 154 Z"
        fill={`url(#${idPrefix}-wood)`}
        stroke="#2f1708"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Lower hull waterline shading */}
      <path
        d="M36 177 Q128 186 216 177 Q214 184 208 186 Q128 196 42 184 Z"
        fill={`url(#${idPrefix}-wood-deep)`}
        opacity="0.9"
      />
      {/* Plank strakes */}
      <path d="M33 163 Q128 168 219 161 M35 171 Q128 176 216 169" fill="none" stroke="#4d2911" strokeWidth="1.1" opacity="0.7" />
      {/* Crimson & brass gunwale trim */}
      <path d="M30 156 H94 L98 160 H207 L218 151" fill="none" stroke="#b93b2f" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M30 158.5 H94 L98 162.5 H208 L218 154" fill="none" stroke={`url(#${idPrefix}-brass)`} strokeWidth="1.2" strokeLinecap="round" />

      {/* Brass-rimmed portholes */}
      <g>
        <circle cx="110" cy="171" r="4.2" fill="#2c241d" stroke={`url(#${idPrefix}-brass)`} strokeWidth="1.5" />
        <circle cx="110" cy="171" r="2.2" fill="#ffcf72" opacity="0.85" />
        <circle cx="142" cy="172" r="4.2" fill="#2c241d" stroke={`url(#${idPrefix}-brass)`} strokeWidth="1.5" />
        <circle cx="142" cy="172" r="2.2" fill="#ffcf72" opacity="0.85" />
        <circle cx="174" cy="171" r="4.2" fill="#2c241d" stroke={`url(#${idPrefix}-brass)`} strokeWidth="1.5" />
        <circle cx="174" cy="171" r="2.2" fill="#ffcf72" opacity="0.85" />
      </g>

      {/* Bow anchor */}
      <g stroke="#b8c0c8" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1="201" y1="160" x2="201" y2="173" />
        <line x1="197" y1="163" x2="205" y2="163" />
        <path d="M196 170 Q201 176 206 170" />
      </g>
    </g>

    {/* Iconic sculpted sheep/ram figurehead at the prow */}
    <g>
      {/* Fleece neck ruff */}
      <path
        d="M210 152 Q204 146 210 140 Q214 134 222 136 Q228 134 231 140 Q236 146 230 154 Q222 162 212 158 Z"
        fill={`url(#${idPrefix}-wool)`}
        stroke="#4f3d28"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Sculpted ram face facing right */}
      <path
        d="M222 138 Q232 134 242 139 Q250 144 248 151 Q244 156 234 154 Q226 151 222 144 Z"
        fill="#fffaf0"
        stroke="#4f3d28"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Gentle snout & smile line */}
      <circle cx="245" cy="146.5" r="1.2" fill="#7a5b3e" />
      <path d="M238 151 Q243 153 247 150" fill="none" stroke="#7a5b3e" strokeWidth="1" strokeLinecap="round" />
      {/* Expressive eye */}
      <circle cx="236" cy="143" r="1.8" fill="#231911" />
      <circle cx="236.6" cy="142.3" r="0.6" fill="#ffffff" />
      {/* Coiled golden ram horn */}
      <path
        d="M228 139 C224 131, 213 132, 214 141 C215 148, 223 149, 224 143 C224 140, 220 139, 219 142"
        fill="none"
        stroke={`url(#${idPrefix}-horn)`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M228 139 C224 131, 213 132, 214 141 C215 148, 223 149, 224 143 C224 140, 220 139, 219 142"
        fill="none"
        stroke="#573912"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

export default GoingMerry;
