/** Logo mark: a coral calculator key with a cream half-sun and five rays. */
export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="dc-mark">
      <rect x="4" y="6" width="56" height="54" rx="14" fill="#E25A6E" />
      <rect x="4" y="4" width="56" height="50" rx="14" fill="#FB7185" />
      <path d="M20 38a12 12 0 0 1 24 0Z" fill="#FFF8EE" />
      <g stroke="#FFF8EE" strokeWidth="3.5" strokeLinecap="round">
        <path d="M14 38h-3M53 38h-3M18 26l-2.5-2.5M46 26l2.5-2.5M32 21v-4" />
      </g>
    </svg>
  );
}
