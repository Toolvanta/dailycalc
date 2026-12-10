/**
 * Signature detail of the "Morning Counter" identity: a 6 px coral band on top of a
 * result card with a half-sun at the inline start. On timers the five rays light up
 * one by one as a progress hint (lit = 0 to 5); elsewhere all rays show.
 */
export function SunBand({ lit = 5 }: { lit?: number }) {
  const rays = [
    [4, 15, 1, 15],
    [6.2, 9.8, 3.4, 7.8],
    [12, 7.5, 12, 4.5],
    [17.8, 9.8, 20.6, 7.8],
    [20, 15, 23, 15],
  ];
  return (
    <span className="dc-band" aria-hidden="true">
      <svg className="dc-sun" viewBox="0 0 24 16" width="30" height="20">
        <path d="M6 15a6 6 0 0 1 12 0Z" />
        {rays.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={i < lit ? "is-lit" : undefined} />
        ))}
      </svg>
    </span>
  );
}
