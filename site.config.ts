import type { SiteConfig } from "#shared/seo";

// Project #22 · Everyday, Student & Urdu · local: http://localhost:4203
// Set ready: true on a tool once it is built; only ready tools go in the menu and sitemap.
export const site: SiteConfig = {
  name: "Everyday Calculators",
  tagline: "Exact everyday answers in one screen, with the working shown",
  description:
    "Quick everyday calculators for age, working days, Hijri dates, units, sizes and percentages. Clear working shown and nothing leaves your device. Free.",
  url: "https://toolvanta-dailycalc.netlify.app",
  theme: { accent: "#FB7185" },
  layout: "stacked",
  navGroups: [
    {
      label: "Dates and age",
      description: "Ages, date gaps, working days, Hijri dates and countdowns.",
      slugs: ["", "exact-age-calculator", "days-between-dates", "hours-and-minutes-calculator", "hijri-gregorian-date-converter", "baby-age-calculator"],
    },
    {
      label: "Time and movement",
      description: "Stopwatch, pace and arrival times, and a plan for more daily steps.",
      slugs: ["online-stopwatch-with-laps", "speed-distance-time-calculator", "step-goal-planner"],
    },
    {
      label: "Money and maths",
      description: "Percentages, discounts, tips and splitting a bill.",
      slugs: ["percentage-calculator", "tip-calculator"],
    },
    {
      label: "Units and sizes",
      description: "Metric and imperial, maund and tola, and clothes, shoe and ring sizes.",
      slugs: ["unit-converter-metric-imperial", "local-units-converter", "clothing-size-converter", "shoe-size-converter", "ring-size-finder"],
    },
  ],
  tools: [
    {
      slug: "",
      name: "Event countdown",
      title: "Countdown to Any Date - Everyday Calculators",
      h1: "Countdown to Any Date",
      intro: "Pick a date and see the days, hours and minutes left, ticking live. Save several events and share a link or a picture card.",
      description:
        "Make a live countdown to any date and time in your time zone. Share it, save several events, add to calendar or download a card. Free and private.",
      keywords: ["countdown timer to date", "days until", "event countdown", "wedding countdown", "eid countdown"],
      related: ["days-between-dates", "hijri-gregorian-date-converter", "exact-age-calculator"],
      lastModified: "2026-12-10",
      ready: true,
    },
    {
      slug: "exact-age-calculator",
      name: "Exact age calculator",
      h1: "Exact Age Calculator – Years, Months & Days",
      description:
        "Calculate your exact age in years, months, days and Hijri years, check job or exam age eligibility, and track milestones. Runs in your browser.",
      keywords: ["age calculator", "exact age calculator", "age on date calculator", "age eligibility calculator", "hijri age calculator", "birthday countdown"],
      related: ["days-between-dates", "hijri-gregorian-date-converter", "hours-and-minutes-calculator"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "days-between-dates",
      name: "Days between dates",
      h1: "Days Between Dates & Working Days Calculator",
      description:
        "Count days, weeks and months between two dates, calculate working days excluding weekends and holidays, or add business days. Runs in your browser.",
      keywords: ["working days calculator", "date difference calculator", "business days calculator", "days between dates", "pakistan public holidays", "add working days"],
      related: ["hours-and-minutes-calculator", "exact-age-calculator", "hijri-gregorian-date-converter"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "hours-and-minutes-calculator",
      name: "Hours and minutes calculator",
      h1: "Hours & Minutes Calculator – Add or Subtract Time & Dates",
      description:
        "Add or subtract days, weeks, months, hours and minutes from any date, total timesheet durations, or find shift length. Runs in your browser.",
      keywords: ["add time calculator", "add days to date", "time duration calculator", "timesheet hours calculator", "hours between two times", "subtract time"],
      related: ["days-between-dates", "exact-age-calculator"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "local-units-converter",
      name: "Local units converter",
      description:
        "Convert maund, seer and chhatank to kilograms, tonnes, pounds and tola, using the 37.3242 kg standard maund or the 40 kg market maund.",
      keywords: ["maund to kg", "seer to kg", "maund to seer", "chhatank to gram", "tola to gram", "pakistani weight units"],
      related: ["unit-converter-metric-imperial", "percentage-calculator"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "clothing-size-converter",
      name: "Clothing size converter",
      description:
        "Convert men's, women's and kids' clothing letter sizes to US, UK and EU numbers, and shoe sizes between US, UK, EU and cm. Runs in your browser.",
      keywords: ["clothing size converter", "size chart us uk eu", "shoe size converter", "men's size chart", "women's size chart", "kids size chart"],
      related: ["shoe-size-converter", "ring-size-finder"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "shoe-size-converter",
      name: "Shoe size converter",
      description:
        "Convert men's, women's and kids' shoe sizes between US, UK, EU and foot length in cm, with a full size chart. Runs in your browser.",
      keywords: ["shoe size converter", "us to uk shoe size", "uk to eu shoe size", "shoe size chart", "foot length cm to shoe size", "kids shoe size chart"],
      related: ["clothing-size-converter", "ring-size-finder"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "ring-size-finder",
      name: "Ring size finder",
      description:
        "Convert ring sizes between US, UK, EU and Japan and inner diameter or circumference in mm. Runs in your browser; nothing is uploaded.",
      keywords: ["ring size converter", "ring size chart", "us to uk ring size", "ring size in mm", "ring circumference to size"],
      related: ["clothing-size-converter", "shoe-size-converter"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "tip-calculator",
      name: "Tip calculator",
      title: "Tip Calculator and Bill Splitter",
      h1: "Tip Calculator and Bill Splitter",
      intro: "Enter the bill, pick a tip and the number of people to see each share.",
      description:
        "Work out the tip, total and share per person for any bill. Tip before or after tax, round up, or split uneven orders. Free and runs in your browser.",
      keywords: ["tip calculator", "split bill calculator", "bill splitter", "tip per person", "restaurant tip calculator"],
      related: ["percentage-calculator", "hours-and-minutes-calculator"],
      lastModified: "2026-12-10",
      ready: true,
    },
    {
      slug: "speed-distance-time-calculator",
      name: "Speed, distance, time calculator",
      h1: "Speed, Distance & Time Calculator with Pace",
      intro: "Solve for speed, distance or time, convert running pace per km or mile, compute multi-leg trip averages, estimate arrival times with day rollover, and export split tables.",
      description:
        "Solve for speed, distance or time, convert running pace per km or mile, and get arrival times and split tables. Runs in your browser.",
      keywords: ["speed distance time calculator", "pace calculator", "min/km to km/h", "travel time calculator", "race split calculator", "riegel race predictor"],
      related: ["unit-converter-metric-imperial", "percentage-calculator"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "online-stopwatch-with-laps",
      name: "Online stopwatch with laps",
      title: "Online Stopwatch with Laps and Timer",
      h1: "Online Stopwatch with Laps",
      intro: "Press Start or the space bar. Record laps with L and download them as CSV.",
      description:
        "A full-screen online stopwatch with laps, a countdown timer and an interval timer. Keyboard shortcuts, CSV lap export and it keeps time in background tabs.",
      keywords: ["online stopwatch", "stopwatch with laps", "lap timer", "countdown timer", "interval timer"],
      related: ["hours-and-minutes-calculator", "speed-distance-time-calculator"],
      lastModified: "2026-12-10",
      ready: true,
    },
    { slug: "baby-age-calculator", name: "Baby age calculator", description: "Baby age calculator — Weeks and months. Free, private and works in your browser; nothing is uploaded." },
    { slug: "step-goal-planner", name: "Step goal planner", description: "Step goal planner — Weekly goal. Free, private and works in your browser; nothing is uploaded." },
    {
      slug: "percentage-calculator",
      name: "Percentage calculator",
      h1: "Percentage Calculator",
      description:
        "Percentage calculator for X% of Y, percent change, reverse percentages, discounts, margin vs markup and share of total. Runs in your browser.",
      keywords: ["percentage calculator", "percent change calculator", "reverse percentage calculator", "margin vs markup calculator", "successive discount calculator"],
      related: ["unit-converter-metric-imperial", "speed-distance-time-calculator"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "hijri-gregorian-date-converter",
      name: "Hijri-Gregorian date converter",
      h1: "Hijri Date Today & Hijri to Gregorian Converter",
      description:
        "Check today's Hijri date and convert between Islamic (Umm al-Qura) and Gregorian calendars, both ways, with a moon-sighting offset. Runs in your browser.",
      keywords: ["hijri date today", "islamic date today", "hijri to gregorian", "gregorian to hijri", "umm al-qura calendar", "hijri date today pakistan"],
      related: ["exact-age-calculator", "days-between-dates"],
      lastModified: "2026-12-02",
      ready: true,
    },
    {
      slug: "unit-converter-metric-imperial",
      name: "Unit converter (metric/imperial)",
      h1: "Unit Converter – Length, Weight, Temp & More",
      intro: "Convert across 18 categories including length, mass, temperature, volume, force, torque, density, flow rate, pressure and fuel economy with exact SI factors.",
      description:
        "Convert length, weight, temperature, area, volume, speed, pressure and energy between metric and imperial. Exact factors, runs in your browser.",
      keywords: ["unit converter", "metric to imperial converter", "cm to inches", "kg to lbs", "celsius to fahrenheit", "km/h to mph", "length converter", "weight converter"],
      related: ["local-units-converter", "speed-distance-time-calculator", "percentage-calculator"],
      lastModified: "2026-12-02",
      ready: true,
    },
  ],
};
