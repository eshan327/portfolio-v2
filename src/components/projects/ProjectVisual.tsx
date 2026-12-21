import type { PORTFOLIO_PROJECTS } from '@/data/projects'

type Visual = (typeof PORTFOLIO_PROJECTS)[number]['visual']

// Keep the outline and its fine vertical hatching on the same price levels.
function Depth({ levels }: { levels: number[] }) {
  const width = 380 / levels.length
  const outline = levels.map(y => `V${y}h${width}`).join('')
  const hatching = levels
    .map((y, i) => [0, 1, 2, 3].map(j => `M${(i + j / 4) * width} ${y}V387`).join(''))
    .join('')

  return (
    <>
      <path d={hatching} strokeWidth="1" opacity=".27" />
      <path d={`M0 387${outline}V387`} strokeWidth="1" opacity=".27" />
      <path d={`M0 ${levels[0]}${outline}`} strokeWidth="2.4" />
    </>
  )
}

function Market() {
  return (
    <>
      <g transform="translate(10 0)">
        <Depth
          levels={[
            50, 68, 91, 101, 132, 153, 162, 197, 210, 229, 243, 263, 285, 311, 320, 349, 357, 373,
            385,
          ]}
        />
      </g>
      <g transform="translate(790 0) scale(-1 1)">
        <Depth
          levels={[
            49, 63, 79, 110, 123, 147, 171, 182, 195, 225, 239, 261, 284, 295, 317, 336, 346, 371,
            385,
          ]}
        />
      </g>
    </>
  )
}

// A fixed Poisson disk sample, with a 48-unit minimum distance between points.
// prettier-ignore
const sample = [
  '652 17', '229 18', '577 19', '23 19', '708 19', '530 32', '163 33', '396 36',
  '78 37', '287 38', '346 41', '766 43', '454 49', '123 62', '652 66', '247 72',
  '503 73', '563 76', '47 83', '706 84', '163 91', '465 103', '344 105', '90 110',
  '232 128', '287 128', '409 130', '648 130', '529 138', '765 141', '599 142', '153 144',
  '702 145', '481 153', '38 154', '347 158', '107 166', '244 175', '435 175', '672 184',
  '297 184', '197 188', '602 190', '149 200', '765 203', '71 206', '474 209', '712 212',
  '400 220', '350 227', '642 228', '535 228', '182 238', '298 241', '119 253', '757 254',
  '251 263', '380 265', '674 267', '508 269', '448 273', '567 277', '38 279', '331 299',
  '280 306', '629 307', '180 309', '742 313', '228 317', '510 318', '120 320', '685 324',
  '391 328', '575 345', '41 346', '346 346', '777 347', '443 354', '623 357', '272 362',
  '143 363', '208 364', '675 372', '351 394', '517 398', '464 398', '47 399', '257 408',
  '596 409', '708 415', '401 415', '205 416', '103 420', '777 420', '153 421', '309 422', '659 424',
].map(position => `M${position}h.1`).join('')

function Poisson() {
  return (
    <>
      <path d={sample} strokeWidth="6.5" strokeLinecap="round" />
      <g transform="translate(400 220)">
        <circle r="48" fill="currentColor" fillOpacity=".06" strokeDasharray="4 4" />
        <circle r="6" fill="currentColor" />
        <path d="M0 0l-20 45" />
      </g>
    </>
  )
}

function Router() {
  return (
    <>
      {[51, 163, 277, 389].map((y, i) => (
        <g key={y}>
          {Array.from({ length: [7, 14, 10, 5][i] }, (_, j) => (
            <path
              key={j}
              d={`M50 220C${240 + j * 12} 220 ${286 + j * 12} ${y} 570 ${y}H738`}
              strokeWidth="1.1"
            />
          ))}
          <circle cx="738" cy={y} r="12" fill="var(--paper)" />
          <circle cx="738" cy={y} r="4" fill="currentColor" />
        </g>
      ))}
      <circle cx="50" cy="220" r="12" fill="currentColor" />
    </>
  )
}

function AudioWave() {
  return (
    <>
      {Array.from({ length: 21 }, (_, i) => (
        <path
          key={i}
          d={`M8 220 C120 220 130 ${90 + i * 9} 194 220
              S310 ${397 - i * 17} 356 220 S432 ${-130 + i * 30} 486 220
              S570 ${390 - i * 13} 628 220 S730 220 792 220`}
          strokeWidth="1.2"
          opacity=".8"
        />
      ))}
    </>
  )
}

function Palette() {
  return (
    <>
      <g stroke="var(--line)" strokeWidth="2">
        <path d="M196 20H556L604 68V420H196ZM556 20V68H604" />
        <path d="M244 132H550M244 152H510M244 172H456M244 300H554M244 320H524M244 340H382" />
      </g>
      <path d="M244 86H406" strokeWidth="5" />
      <path d="M170 204H630V268H170Z" fill="var(--paper)" />
      <path d="M244 229H512M244 245H408" />
      <path d="M550 239l47 22-22 6-9 20Z" fill="currentColor" stroke="var(--paper)" />
    </>
  )
}

function Flowtime() {
  return (
    <g transform="translate(400 220)">
      <circle r="190" stroke="var(--line)" />
      <circle r="190" strokeWidth="3" transform="rotate(-90)" strokeDasharray="805 1200" />
      {Array.from({ length: 60 }, (_, i) => (
        <path key={i} d={i % 5 ? 'M0 -169v10' : 'M0 -169v24'} transform={`rotate(${i * 6})`} />
      ))}
      <path d="M0 -135V0L-122 56" strokeWidth="2.5" />
      <circle r="7" fill="currentColor" />
    </g>
  )
}

function MapRoute() {
  return (
    <>
      <g stroke="var(--line)" strokeWidth="1.2">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${i * 63 - 94} 12l128 416`} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M10 ${i * 59 - 42}l780 -240`} />
        ))}
        <path
          d="M0 248C225 224 305 14 511 189S706 370 800 318"
          strokeWidth="15"
          stroke="var(--paper)"
        />
        <path d="M0 248C225 224 305 14 511 189S706 370 800 318" strokeWidth="5" />
      </g>
      <path d="M172 262L345 209L378 317L608 246L575 138" strokeWidth="3" />
      {[
        [172, 262],
        [378, 317],
        [575, 138],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="64" fill="currentColor" fillOpacity=".05" strokeDasharray="4 5" />
          <circle r="9" fill="currentColor" stroke="var(--paper)" strokeWidth="3" />
        </g>
      ))}
    </>
  )
}

const diagrams = {
  market: Market,
  poisson: Poisson,
  router: Router,
  audio: AudioWave,
  palette: Palette,
  flowtime: Flowtime,
  map: MapRoute,
}

export default function ProjectVisual({
  type,
  preview = false,
}: {
  type: Visual
  preview?: boolean
}) {
  const Diagram = diagrams[type]
  const id = `diagram-${type}`
  return (
    <svg
      viewBox="0 0 800 440"
      aria-hidden="true"
      color="var(--accent)"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      fill="none"
    >
      {preview ? (
        <use href={`#${id}`} />
      ) : (
        <g id={id}>
          <Diagram />
        </g>
      )}
    </svg>
  )
}
