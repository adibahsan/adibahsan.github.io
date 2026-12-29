/** One lens opening, on the 1120 x 1715 artwork. The other is its mirror. */
const LENS =
  'M406 976C462 976 501 1006 501 1056C501 1110 462 1147 406 1147C350 1147 312 1110 312 1056C312 1006 350 976 406 976Z'
const MIRRORED = 'matrix(-1 0 0 1 1089 0)'
/** The artwork's own size, as the 0..1 units `objectBoundingBox` wants. */
const TO_UNITS = 'scale(.000892857 .00058309)'

/** The frame. The stylesheet clips the picture behind it with `#hero-lenses`. */
export function GlassesFrame() {
  return (
    <svg className="hero-frame" viewBox="0 -24 1120 1715" aria-hidden="true">
      <defs>
        <linearGradient id="hero-acetate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d3e40" />
          <stop offset=".22" stopColor="#232425" />
          <stop offset=".8" stopColor="#1b1c1d" />
          <stop offset="1" stopColor="#303133" />
        </linearGradient>
        <linearGradient id="hero-glare" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <path
          id="hero-lens"
          transform="translate(406 1061) scale(1.1) translate(-406 -1061)"
          d={LENS}
        />
        <clipPath id="hero-lenses" clipPathUnits="objectBoundingBox">
          <path
            transform={`${TO_UNITS} translate(406 1085) scale(1.1) translate(-406 -1061)`}
            d={LENS}
          />
          <path
            transform={`${TO_UNITS} translate(683 1085) scale(-1.1 1.1) translate(-406 -1061)`}
            d={LENS}
          />
        </clipPath>
        <mask id="hero-lens-holes">
          <rect width="1120" height="1715" fill="#fff" />
          <use href="#hero-lens" />
          <use href="#hero-lens" transform={MIRRORED} />
        </mask>
      </defs>
      <g mask="url(#hero-lens-holes)">
        <g fill="url(#hero-acetate)">
          <path d="M406 948C476 948 529 986 529 1052C529 1126 480 1173 406 1173C332 1173 284 1126 284 1056C284 986 336 948 406 948Z" />
          <path d="M683 948C613 948 560 986 560 1052C560 1126 609 1173 683 1173C757 1173 805 1126 805 1056C805 986 753 948 683 948Z" />
          <path d="M514 1012C530 996 559 996 575 1012L566 1050C556 1036 533 1036 523 1050Z" />
          <path d="M306 988L238 992C233 1004 233 1018 238 1030L292 1036ZM783 988L851 992C856 1004 856 1018 851 1030L797 1036Z" />
        </g>
        <g fill="none" stroke="#fff" strokeLinecap="round">
          <path
            strokeOpacity=".36"
            strokeWidth="2.6"
            d="M302 1000C322 968 360 955 406 955C450 955 486 970 506 998M583 998C603 970 639 955 683 955C729 955 767 968 787 1000"
          />
          <path
            strokeOpacity=".18"
            strokeWidth="2.2"
            d="M340 1156C378 1171 434 1171 470 1156M619 1156C655 1171 711 1171 749 1156"
          />
        </g>
      </g>
      <g fill="none" stroke="#a9acb0" strokeWidth="2.6">
        <use href="#hero-lens" />
        <use href="#hero-lens" transform={MIRRORED} />
      </g>
      <g fill="url(#hero-glare)">
        <use href="#hero-lens" />
        <use href="#hero-lens" transform="translate(276 0)" />
      </g>
      <path
        fill="#d9dbde"
        d="M262 1010l6-5 6 5-6 5zM276 1010l6-5 6 5-6 5zM801 1010l6-5 6 5-6 5zM815 1010l6-5 6 5-6 5z"
      />
    </svg>
  )
}
