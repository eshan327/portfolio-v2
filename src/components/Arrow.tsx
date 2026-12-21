type Direction = 'up' | 'down' | 'external'

export default function Arrow({ direction = 'external' }: { direction?: Direction }) {
  return (
    <svg
      className="arrow"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      aria-hidden="true"
    >
      {direction === 'external' ? (
        <path d="M3 17 17 3M5 3h12v12" />
      ) : (
        <path
          transform={direction === 'up' ? 'rotate(180 10 10)' : undefined}
          d="M10 1v17M3 11l7 7 7-7"
        />
      )}
    </svg>
  )
}
