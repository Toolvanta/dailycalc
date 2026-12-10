/** Rounded line icons, 2 px stroke with round caps, one per tool (drawn in-house). */
const PATHS: Record<string, string> = {
  "": "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
  "exact-age-calculator": "M7 11h10v9H7zM7 15h10M12 11V8M12 4.5c1 1 1 2 0 3-1-1-1-2 0-3Z",
  "days-between-dates": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 16h2",
  "hours-and-minutes-calculator": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5h4M16 3l2 2",
  "local-units-converter": "M5 20h14l-2-11H7ZM9 9a3 3 0 0 1 6 0M12 13v3",
  "clothing-size-converter": "M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3c-1 2-2 3-4 3S9 6 8 4Z",
  "shoe-size-converter": "M3 16h18v3H3zM3 16V8h4l2 3 5 1c4 1 7 2 7 4",
  "ring-size-finder": "M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM9 6l3-3 3 3-3 3Z",
  "tip-calculator": "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2ZM9 8h6M9 12h6M9 16h3",
  "speed-distance-time-calculator": "M4 17a8 8 0 1 1 16 0M12 17l4-6M4 17h2M18 17h2",
  "online-stopwatch-with-laps": "M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM10 2h4M12 10v4M19 6l1-1",
  "baby-age-calculator": "M12 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM9.5 10h.01M14.5 10h.01M10 13.5c1 1 3 1 4 0M12 4c-1-1-1-2 0-2",
  "step-goal-planner": "M7 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5ZM5 15h4v3H5zM17 8c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5ZM15 20h4",
  "percentage-calculator": "M5 19 19 5M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
  "hijri-gregorian-date-converter": "M15 4a8 8 0 1 0 5 13 7 7 0 0 1-5-13ZM17 7l.5 1.5L19 9l-1.5.5L17 11l-.5-1.5L15 9l1.5-.5Z",
  "unit-converter-metric-imperial": "M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4",
};

export function ToolIcon({ slug, size = 28 }: { slug: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[slug] ?? PATHS[""]} />
    </svg>
  );
}
