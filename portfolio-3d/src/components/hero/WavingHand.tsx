export function WavingHand() {
  return (
    <svg className="hero-wave" viewBox="0 0 154 200" aria-hidden="true">
      <defs>
        <linearGradient id="hero-glove" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".45" stopColor="#b9ccff" />
          <stop offset="1" stopColor="#4a6dff" />
        </linearGradient>
        <linearGradient id="hero-glove-cuff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b7bff" />
          <stop offset="1" stopColor="#1836e6" />
        </linearGradient>
      </defs>
      <g transform="rotate(-12 77 120)">
        <g fill="url(#hero-glove)" stroke="#3d5ff5" strokeWidth="3">
          <rect x="26" y="34" width="27" height="86" rx="13.5" transform="rotate(-9 40 110)" />
          <rect x="53" y="14" width="28" height="104" rx="14" transform="rotate(-2 67 110)" />
          <rect x="81" y="20" width="27" height="98" rx="13.5" transform="rotate(5 94 110)" />
          <rect x="107" y="44" width="24" height="76" rx="12" transform="rotate(13 118 110)" />
          <path d="M34 100C30 142 42 166 78 166C104 166 122 150 124 112C125 98 118 92 104 92L48 92C40 92 35 94 34 100Z" />
          <path d="M40 146C22 138 6 116 5 102C5 91 17 88 25 96C33 104 40 112 48 118" />
        </g>
        <g fill="none" stroke="#fff" strokeLinecap="round">
          <path strokeWidth="6" opacity=".85" d="M42 100C40 122 44 140 56 150M66 34V82M94 40V84" />
        </g>
        <rect x="40" y="158" width="78" height="32" rx="14" fill="url(#hero-glove-cuff)" />
        <path
          d="M54 167H100"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".45"
        />
      </g>
    </svg>
  )
}
