# Everyday Calculators (toolvanta-dailycalc.netlify.app)

Everyday Calculators is a set of small, fast calculators for the questions people ask every day: how old am I exactly, how many working days until the deadline, how many kilograms is 3 maund, what is 18% off 4,500. It is for anyone with a phone and a quick question, with extra care for Pakistani users (Hijri dates, maund and tola, Pakistan public holidays). This README is the build prompt: an AI agent handed only this file must be able to finish the site to a high standard.

## 1. Project at a glance

| Item | Value |
|---|---|
| Folder | `.` (repo root) |
| Live URL | https://toolvanta-dailycalc.netlify.app |
| Category | F. Everyday, Student & Urdu |
| Sister projects | Student Tools (toolvanta-studentkit.netlify.app), Urdu Tools (urdukit.netlify.app), Travel and Umrah (toolvanta-tripkit.netlify.app) |
| Local dev port | 4203 (`npm run dev`, http://localhost:4203) |
| Tools ready | 11 of 16 finished, 5 coming soon |
| Audience 1: everyday adults | Someone checking their exact age for a CNIC renewal or a job advert, counting days to a wedding, or working out a discount at a shop counter. Uses a phone, one hand, often on mobile data. |
| Audience 2: office and admin workers | HR assistants and freelancers counting working days between two dates with Pakistan, UK or Gulf weekends and holidays, totalling timesheet hours, or checking an age limit for a government post (CSS, PMS). |
| Audience 3: traders and families in Pakistan | Grain and produce sellers converting maund and seer to kilograms, jewellery buyers converting tola to grams, families checking today's Hijri date for Ramadan or Eid. |
| Audience 4: shoppers and travellers | People buying shoes, clothes or rings from US, UK or EU sites who need the size in their own system, and drivers or runners working out speed, pace and arrival time. |
| One-line promise | Exact everyday answers in one screen, with the working shown, on any phone, and nothing leaves your device. |

## 2. Prompt for the AI agent

You are building Everyday Calculators, a static Next.js site at toolvanta-dailycalc.netlify.app with 16 small calculators for daily questions: dates and ages, time sums, units and sizes, percentages, speed and pace, and a few planners. Eleven tools already work. Your job is to finish the remaining five, raise the eleven finished ones to best in class, and wrap the whole site in its own identity, eleven languages and complete SEO.

Your users are ordinary people with a single question and little patience. A mother in Multan checking her baby's age in weeks. An HR clerk in Lahore counting working days with Pakistan holidays. A shopper in Karachi converting a UK shoe size. They arrive from a search result on a mid-range Android phone, often in Urdu or Roman Urdu, and leave the moment the answer is unclear. Every tool must give a correct answer on first load with a sensible example already filled in, then show the working in plain words.

The standard to beat is the big ad-funded calculator portals and the answer boxes in search results. Those are slow, cluttered with ads, show a bare number without explaining it, and ignore Pakistani units, Hijri dates and local weekends. Beat them on speed, clarity, local accuracy and privacy.

Hard constraints:

- Browser only. No server, no uploads, no database, no paid API. All maths runs on the device.
- Next.js App Router with `output: "export"`, deployed to Netlify. Page shells, intros, steps and FAQs render at build time; tools are client islands.
- English at the root plus 10 locales (es, pt, fr, de, ru, ar, ur, hi, id, zh) as described in section 6, with RTL for Arabic and Urdu.
- The visual identity in section 5: Baloo 2 headings, Open Sans body, coral #FB7185 with cream, the `stacked` layout. Replace the current Inter and Poppins fonts.
- Technical SEO from section 7 and on-page SEO from section 8, including JSON-LD, hreflang and per-tool OG images.
- The quality bar in section 9: no dashes, no stock phrases, no invented numbers, pure tested functions in `lib/`.

Order of work:

1. Apply the identity: `theme.css` tokens, fonts, set `site.theme.accent` to `#FB7185`, move tool CSS out of `layout.tsx` into each tool.
2. Fix A6 dashes in the current `h1` values in `site.config.ts` and migrate localStorage keys to the `dailycalc:` prefix.
3. Build the coming-soon tools in the build order in section 3.
4. Apply the upgrades to the finished tools.
5. Add the locale routing and translate, in the rollout order of section 6.
6. Add the SEO layer, blog posts and legal pages, then run Lighthouse and the bundle check.

When a fact (a holiday date, a size chart row, a conversion constant) cannot be checked against a published source, leave it out and say so in the code comment rather than guessing.

## 3. Tools and features

| Tool | Route | Status | Priority |
|---|---|---|---|
| Event countdown | `/` (home) | Coming soon | P1 |
| Exact age calculator | `/exact-age-calculator/` | Finished | P1 upgrades |
| Days between dates | `/days-between-dates/` | Finished | P1 upgrades |
| Hours and minutes calculator | `/hours-and-minutes-calculator/` | Finished | P2 upgrades |
| Local units converter | `/local-units-converter/` | Finished | P2 upgrades |
| Clothing size converter | `/clothing-size-converter/` | Finished | P2 upgrades |
| Shoe size converter | `/shoe-size-converter/` | Finished | P2 upgrades |
| Ring size finder | `/ring-size-finder/` | Finished | P3 upgrades |
| Tip calculator | `/tip-calculator/` | Coming soon | P1 |
| Speed, distance, time calculator | `/speed-distance-time-calculator/` | Finished | P3 upgrades |
| Online stopwatch with laps | `/online-stopwatch-with-laps/` | Coming soon | P1 |
| Baby age calculator | `/baby-age-calculator/` | Coming soon | P2 |
| Step goal planner | `/step-goal-planner/` | Coming soon | P3 |
| Percentage calculator | `/percentage-calculator/` | Finished | P1 upgrades |
| Hijri-Gregorian date converter | `/hijri-gregorian-date-converter/` | Finished | P1 upgrades |
| Unit converter (metric/imperial) | `/unit-converter-metric-imperial/` | Finished | P2 upgrades |

Note: the event countdown is configured on the home route `/`. Until it is finished, the home page shows the tool groups and the finished tools only, and stays indexable as a hub page.

### Event countdown (`/`, coming soon)

**Default flow.** The page opens with a live countdown to the next 1 January in the visitor's time zone, already ticking, and a "Change event" button. One tap on a preset (for example "Eid ul Fitr (estimated)", "My birthday", "Exam day") replaces it.

**Inputs and controls.**
- Event name: text, up to 60 characters, default "New Year".
- Date: date picker, default next 1 January. Time: HH:MM, default 00:00, with an "All day" toggle.
- Time zone: browser time-zone list (reuse `lib/datetools/zones.ts`), default the visitor's zone.
- Count style: days only; days and hours; full (days, hours, minutes, seconds). Default full.
- Working days only: toggle, reusing the weekend and holiday settings from Days between dates.
- Repeat yearly: toggle for birthdays and anniversaries.
- Multiple countdowns: up to 12 saved events, sortable by date.

**Outputs.**
- Large ticking display with `aria-live="off"` on the ticking digits and a polite announcement once per minute.
- Plain sentence: "Your sister's wedding is in 47 days, on Saturday 24 January 2027."
- Progress bar from the day the countdown was created to the event.
- Copy text, share link (event name, date, time and zone in the URL, no personal data beyond what the user typed), PNG card (1080 x 1080 and 1080 x 1920 story size), and "Add to calendar" as a downloaded `.ics` file built in the browser.
- Print view with one countdown per page.

**Advanced options.** Count up mode for "days since" (quit smoking, days since joining). Hijri date input: pick a Hijri date and the tool converts it with the Umm al-Qura module and the moon-sighting offset already used by the Hijri converter.

**Validation and edge cases.**
- Event in the past: switch to "days since" automatically and say so.
- Event today: show "Today" and the hours left.
- Daylight saving changes between now and the event: calculate in UTC and display in the chosen zone; test London and New York across March and October.
- Islamic events have no fixed Gregorian date: label every Islamic preset "estimated, depends on moon sighting" and never present it as certain.
- Tab in background: correct the display on `visibilitychange` rather than trusting `setInterval`.

**Presets and examples.** New Year; Ramadan start, Eid ul Fitr and Eid ul Adha (estimated from Umm al-Qura with the Pakistan offset); 14 August Independence Day; 23 March Pakistan Day; a board exam date the user types; a wedding; a birthday.

**Formula or method.** Difference between two instants in milliseconds, split into calendar units with the same date maths as `lib/datetools/dates.ts`. Islamic dates come from the existing Hijri module. Public holiday dates for Pakistan must be verified against the federal government's published holiday notification before each year's launch.

**Privacy note.** Saved countdowns live in `localStorage` under `dailycalc:countdown:events`. Nothing is sent anywhere. A "Clear saved countdowns" button removes them.

### Exact age calculator (`/exact-age-calculator/`, finished)

Existing features:
- Date of birth and "Age on" date pickers; "Age on" defaults to today, with "Today" and "Jan 1 Next Year" buttons.
- Feb 29 birthday rule for non-leap years: count on 28 February or 1 March.
- Validation messages for invalid dates and a birth date after the reference date; a notice for dates before 15 October 1582 (proleptic Gregorian calendar).
- Age and eligibility tab: exact age in years, months and days; next birthday with weekday, days remaining ("Today!" on the day) and the age being turned; total days, weeks and months lived; weekday of birth.
- Hijri age in years, months and days and the Hijri birth date, loaded lazily from the Hijri module.
- Total hours, minutes and seconds, ticking live when "Age on" is today.
- Job or exam eligibility check: minimum age (0 to 120), maximum age in years plus months (0 to 11) and days (0 to 30); presets "CSS / PMS (21-30)" and "18-25 yrs"; result Eligible, Under minimum age or Over maximum age, with the margin in days.
- Milestones and planets tab: next round-day milestone (1,000 up to 40,000 days), next 1, 2 or 3 billion seconds, estimated heartbeats (about 72 bpm) and breaths (about 16 per minute), age on Mercury, Venus, Earth, Mars, Jupiter and Saturn from their orbital periods.
- Compare two people tab: age difference, total days apart, who is older, and the date when the older person is twice the younger's age in days.
- Share card tab: optional name, an 800 x 420 milestone card, downloaded as PNG (canvas) or SVG.
- Copy summary, share link with all inputs in the URL; date of birth and the Feb 29 rule saved in localStorage.

Upgrades:
1. Age relaxation in the eligibility check: an extra "relaxation" field in years (for example for government employees or reserved quotas) that extends the maximum, with a note that relaxation rules come from each advert and must be read there.
2. "Age as on closing date" wording and preset, because Pakistani job adverts state the cut-off date; a field labelled exactly that, with the advert date as the default reference.
3. Mark the CSS / PMS preset ages as "check the current advert": the ranges must be verified against the latest FPSC or provincial PSC notice before launch and stored in a dated data file.
4. Print view for the eligibility result, so it can be attached to a form file.
5. Rename the share card heading so it renders in Baloo 2 and add the 1080 x 1080 social size.
6. Move the saved keys `dt-age-dob` and `dt-age-feb29` to `dailycalc:age:dob` and `dailycalc:age:feb29` with a one-time migration, and add "Clear saved date of birth".
7. Remove the dash from the current `h1` value in `site.config.ts` (rule A6).

### Days between dates (`/days-between-dates/`, finished)

Existing features:
- Start and end dates (end defaults to start plus 30 days), "Include end date" toggle; if start is after end, the dates are swapped and a notice says so.
- Weekend rules: a checkbox per weekday plus presets Sat + Sun, Fri + Sat (Gulf), Fri only, Sun only and None; any working weekday can be marked a half day (0.5).
- Public holiday list: editable textarea (YYYY-MM-DD) with presets for Pakistan, UK bank holidays (England and Wales) and US federal holidays for the start year and the next; Pakistan Islamic holidays estimated with Umm al-Qura and flagged as approximate; invalid entries listed and ignored; "Clear holidays".
- Result: working days (half days as 0.5), calendar difference in years, months and days, total days, weeks plus days, weekend days, holidays on workdays, total hours, minutes and seconds.
- Business hours between a start and end time using a configurable workday (default 09:00 to 17:00), in h/min, decimal hours and minutes.
- Colour-coded calendar preview for ranges up to 180 days, with tooltips.
- Plain-language summary sentence and "Copy summary".
- Add or subtract working days tab: direction, 0 to 50,000 working days, target date with weekday, calendar days elapsed, weekends and holidays skipped; error when all 7 days are weekends.
- Share link with dates, direction, count and times; weekend choice, half days and holiday list saved in localStorage.

Upgrades:
1. Holiday data in one dated file (`lib/datetools/holidays-data.ts`) with a "Holidays last checked" date shown under the preset; Pakistan dates verified against the federal holiday notification, UK against GOV.UK bank holidays, US against the OPM federal holiday list.
2. Provincial holiday add-ons for Pakistan (for example a province-only holiday) as optional chips, sourced from the provincial notification, never guessed.
3. Notice-period preset: "30 / 60 / 90 days notice from today", the most common HR use.
4. Calendar preview beyond 180 days as a month-by-month strip that loads on demand.
5. Export the working-day list as CSV and ICS.
6. Prefix storage keys with `dailycalc:` and add "Clear saved holidays".

### Hours and minutes calculator (`/hours-and-minutes-calculator/`, finished)

Existing features:
- Add or subtract tab: start date and time (HH:MM or HH:MM:SS), operation, and years, months, weeks, days, hours, minutes and seconds; presets +7 days, +30 days, +90 days, +6 months, +1 year.
- Result date and time with weekday, a live countdown ("ago" for the past), ISO 8601 duration, ISO 8601 UTC timestamp and total elapsed time.
- Time-zone aware mode with departure and arrival zones (browser list, defaulting to the local zone and Europe/London), for example Karachi to London, with the UTC offset shown.
- Sum durations (timesheet) tab: free-text lines such as `1:30 + 2:45 - 0:15`, `1h 30m 15s`, `2.5h`, `90m`; total in HH:MM:SS, decimal hours, minutes and seconds, ISO duration; per-entry table with CSV download; unparseable lines listed.
- Time between two clock times tab: break deduction of 0 to 720 minutes, net and gross duration, overnight shifts detected (+24h).
- Copy result, "Save to history" (last 12), share link; history stored in localStorage.

Upgrades:
1. Weekly timesheet grid: 7 rows (Mon to Sun) with in, out and break, weekly total and overtime above a user-set threshold (default 40 hours, editable).
2. Hourly rate field that multiplies decimal hours into pay, with currency from the locale (PKR in `ur`), clearly labelled as a simple multiplication, not payroll.
3. Round-to rule for timesheets (nearest 5, 6, 15 minutes) because many employers round.
4. Print layout for the weekly grid with signature lines.
5. Keyboard: Enter in the free-text box recalculates, Ctrl+Enter adds a new row in the grid.

### Local units converter (`/local-units-converter/`, finished)

Existing features:
- Value (0 or more), From unit, To unit, Swap button; message "Enter a value of 0 or more."
- Units: maund (mann), seer (1/40 maund), chhatank (1/16 seer), kilogram, tonne, tola (11.6638038 g), pound (0.45359237 kg).
- Maund definition: 37.3242 kg (standard, 40 seer, 1833 British India) or 40 kg (rounded market maund).
- Main result with up to 6 decimals, scientific notation for very large or tiny values, a table of the value in every unit, and a note on standard versus market maund.
- Runs in the browser; nothing stored.

Upgrades:
1. Add masha and ratti for jewellery (as fractions of tola) and marla, kanal and acre as a separate "land" group, each with the definition used and a note that marla size differs by region, to be verified against provincial revenue sources before launch.
2. Price per unit mode: "Rs per maund" to "Rs per kg" and back, the question grain and produce sellers actually ask.
3. Urdu unit labels (من، سیر، چھٹانک، تولہ) in every locale next to the English name.
4. Remember the last unit pair and maund definition under `dailycalc:local-units:prefs`.
5. A worked example line under the result: "3 maund x 37.3242 kg = 111.9726 kg".

### Clothing size converter (`/clothing-size-converter/`, finished)

Existing features:
- Shoe size section: Men, Women or Kids, a size system (US, UK, EU or foot length in cm), size input; kids US mode uses a dropdown of 10C to 13C and 1Y to 6Y; result in US, UK, EU and cm; nearest chart row with a "Nearest size in the chart" hint; "Enter a size." for empty or non-positive input.
- Shoe chart tables: men US 6 to 14 (15 rows), women US 5 to 12 (14 rows), kids 10C to 6Y (10 rows).
- Clothing reference tables: women XS to XXL (US, UK, EU, bust cm), men XS to XXL (US/UK chest in inches, EU, chest cm, collar inches), kids ages 2 to 14 (US, UK, EU, height cm). These are lookup tables; letter sizes are not an input.
- Disclaimer that brands and countries cut differently.

Upgrades:
1. Make clothing an input: pick group, system and size, get the matching row highlighted, instead of only static tables.
2. Measurement-first mode: enter chest, waist and hip in cm or inches and get the suggested letter size, with the chart row used shown.
3. Pakistani ready-to-wear note: local brands use their own S/M/L charts, so show a "check the brand's chart" callout rather than inventing a PK column.
4. Split the shared component so this page leads with clothing and the shoe page leads with shoes; today both pages render the same tool, which reads as duplicate content.
5. Unit toggle cm and inches applied to every table.

### Shoe size converter (`/shoe-size-converter/`, finished)

Existing features:
- The same shared tool as the clothing size converter, opened under the shoe size title, with shoe-focused FAQs.
- Men, Women or Kids, US, UK, EU or foot length in cm; kids dropdown 10C to 13C and 1Y to 6Y; result in all systems; nearest-row hint; chart tables men US 6 to 14, women US 5 to 12, kids 10C to 6Y.
- Clothing reference tables also shown below.
- Disclaimer and a tip to measure foot length.

Upgrades:
1. Lead with a foot-length measuring guide (heel against a wall, mark the longest toe, measure in cm), with a printable A4 guide.
2. Width notes (narrow, standard, wide) as text only, because width letters differ by maker.
3. Show the clothing tables collapsed by default on this page, so the page has its own focus.
4. Add Mondopoint (foot length in mm) as a system.
5. Kids growth tip: suggest 1 to 1.5 cm room and say this is general guidance, not a medical rule.

### Ring size finder (`/ring-size-finder/`, finished)

Existing features:
- Input system: US/Canada, UK/Australia letters, EU/ISO, Japan, inner diameter (mm) or inner circumference (mm); UK accepts N, N 1/2, N½ or N.5.
- Validation: "Enter a ring size (inner diameter between 10 and 30 mm)."
- Rules: US inner diameter = 11.63 mm + 0.8128 mm per size; EU (ISO 8653) is the inner circumference in mm; UK/AU letter A = 37.8 mm circumference plus 1.25 mm per letter; Japan about 13 mm diameter at size 1 plus 1/3 mm per size.
- Output: US (nearest quarter), UK/AU letter, EU (1 decimal), Japan, diameter (2 decimals), circumference (1 decimal); paper strip measuring tip.

Upgrades:
1. Printable ring sizer: an A4 PDF or print page with circles at true size, plus a calibration line (measure it with a ruler, then adjust a scale slider until it reads 100 mm).
2. On-screen sizer: place an existing ring on the screen and resize a circle to match, after a card-based calibration (a bank card is 85.60 mm wide, as set by ISO/IEC 7810 ID-1).
3. Full chart table with every half size, copy and CSV.
4. India and Pakistan jewellers often use Indian ring numbers; add them only if a published chart can be cited, otherwise leave a note.
5. "Between sizes" advice line: round up for wide bands, as general guidance.

### Tip calculator (`/tip-calculator/`, coming soon)

**Default flow.** Opens with a bill of 4,500 in the locale currency, tip 10%, 1 person, and the result already shown: tip, total and per person. One tap on 5%, 10%, 15% or 20% changes it.

**Inputs and controls.**
- Bill amount: number, 0 to 10,000,000, two decimals; accepts `4,500`, `4.500,50` per locale.
- Tip: percent chips (0, 5, 10, 12.5, 15, 18, 20) plus custom percent (0 to 100) or a fixed amount.
- Tax or service charge already on the bill: percent field (default 0) with a toggle "Tip on pre-tax amount".
- People: stepper 1 to 50.
- Rounding: none, round total up to the nearest 10, 50 or 100, or round each share up.

**Outputs.**
- Tip amount, total, per person, and per person after rounding, with the extra created by rounding shown separately.
- A one-line working: "4,500 x 10% = 450 tip, total 4,950, 1,237.50 each for 4 people."
- Copy, share link (amounts in the URL only if the user presses Share), print as a small receipt.

**Advanced options.** Uneven split: list names with what each person ordered, shared items split equally, tip and tax allocated pro rata. A "who paid" field that turns the result into "Ali owes Sara 1,240".

**Validation and edge cases.** Zero bill shows a friendly prompt. Negative values are rejected. People = 0 is impossible through the stepper. Totals use integer minor units (paisa, cents) so shares add back exactly to the total; any leftover paisa is assigned to the first person and stated.

**Presets and examples.** Dinner for 4 in Lahore, Rs 8,600 with a service charge already added. Coffee in London, £12.40 with 12.5% service. Taxi in Dubai, AED 47 rounded to 50. Tipping customs differ: show a short neutral note per locale that customs vary and service charges may already be included, without stating rules as fact.

**Formula or method.** tip = base x rate; total = bill + tip; share = total / people, computed in minor units with largest-remainder rounding.

**Privacy note.** Nothing leaves the browser. The last tip percent and rounding choice are kept under `dailycalc:tip:prefs`; amounts are not saved unless the user turns on "Remember last bill".

### Speed, distance, time calculator (`/speed-distance-time-calculator/`, finished)

Existing features:
- Solve for time, speed or distance; the solved field is disabled.
- Distance in m, km, mi, yd, ft or nautical mile; speed in m/s, km/h, mph, ft/s, knots, or pace in min/km or min/mile.
- Duration accepts `1:23:45`, `83:20`, `45m` or `1h 30m 15s`, kept in sync with Hours, Minutes, Seconds fields.
- Departure time gives the arrival time (24 and 12 hour) with day rollover.
- Presets: Drive 100 km at 80 km/h, 5K at 5:00 per km, 3:30 marathon pace.
- Results with pace per km and mile; "All units" tab with CSV; "Split table" tab (per km or mile, up to 50 rows, CSV, print).
- Multi-leg average speed tab (total distance over total time).
- Race predictor (5K, 10K, half, marathon) at constant pace and with Riegel (exponent 1.00 to 1.30, default 1.06; CSV), and trip fuel from L/100km, km/L, mpg US or mpg UK.
- History of the last 12; copy and share link; prefs and history in localStorage.

Upgrades:
1. Pakistani road presets with distances the user can edit: Lahore to Islamabad by M-2, Karachi to Hyderabad by M-9, with distances verified against the NHA published route data before launch and labelled as approximate.
2. Fuel cost line: litres x price per litre, with the price typed by the user (never a stored fuel price).
3. Negative split option in the split table (second half faster by N seconds per km).
4. Speed limit check: compare the computed average with a user-typed limit and show the time needed to stay under it.
5. Prefix storage keys with `dailycalc:` during the migration.

### Online stopwatch with laps (`/online-stopwatch-with-laps/`, coming soon)

**Default flow.** A large stopwatch at 00:00.00 with a single big Start button. Space starts and stops, L records a lap, R resets.

**Inputs and controls.**
- Start, Stop, Lap, Reset buttons; at least 64 px tall on mobile.
- Precision: hundredths (default) or tenths.
- Mode tabs: Stopwatch, Countdown timer (hours, minutes, seconds, up to 99:59:59), Interval timer (work and rest seconds, rounds 1 to 99).
- Sound on finish: on or off, short tone made with the Web Audio API (no audio file).
- Keep screen awake: toggle using the Screen Wake Lock API where supported.

**Outputs.**
- Lap table: lap number, lap time, total time, difference from the previous lap, fastest and slowest highlighted with icons and text (not colour alone).
- Average lap, best lap, worst lap.
- Copy laps, CSV download (`stopwatch-laps.csv`), print.

**Advanced options.** Named laps (tap a lap to label it, for example a runner's name), split view for two stopwatches side by side for comparing, full-screen mode.

**Validation and edge cases.** Time is measured with `performance.now()` against a start stamp, never by counting ticks, so a throttled background tab still shows correct time. If the tab was hidden, show the true elapsed time on return. Stopwatch state survives a reload: store the start stamp and laps. Over 24 hours, add a days unit. Interval timer with 0 rest skips rest phases.

**Presets and examples.** 1 km run laps; Plank intervals 40 s work and 20 s rest for 8 rounds; Exam practice countdown 3 hours; Tea brewing 4 minutes.

**Formula or method.** elapsed = now - start - paused time; lap = elapsed at lap - elapsed at previous lap. Unit tests with fake clocks.

**Privacy note.** Running state and laps are saved in `localStorage` under `dailycalc:stopwatch:state` so a reload does not lose a session. "Clear" removes it.

### Baby age calculator (`/baby-age-calculator/`, coming soon)

**Default flow.** Opens with a date of birth 100 days before today and shows "14 weeks and 2 days old, 3 months and 9 days", ready to change.

**Inputs and controls.**
- Date of birth: date picker, no future dates.
- Age on: date, default today.
- Born early: toggle with "weeks of pregnancy at birth" (22 to 42, default 40) to show corrected (adjusted) age alongside actual age.
- Display: weeks and days, months and days, total days.

**Outputs.**
- Actual age in weeks and days, months and days, and total days; corrected age when born early.
- Upcoming dates list: 6 weeks, 2 months, 4 months, 6 months, 9 months, 12 months, 18 months, 2 years, with the date and weekday of each. Labels are neutral ("6 weeks old on").
- Optional vaccination schedule view: the schedule must be taken from the Federal EPI Pakistan published schedule (and for other locales, a link to the national health authority) and stored in a dated data file; if it cannot be verified, ship without it.
- Aqiqah day (7th day after birth) shown as a date, as a cultural convenience, with no religious ruling.
- Copy summary, print, share link.

**Advanced options.** Twins: one date, two names. Hijri birth date with the existing module.

**Validation and edge cases.** Birth date in the future is rejected with a clear message. Age on a date before birth is rejected. Corrected age stops being shown after 24 months of age, with a note that clinicians use it up to about that age as general guidance. Month arithmetic at month ends (31 January plus 1 month) follows the same tested rules as the exact age calculator.

**Presets and examples.** Born today; born 6 weeks ago (first vaccination window in many schedules, verified first); born at 34 weeks, now 10 weeks old.

**Formula or method.** Day difference with calendar month rules from `lib/datetools/dates.ts`; corrected age = actual age minus (40 - gestational weeks) weeks. This is arithmetic, not medical advice, and the page says so in the disclaimer.

**Privacy note.** Birth dates and names are health-adjacent data. They stay in the browser, are never sent in analytics, and are saved only if the user turns on "Remember", under `dailycalc:baby:profile`.

### Step goal planner (`/step-goal-planner/`, coming soon)

**Default flow.** Opens with "current 4,000 steps a day, goal 8,000, over 6 weeks" and shows a weekly ramp table straight away.

**Inputs and controls.**
- Current daily average steps: 0 to 50,000, default 4,000.
- Goal daily steps: 1,000 to 50,000, default 8,000.
- Weeks to reach the goal: 1 to 26, default 6.
- Ramp style: even steps each week, or gentler start (smaller jumps first).
- Step length: auto from height (cm or ft/in) or typed in cm; default auto.
- Rest days per week: 0 to 3.

**Outputs.**
- Week-by-week target table: daily target, weekly total, approximate distance in km and miles.
- A simple line chart of daily target per week, LTR in every locale, with a data table fallback.
- "Today's plan": walks split into chunks (for example 3 walks of 12 minutes) at a typed walking pace.
- Copy, CSV, print as a fridge sheet.

**Advanced options.** Log actual steps per day (manual entry) and compare with targets; adjust the remaining weeks if behind.

**Validation and edge cases.** Goal lower than current: switch to a maintain plan and say so. Very large jumps: warn that the weekly increase is large and suggest more weeks, without medical claims. Zero current steps: start from 1,000.

**Presets and examples.** Office worker in Karachi, 3,000 to 7,500 in 8 weeks; Ramadan evening walk plan; post-holiday restart.

**Formula or method.** Linear ramp: target(week n) = current + (goal - current) x n / weeks, rounded to the nearest 100. Step length estimate from height uses a common rule-of-thumb ratio that must be cited from a published source in the code comment, or the field defaults to manual entry. Distance = steps x step length. Not medical advice.

**Privacy note.** Plan and logs are saved under `dailycalc:steps:plan` and `dailycalc:steps:log`. Nothing is uploaded. "Clear log" is always visible.

### Percentage calculator (`/percentage-calculator/`, finished)

Existing features:
- Live calculators, each with a plain-language sentence, formula and working, copy button and `aria-live` answer: X% of Y (with a visual bar); X is what % of Y; percentage change; increase or decrease by a percentage; reverse percentage; percentage difference (relative to the average); percentage points versus relative change; successive discounts (up to three); profit margin versus markup; grade and marks percentage with a letter grade (A+ at 90 and above down to D at 50, F below 50).
- Fraction, decimal and percent converter (continued fractions, denominator up to 1,000).
- Share of total: paste values or `Label: Value` lines, get each share, CSV download.
- Share link with every input; results to 6 decimals; validation messages such as "Total marks must be > 0".

Upgrades:
1. Group the 11 calculators into three named groups (Basic, Shopping and business, Marks and shares) with an in-page jump list, because the page is long on a phone.
2. GST or sales tax inclusive and exclusive mode with a user-typed rate (no stored rate), the most searched shop question in Pakistan.
3. Remove the letter-grade mapping or make it editable, because grading bands differ by board and university; studentkit owns grading, so link there.
4. Each calculator gets its own anchor URL (`#reverse`) and share link, so search snippets can point to a single calculator.
5. Locale number input: accept `1.234,5` in `de`, `es`, `pt`, `id`, `fr` and Urdu digits in `ur`.

### Hijri-Gregorian date converter (`/hijri-gregorian-date-converter/`, finished)

Existing features:
- Calendar: Umm al-Qura (via the browser's ICU) or Tabular/Civil Islamic; Umm al-Qura range 1300 to 1600 AH, with an automatic switch and notice outside it.
- Moon-sighting adjustment of -2 to +2 days.
- Month names in English, Arabic or Urdu.
- Today's Hijri date headline, "Copy today", share link and print.
- Converter tab: Gregorian to Hijri (date, D/M/Y, weekday, month name) and Hijri to Gregorian (day 1 to 30, month, year 1 to 2500 AH) with an error when not convertible.
- Hijri month calendar tab with Gregorian dates and a month CSV.
- Islamic events tab for a Hijri year (New Year, Ashura, Mawlid, Isra and Mi'raj, Shab-e-Barat, Ramadan start, Laylat al-Qadr, Eid al-Fitr, Arafah, Eid al-Adha) with estimated dates and CSV; Hijri age from a date of birth.
- Batch convert up to 100 dates with CSV.
- Calendar, adjustment and month language saved in localStorage.

Upgrades:
1. Default the adjustment by locale only as a suggestion: in `ur`, show "In Pakistan the date often differs by a day from Saudi Arabia; set the offset after the Ruet-e-Hilal Committee announcement", never auto-apply an offset.
2. Print-ready yearly Hijri calendar on A4, 12 months on two pages.
3. Urdu month names in Nastaliq when the Urdu option is chosen (load the Urdu font only on that interaction in English pages, or always in the `ur` locale).
4. Check that the browser supports `islamic-umalqura` and fall back to the tabular calendar with a clear notice on older browsers.
5. "Today in both calendars" widget on the home page, as an internal link.

### Unit converter (metric/imperial) (`/unit-converter-metric-imperial/`, finished)

Existing features:
- 18 categories (length, mass, temperature, area, volume, speed, time, pressure, energy, power, data, angle, fuel, force, torque, density, flow, frequency) with exact SI factors.
- Two-way editing; accepts `1,234.5`, `1 234,5` and `1e-9`; precision Auto or 2, 4, 6 or 10 significant figures.
- Unit search across 130+ units and aliases; picking a result switches category and units.
- Exact factor and inverse formula; All units tab (CSV); Batch tab with per-row errors, copy column and CSV; Mixed units tab (`5'11"`, `11 st 4 lb`); History of the last 15.
- Up to 10 pinned unit pairs; hotkeys `/`, `S`, `C`; copy with unit; share link; prefs, pins and history in localStorage.

Upgrades:
1. Landing variants for the top pairs (cm to inches, kg to lbs, Celsius to Fahrenheit) as anchor sections with their own short table of common values, so the page answers the exact query.
2. Link the local units (maund, tola) from the search box: searching "tola" opens the local units converter.
3. Cooking conversions (cups, tablespoons by ingredient) already exist in `lib/unitdesk/unit-swap/cooking.ts`; expose them as a category or remove the unused code.
4. Shorter category picker on mobile: the 6 most used first, the rest behind "More".
5. Storage key prefix migration to `dailycalc:units:*`.

### Build order

1. Online stopwatch with laps: high daily search demand, no data to verify, low effort.
2. Tip calculator: high demand, simple maths, money rounding tests.
3. Event countdown on the home route: makes the home page a real tool; reuses date and Hijri modules.
4. Baby age calculator: steady demand, reuses date maths; ship without the vaccination schedule if it cannot be verified.
5. Step goal planner: lower demand, needs a cited step length method.
6. Then the upgrades in the order P1 (percentage, Hijri, age, days between), P2, P3.

## 4. UI and UX

**Home page.** A single centred column, 720 px max width. At the top, the event countdown (once finished) as the live hero tool, then four named groups of tool cards:

- Dates and age: Exact age, Days between dates, Hours and minutes, Hijri-Gregorian, Baby age, Event countdown.
- Time and movement: Online stopwatch, Speed distance time, Step goal planner.
- Money and maths: Percentage, Tip calculator.
- Units and sizes: Unit converter, Local units, Clothing size, Shoe size, Ring size.

Each group has a heading in Baloo 2, a one-line description and cards in a 2-column grid on desktop, 1 column at 360 px. Below the groups: "Today" strip (today's Gregorian and Hijri date), latest blog posts, FAQ, sponsor list.

**Tool page anatomy (stacked).** From top to bottom in one column:

1. Breadcrumb, H1, a two-sentence intro that states the result.
2. Input card with the example already loaded.
3. Options card, collapsed to a single "More options" disclosure on mobile.
4. Result cards: the main answer first in large type, then the working sentence, then secondary results. Copy and share buttons sit on the main result card.
5. Sponsor list: right sticky sidebar at 1024 px and wider; on mobile directly below the result and above "How to use".
6. How to use steps, explainer ("How it is calculated" with the formula), FAQ, related tools, "last checked" date where data is involved.

**States.**
- Empty state: never empty. Every tool loads a real example (born 14 August 1995, Rs 4,500 bill, 3 maund). A "Clear" button empties fields, after which the result area says what to enter: "Pick a date of birth to see the exact age."
- Loading: nothing here is heavy except batch converts above 1,000 rows and CSV generation; those run in a Web Worker with a progress line and Cancel. The Hijri module loads lazily with a skeleton line the same height as its result.
- Errors written for humans, next to the field: "The end date is before the start date. We swapped them for you." "Enter a size between 3 and 16 for US men's shoes."
- Success with a next action: after a result, suggest the logical next tool ("Count working days to this date" from the age result, "Split the bill" from a percentage discount).

**Mobile at 360 px.** No sideways scroll; tables scroll inside their own container with a sticky first column. Number inputs use `inputmode="decimal"`. Preset chips wrap to two lines. The main result is visible without scrolling after the user changes one input (scroll result into view only on explicit Calculate, never while typing).

**Keyboard and screen readers (WCAG 2.2 AA).** Every control labelled; results in `aria-live="polite"` regions that announce the main answer only; visible 3 px focus ring in `--tk-accent-2`; tabs follow the ARIA tabs pattern with arrow keys; the stopwatch announces laps, not every hundredth; target size at least 24 x 24 CSS px (44 px for primary buttons).

**Autosave and reset.** Inputs autosave to `localStorage` through `safeStorage` with `dailycalc:` keys. Each tool has "Reset to example" and "Clear saved data" buttons in the options card footer.

**Undo.** Undo for destructive actions: clearing history, clearing holidays and deleting a countdown show a 6-second "Undo" snackbar.

**Sharable URLs.** Every calculator state that is not personal goes in the URL query on "Share". Dates of birth are included only when the user presses Share, never written to the URL automatically.

**Print.** Print styles for the working-day calendar, timesheets, split tables, the ring sizer and countdown cards: hide header, sponsor list and footer, keep the result and the working, add the page URL and the date printed.

**Performance budget.** Under 150 KB gzip JS per tool route, LCP under 2.5 s on 4G, CLS under 0.1, INP under 200 ms. The ticking displays update with `requestAnimationFrame` only while visible.

## 5. Visual identity

**Theme name: "Morning Counter".** A friendly coral and cream look, like a sunny kitchen calendar: warm, rounded and calm, never childish. The tone from the registry is "Friendly coral with cream".

**Fonts (exactly 2 families).**
- Baloo 2: headings, the large result numbers and tool card titles. Weights 600 and 800.
- Open Sans: body text, labels, tables and inputs. Weights 400 and 600, with `font-variant-numeric: tabular-nums` on results and tables.

```ts
import { Baloo_2, Open_Sans } from "next/font/google";

const heading = Baloo_2({
  subsets: ["latin", "latin-ext", "devanagari"],
  weight: ["600", "800"],
  variable: "--font-display",
  display: "swap",
});
const body = Open_Sans({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "600"],
  variable: "--font-body",
  display: "swap",
});
```

Subsets checked in font-data.json: Baloo 2 has devanagari, latin, latin-ext and vietnamese, and no Cyrillic, so Russian headings fall back to Open Sans. Open Sans has cyrillic, cyrillic-ext, greek, hebrew, latin, latin-ext and vietnamese. Load the `devanagari` subset of Baloo 2 only in the `hi` layout, which lets Hindi headings stay in the brand font.

**Colour tokens.**

| Token | Light | Dark | Use |
|---|---|---|---|
| `--tk-brand` | #FB7185 | #FB7185 | Buttons, result card top band, active chips (fills only) |
| `--tk-brand-ink` | #3A0A14 | #3A0A14 | Text and icons on brand fills |
| `--tk-accent-2` | #A3411F | #FFB38A | Links, focus ring, sun motif |
| `--tk-bg` | #FFF8EE | #24181A | Page background (cream) |
| `--tk-surface` | #FFFFFF | #2F2124 | Cards and inputs |
| `--tk-ink` | #3A2328 | #FBEDE6 | Body text |
| `--tk-muted` | #6E5A5E | #CBB4AE | Secondary text |
| `--tk-border` | #EED9CC | #4A3438 | Card borders, table rules |
| `--tk-success` | #1E7A4C | #6FD39B | Eligible, on track |
| `--tk-warning` | #9A5B00 | #F5C04E | Estimated dates, approximate |
| `--tk-danger` | #B42318 | #FF8A80 | Errors |

Measured with `node scripts/contrast.mjs`:

| Pair | Light | Dark |
|---|---|---|
| ink on bg | 13.72:1 | 15.04:1 |
| muted on bg | 6.06:1 | 8.75:1 |
| accent-2 on bg | 5.97:1 | 9.89:1 |
| accent-2 on surface | 6.30:1 | 8.85:1 |
| brand-ink on brand | 6.33:1 | 6.33:1 |
| success on bg | 5.05:1 | 9.39:1 |
| warning on bg | 5.15:1 | 10.27:1 |
| danger on bg | 6.23:1 | 7.54:1 |

Coral #FB7185 on cream measures 2.55:1, so it is never used as text. It is a fill colour with `--tk-brand-ink` on top. Set `site.theme.accent` in `site.config.ts` to `#FB7185` (it is `#ea7ba9` today) so OG images and the manifest match.

**Layout: `stacked`.**
- Header: logo mark and "Everyday Calculators" in Baloo 2 at the inline start, a "All calculators" button that opens a full-screen sheet with the four groups, and the language switcher as a globe button with the current language name.
- Home: single 720 px column as described in section 4. Tool page: single column of input card, options card and result cards, with the sponsor rail only at 1024 px and up.
- Cards: 20 px radius, 1 px `--tk-border`, a soft shadow (0 2px 0 of the border colour, like a pressed key). Inputs 12 px radius, 48 px tall. Icons: rounded line icons with 2 px stroke and round caps, drawn in-house, one per tool.
- Signature detail: the "sunrise result card". Every main result card has a coral top band 6 px tall with a small half-sun (a semicircle with 5 short rays) sitting on the band at the inline start, like the sun on the logo key. On the countdown and stopwatch the rays light up one by one as a progress hint.
- Motion: result numbers fade and rise 4 px over 160 ms when they change; preset chips press down 1 px over 80 ms; the sheet menu slides 200 ms. All motion is turned off under `prefers-reduced-motion: reduce`, where values simply swap.

**How this differs from its sisters.** Student Tools (studentkit) is a sky-blue and chalkboard `wizard` with handwritten Patrick Hand headings and step-by-step screens; Urdu Tools (urdukit) is a deep green `reference` library built right to left first with Amiri and Nastaliq; Travel and Umrah (tripkit) is an ocean blue and sand `magazine` with Marcellus headings and guide-led pages. Everyday Calculators is the only warm coral, rounded, one-column site in the category, built for a single quick answer.

**Logo prompt.**

> A flat vector logo mark of a single rounded square calculator key seen from the front, coral #FB7185 fill with a slightly darker coral bottom edge to show it is pressable. On the key face, instead of a digit, a small friendly sun face: a semicircle sun in cream #FFF8EE with five short rounded rays and two dot eyes and a gentle curved smile in deep wine #3A0A14. Geometric, clean shapes, 2 px equivalent stroke at 64 px, rounded corners, no gradients, no text, no letters or numbers. Centred on a transparent background, simple enough to read at 16 px.

Negative prompt: text, letters, digits, gradient, 3D render, glossy, photorealistic, drop shadow, busy background, multiple keys, full calculator, cartoon character body, thin hairlines.

Variants:
- Favicon: the key and the sun only, no face details at 16 px (sun and rays only), on cream.
- Horizontal lockup: mark plus "Everyday Calculators" in Baloo 2 800, wine #3A2328, 12 px gap at 48 px mark height.
- Dark mode: key stays coral, sun in cream, lockup text in #FBEDE6 on #24181A.

Deliverables in `public/brand/`: `mark.svg`, `lockup.svg`, `lockup-dark.svg`, `favicon.ico`, `apple-touch-icon.png` (180), `og-default.png` (1200 x 630). `icon.png` (512) and `apple-icon.png` sit in `app/`.

## 6. Languages

English stays at the root. Ten locales get a prefix: `es` Spanish, `pt` Portuguese, `fr` French, `de` German, `ru` Russian, `ar` Arabic, `ur` Urdu, `hi` Hindi, `id` Indonesian, `zh` Chinese (Simplified).

**Routing.** `app/[locale]/...` with `generateStaticParams` for the 10 locales; page components shared between the root and `[locale]`. English slugs in every locale (`/ur/exact-age-calculator/`). No automatic redirect by IP or browser language; a dismissible "View this page in Urdu?" bar instead, remembered in `dailycalc:locale`.

**Messages.** Typed JSON per locale in `messages/<locale>.json`, typed from the English file. Missing keys fall back to English at build time and fail CI through the missing-key check. A locale is published only when every string on the page is translated.

**Formatting.** `Intl.NumberFormat` and `Intl.DateTimeFormat` for every number, currency and date. `ar` offers Arabic-Indic or Latin digits as a user setting (default Latin for number inputs). `ur` offers lakh and crore grouping for PKR amounts in the tip and percentage tools. `hi` uses `en-IN` style lakh grouping. Date pickers show the locale's first day of the week; working-day presets do not change with locale, only the default suggestion does (Fri + Sat suggested for `ar`).

**RTL for `ar` and `ur`.** `dir="rtl"` on `<html>`, logical properties only, mirrored chevrons and back arrows, number inputs and time displays kept LTR with `<bdi>`, charts (step planner) kept LTR. The half-sun on the result card moves to the inline start automatically.

**Fonts per script.**
- Arabic: Noto Naskh Arabic for body and headings; the brand name may stay in Baloo 2.
- Urdu: Noto Nastaliq Urdu for headings and short labels, with line height 2.0, and Noto Naskh Arabic for long text, tables and form labels.
- Hindi: Noto Sans Devanagari for body; headings stay in Baloo 2, which has a Devanagari subset.
- Chinese: system stack, no web font.
- Russian: headings fall back to Open Sans, which has Cyrillic.

**Localised content beyond words.**

| Tool | What changes per locale |
|---|---|
| Days between dates | Holiday preset suggested by locale (Pakistan for `ur`, UK for `en`), weekend preset (Fri + Sat suggested for `ar`), all presets still available |
| Exact age calculator | Eligibility presets: Pakistani public service presets in `en` and `ur` only, generic presets elsewhere |
| Hijri-Gregorian | Month names in Arabic for `ar`, Urdu for `ur`; moon-sighting note per country |
| Local units converter | Urdu unit names; `hi` adds Hindi names for maund and seer; other locales get an explanation of what a maund is |
| Tip calculator | Currency from locale, neutral tipping-custom note per locale |
| Clothing, shoe and ring sizes | Default system by locale (EU for `de`, `fr`, `es`; UK for `en`; US for `pt` Brazil and `zh` shows CN shoe sizes only if a published chart is cited) |
| Speed distance time | km by default except `en` users who choose miles; road presets only in `en` and `ur` |
| Baby age | Vaccination schedule only where a verified national source is stored |

**Rollout order.**

| Order | Locale | Reason |
|---|---|---|
| 1 | `ur` | Home market; Hijri, maund and Pakistan holidays already exist |
| 2 | `ar` | Hijri converter and Gulf weekends fit directly |
| 3 | `hi` | Same date and unit questions, Devanagari heading font already covered |
| 4 | `es` | Large audience for age, percentage and unit queries |
| 5 | `pt` | Brazil searches calculators in Portuguese |
| 6 | `id` | Mobile-first audience, Hijri interest |
| 7 | `fr` | France, Canada, West Africa |
| 8 | `de` | Size converters and units with comma decimals |
| 9 | `ru` | Large audience, headings fall back cleanly |
| 10 | `zh` | Largest audience but different calculator habits; last after review |

**SEO per locale.** Translated title, description, H1, intro and FAQ written natively (for example "umar ka hisaab" phrasing in Urdu copy, "calculadora de edad exacta" in Spanish); hreflang for all 11 plus `x-default`; a sitemap per locale with `xhtml:link` alternates.

## 7. Technical SEO

- **Rendering.** Static export. H1, intro, steps, explainer, FAQ and related links render at build time in the server `page.tsx`; each tool is a `"use client"` island. If JavaScript fails, the page still explains the method and shows the worked example as static text.
- **URLs.** `trailingSlash: true`, lowercase, one canonical per page including the locale prefix. Share links with query strings canonicalise to the clean URL.
- **Robots and sitemap.** `robots.txt` allows all and points to `/sitemap.xml`. The sitemap lists ready tools, home, blog, about, contact, legal and sponsors with real `lastModified` dates and hreflang alternates. Coming-soon tools (tip, stopwatch, baby age, step goal) are `noindex` and left out until `ready: true`.
- **Metadata.** Open Graph and Twitter `summary_large_image` cards; OG image per tool generated by `scripts/fix-export.mjs` in the coral and cream theme, with the tool name in Baloo 2 and a sample result ("31 years, 4 months, 2 days").
- **JSON-LD.** Home: `WebSite`, `Organization` with `founder` Person, `ItemList` of tools. Tool pages: `WebApplication` (`applicationCategory: "UtilitiesApplication"`, `operatingSystem: "Any"`, `offers` price 0), `BreadcrumbList`, `FAQPage` only where the FAQ is visible, `HowTo` where the numbered steps are shown. `inLanguage` set per locale.
- **Error pages.** A custom 404 with a client-side tool search over the 16 tool names in every locale, plus the four groups.
- **Performance.** `display: "swap"`; preload only the Baloo 2 heading font; images in AVIF or WebP with width and height; the Hijri module, CSV export and canvas card code load on demand; move `datetools.css`, `unit-swap.css` and `calc-suite.css` out of the root layout into the tools that use them.
- **Headers.** In `netlify.toml`: long immutable cache for `/_next/static/*` and fonts, short cache for HTML; security headers (CSP allowing self plus GA4 domains, `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, `Permissions-Policy` with camera, microphone and geolocation off).
- **Internal links.** Each tool links to 3 to 6 related tools (the `related` arrays), the group hub section on home, the blog post that covers it, and sister sites through the shared catalog (studentkit for grades, tripkit for flight time zones, urdukit for Urdu numbers in words).
- **Monitoring.** Google Search Console and Bing Webmaster verification files in `public/`; Lighthouse CI with all four categories at 95 or more on home and three tool routes; a link checker in CI over the exported `out/` folder.

## 8. On-page SEO

Titles are 60 characters or fewer and descriptions 140 to 160 characters; the number in brackets is the counted length.

### Event countdown (`/`)
- Intent: make a countdown to a date and share it. Keywords: countdown timer to date, days until, event countdown, wedding countdown, eid countdown.
- Title: "Countdown to Any Date - Everyday Calculators" (44)
- Description: "Make a live countdown to any date and time in your time zone. Share it, save several events, add to calendar or download a card. Free and private." (146)
- H1: Countdown to Any Date. Intro: "Pick a date and see the days, hours and minutes left, ticking live. Save several events and share a link or a picture card."
- How to use: name the event; pick the date and time; choose a time zone; share or download.
- FAQ: Does it work if I close the tab? Can it count working days only? How are Eid dates estimated? Can I count days since an event?
- Related: days between dates, Hijri converter, exact age.

### Exact age calculator (`/exact-age-calculator/`)
- Intent: exact age, age on a cut-off date. Keywords: age calculator, exact age calculator, age on date calculator, age eligibility calculator, hijri age calculator.
- Title: "Exact Age Calculator in Years, Months and Days" (46)
- Description: "Find your exact age in years, months and days, your age on any cut-off date and your Hijri age. Check job age limits too. Free and runs in your browser." (152)
- H1: Exact Age Calculator. Intro: "Enter your date of birth to get your exact age in years, months and days. Change the 'Age on' date to check an exam or job cut-off."
- How to use: enter date of birth; set the "Age on" date; read the result; optionally add age limits.
- FAQ: How is age counted for a 29 February birthday? What does "age as on closing date" mean? Why is my Hijri age higher? Is the result the same as on my CNIC?
- Related: days between dates, Hijri converter, baby age.

### Days between dates (`/days-between-dates/`)
- Intent: working days and calendar days between dates. Keywords: working days calculator, days between dates, business days calculator, add working days, pakistan public holidays.
- Title: "Days Between Dates and Working Days Calculator" (46)
- Description: "Count calendar days and working days between two dates with your weekend and public holidays, or add business days to a date. Free, runs in your browser." (153)
- H1: Days Between Dates and Working Days. Intro: "Pick two dates to see total days and working days, skipping weekends and holidays you choose."
- How to use: pick start and end; choose weekend days; load a holiday preset; read working days.
- FAQ: Is the end date included? How are Eid holidays estimated? Can I use a Friday and Saturday weekend? How do I add 10 working days?
- Related: hours and minutes, exact age, event countdown.

### Hours and minutes calculator (`/hours-and-minutes-calculator/`)
- Intent: add time, timesheet totals. Keywords: hours and minutes calculator, add time calculator, timesheet hours calculator, time duration calculator, hours between two times.
- Title: "Hours and Minutes Calculator and Timesheet Adder" (48)
- Description: "Add or subtract hours and minutes from a date, total a timesheet in HH:MM and decimal hours, or find a shift length with breaks. Free and runs in your browser." (159)
- H1: Hours and Minutes Calculator. Intro: "Add time to a date, total a list of durations, or find the length of a shift with breaks, in HH:MM and decimal hours."
- How to use: pick a tab; enter times; read total; copy or download CSV.
- FAQ: How do I convert HH:MM to decimal hours? Does it handle night shifts? Can I subtract a break? Does it handle time zones?
- Related: days between dates, stopwatch, speed distance time.

### Local units converter (`/local-units-converter/`)
- Intent: maund, seer, tola conversions. Keywords: maund to kg, seer to kg, tola to gram, chhatank to gram, pakistani weight units.
- Title: "Maund to Kg, Seer and Tola Converter" (36)
- Description: "Convert maund, seer, chhatank and tola to kilograms, grams, tonnes and pounds, using the 37.3242 kg standard maund or the 40 kg market maund. Free." (147)
- H1: Maund, Seer and Tola Converter. Intro: "Convert local weights to kilograms and back. Choose the standard 37.3242 kg maund or the 40 kg maund used in many markets."
- How to use: enter the value; choose from and to units; pick the maund type; read the table.
- FAQ: Is a maund 40 kg or 37.32 kg? How many grams is a tola? How many seers in a maund? How do I convert price per maund to price per kg?
- Related: unit converter, percentage.

### Clothing size converter (`/clothing-size-converter/`)
- Intent: convert clothes sizes across countries. Keywords: clothing size converter, size chart us uk eu, women's size chart, men's size chart, kids size chart.
- Title: "Clothing Size Converter: US, UK and EU Charts" (45)
- Description: "Convert men's, women's and kids' clothing sizes between US, UK and EU with chest, bust and height in cm. Sizes vary by brand, so measure too. Free." (147)
- H1: Clothing Size Converter. Intro: "Find your size in US, UK and EU charts from a letter size or your measurements."
- How to use: choose men, women or kids; pick your size or enter measurements; read the matching row; check the brand chart.
- FAQ: Is UK 10 the same as US 6? Why do brands differ? How do I measure my chest? What size is a 7 year old?
- Related: shoe size, ring size.

### Shoe size converter (`/shoe-size-converter/`)
- Intent: shoe size conversion. Keywords: shoe size converter, us to uk shoe size, uk to eu shoe size, foot length cm to shoe size, kids shoe size chart.
- Title: "Shoe Size Converter: US, UK, EU and cm" (38)
- Description: "Convert men's, women's and kids' shoe sizes between US, UK, EU and foot length in cm, with a full chart and a guide to measuring your foot. Free, private." (154)
- H1: Shoe Size Converter. Intro: "Enter a shoe size or your foot length in cm to see the size in US, UK and EU."
- How to use: choose men, women or kids; pick the system; enter the size; read all systems.
- FAQ: How do I measure my foot? Is EU 42 a UK 8? What does 1Y mean for kids? Should I size up between sizes?
- Related: clothing size, ring size.

### Ring size finder (`/ring-size-finder/`)
- Intent: ring size conversion and measurement. Keywords: ring size converter, ring size chart, ring size in mm, us to uk ring size, ring circumference to size.
- Title: "Ring Size Finder and Converter in mm" (36)
- Description: "Convert ring sizes between US, UK, EU and Japan, or find your size from a ring's inside diameter or a paper strip around your finger. Free and private." (151)
- H1: Ring Size Finder. Intro: "Enter a size in any system, or a measurement in mm, to get your ring size everywhere."
- How to use: measure with a paper strip; choose circumference; enter mm; read sizes.
- FAQ: How do I measure ring size at home? What is size N in US? Is EU size the circumference? What if I am between sizes?
- Related: clothing size, shoe size.

### Tip calculator (`/tip-calculator/`)
- Intent: tip and bill split. Keywords: tip calculator, split bill calculator, bill splitter, tip per person, restaurant tip calculator.
- Title: "Tip Calculator and Bill Splitter" (32)
- Description: "Work out the tip, total and share per person for any bill. Tip before or after tax, round up, or split uneven orders. Free and runs in your browser." (148)
- H1: Tip Calculator and Bill Splitter. Intro: "Enter the bill, pick a tip and the number of people to see each share."
- How to use: enter the bill; pick a tip; set people; round if you like.
- FAQ: Should I tip on the amount before tax? What if a service charge is already added? How do I split unevenly? Why does one person pay one paisa more?
- Related: percentage, hours and minutes.

### Speed, distance, time calculator (`/speed-distance-time-calculator/`)
- Intent: solve speed, distance, time, pace. Keywords: speed distance time calculator, pace calculator, travel time calculator, min/km to km/h, race split calculator.
- Title: "Speed, Distance and Time Calculator with Pace" (45)
- Description: "Solve for speed, distance or time, convert running pace, get your arrival time and print split tables. Includes a race time predictor. Free, private." (149)
- H1: Speed, Distance and Time Calculator. Intro: "Enter any two of speed, distance and time to get the third, with pace per km and mile."
- How to use: pick what to solve; enter the other two; set departure time; read results and splits.
- FAQ: How do I convert min/km to km/h? What is the Riegel formula? How is average speed over legs worked out? Can it estimate fuel?
- Related: unit converter, stopwatch, step goal planner.

### Online stopwatch with laps (`/online-stopwatch-with-laps/`)
- Intent: start a stopwatch now. Keywords: online stopwatch, stopwatch with laps, lap timer, countdown timer, interval timer.
- Title: "Online Stopwatch with Laps and Timer" (36)
- Description: "A full-screen online stopwatch with laps, a countdown timer and an interval timer. Keyboard shortcuts, CSV lap export and it keeps time in background tabs." (155)
- H1: Online Stopwatch with Laps. Intro: "Press Start or the space bar. Record laps with L and download them as CSV."
- How to use: press Start; press Lap; press Stop; download laps.
- FAQ: Does it keep running if I switch tabs? How accurate is it? Can I name laps? Will it keep my screen on?
- Related: hours and minutes, speed distance time.

### Baby age calculator (`/baby-age-calculator/`)
- Intent: baby age in weeks and months. Keywords: baby age calculator, baby age in weeks, corrected age calculator, how many weeks old is my baby, baby months calculator.
- Title: "Baby Age Calculator in Weeks and Months" (39)
- Description: "See your baby's age in weeks, months and days, corrected age for babies born early, and the dates of upcoming milestones. Free, nothing leaves your phone." (154)
- H1: Baby Age Calculator. Intro: "Enter your baby's birth date to see their age in weeks and months, and corrected age if born early."
- How to use: enter birth date; add weeks at birth if early; read age; see upcoming dates.
- FAQ: What is corrected age? How many weeks is 3 months? When is the 7th day for aqiqah? Is this medical advice?
- Related: exact age, event countdown.

### Step goal planner (`/step-goal-planner/`)
- Intent: plan more daily steps. Keywords: step goal planner, steps per day plan, increase daily steps, steps to km, walking plan.
- Title: "Step Goal Planner: Build Up Your Daily Steps" (44)
- Description: "Plan a week-by-week path from your current daily steps to your goal, with distance per day and a printable sheet. Not medical advice. Free and private." (151)
- H1: Step Goal Planner. Intro: "Enter your current steps and your goal to get a weekly plan you can print."
- How to use: enter current steps; set goal and weeks; choose ramp; print plan.
- FAQ: How many steps is a km? How fast should I increase? What if I miss a week? Does it track steps automatically?
- Related: speed distance time, stopwatch.

### Percentage calculator (`/percentage-calculator/`)
- Intent: percentage questions. Keywords: percentage calculator, percent change calculator, reverse percentage calculator, discount calculator, margin vs markup calculator.
- Title: "Percentage Calculator: Change, Discount, Reverse" (48)
- Description: "Find X% of Y, percent change, reverse percentages, stacked discounts, margin versus markup and marks percentage, each with the working shown. Free, private." (156)
- H1: Percentage Calculator. Intro: "Pick the question you have and type two numbers. Each answer shows the working."
- How to use: choose a calculator; enter values; read answer and working; share.
- FAQ: How do I find the original price before a discount? What is the difference between margin and markup? Are 20% and 30% discounts the same as 50%? Percentage points or percent?
- Related: tip calculator, unit converter.

### Hijri-Gregorian date converter (`/hijri-gregorian-date-converter/`)
- Intent: today's Hijri date, convert dates. Keywords: hijri date today, islamic date today, hijri to gregorian, gregorian to hijri, hijri date today pakistan.
- Title: "Hijri Date Today and Hijri to Gregorian Converter" (49)
- Description: "See today's Hijri date and convert between Hijri and Gregorian dates both ways, with a moon-sighting offset for Pakistan. Umm al-Qura based. Free, private." (155)
- H1: Hijri Date Today and Converter. Intro: "Today's Islamic date is shown at the top. Convert any date both ways and adjust by a day for local moon sighting."
- How to use: read today's date; choose direction; enter date; adjust offset.
- FAQ: Why is Pakistan a day behind Saudi Arabia sometimes? What is Umm al-Qura? How accurate are Eid estimates? Can I see a whole Hijri month?
- Related: exact age, event countdown, days between dates.

### Unit converter (`/unit-converter-metric-imperial/`)
- Intent: convert units. Keywords: unit converter, cm to inches, kg to lbs, celsius to fahrenheit, metric to imperial converter.
- Title: "Unit Converter: Metric and Imperial, 18 Types" (45)
- Description: "Convert length, weight, temperature, volume, speed, pressure, energy and 11 more categories with exact factors. Batch convert and pin pairs. Free, private." (155)
- H1: Unit Converter. Intro: "Type a value and pick units to convert in both directions with exact factors."
- How to use: search a unit; enter value; read result and formula; pin the pair.
- FAQ: How many cm in an inch? How do I convert 5 ft 11 in to cm? What is the formula for C to F? Can I convert a list at once?
- Related: local units, speed distance time, percentage.

### Site pages
- Home: "Everyday Calculators: Age, Dates, Units, Percent" (48); "Quick everyday calculators for age, working days, Hijri dates, units, sizes and percentages. Clear working shown and nothing leaves your device. Free." (150)
- About: "About Everyday Calculators" (26); "Who builds Everyday Calculators, why every tool runs in your browser, and how we check dates, units and size charts against published sources." (142)
- Contact: "Contact Everyday Calculators" (28); "Email the maker of Everyday Calculators about a wrong result, a missing unit or a sponsor slot. No forms, just an email address and profile links." (146)
- Privacy: "Privacy Policy - Everyday Calculators" (37); "How Everyday Calculators handles your data: calculations stay in your browser, settings in localStorage, and analytics only after you agree to it." (146)
- Cookies: "Cookie Policy - Everyday Calculators" (36); "Every cookie and localStorage key Everyday Calculators uses, what each is for, how long it lasts and how to clear it from your browser today." (141)
- Sponsors: "Sponsor Everyday Calculators" (28); "Put your brand beside free everyday calculators used for ages, dates, units and money questions. See the five sponsor slots and how to ask for one." (147)

### Blog outlines

1. Slug `working-days-pakistan-holidays`. Angle: an HR clerk counting a 30-working-day notice period across Eid, and why the end date moved by two days. Sections: what counts as a working day; Friday half days and Saturday offices; how Eid dates are estimated and why they shift; a numbered walk-through with the Days between dates tool; common mistakes (including the end date, forgetting provincial holidays); FAQ. Links: days between dates, Hijri converter, event countdown, sister salarycalc. Verify first: the current year's federal holiday notification and the Ruet-e-Hilal announcements used in the example.
2. Slug `maund-to-kg-which-maund`. Angle: a farmer's son in Sahiwal comparing a mandi rate quoted per 40 kg with an old record in standard maund. Sections: where the 37.3242 kg figure comes from; the 40 kg market maund; seer, chhatank and tola; converting a price per maund to per kg with a worked example; common mistakes; FAQ. Links: local units converter, unit converter, percentage calculator, sister farmcalc. Verify first: the historical definition source for the standard maund and current mandi usage, cited by name.

## 9. Quality bar: not vibe coded

**Writing.**
- No em dashes or en dashes anywhere, including `site.config.ts` h1 values (three currently contain one and must be fixed).
- None of the banned phrases from `docs/PROJECT_RULES.md` ("unlock", "seamless", "elevate", "delve", "robust", "in today's fast-paced world" and the rest).
- No fake testimonials, user counts or "trusted by" lines.
- Examples use real places and situations: Lahore, Multan, Sahiwal, Karachi; a CNIC renewal, a mandi rate, a wedding in December, a CSS age limit. Every example result in copy is produced by the tool and tested.
- Every approximate figure (heartbeats, Japan ring sizes, Eid dates) says it is approximate in the sentence where it appears.

**Design.**
- No gradient hero, no emoji icons, no stock illustrations, no lorem ipsum.
- No default component-library look: custom chips, cards and inputs from the tokens in section 5.
- 4 px base spacing scale (4, 8, 12, 16, 24, 32, 48).
- Real empty states that say what to enter, with the example one tap away.

**Code.**
- TypeScript strict; no `any` without a comment.
- Pure functions in `lib/` (`datetools`, `unitdesk`) with tests that use worked examples: 29 February birthdays, 31 January plus one month, overnight shifts, swapped dates, 0 and negative inputs, very large values, locale decimal commas.
- No dead code: the unused cooking and pans modules are either shipped or removed.
- `scripts/check-bundle.mjs` passes for every route.

**Accuracy.**
- Every formula has a test and a source comment (ISO 8653 for EU ring sizes, ISO/IEC 7810 for the card width, the exact SI factors).
- Holidays, eligibility age presets and any vaccination schedule live in dated data files with a "last checked" date displayed on the page. Nothing that changes year to year is hard-coded inside components.

## 10. Definition of done

- [ ] Event countdown, tip calculator, stopwatch, baby age and step goal planner built, tested and set `ready: true` with h1, intro, keywords, related and lastModified.
- [ ] Upgrades applied to all 11 finished tools, including the storage key migration to `dailycalc:`.
- [ ] Dashes removed from `site.config.ts`; `site.theme.accent` set to #FB7185.
- [ ] English plus `es`, `pt`, `fr`, `de`, `ru`, `ar`, `ur`, `hi`, `id`, `zh` published with 0 missing keys and native review.
- [ ] RTL checked on `ar` and `ur` at 360 px and 1280 px.
- [ ] Titles, descriptions, H1s, intros, steps, FAQs and related links in place for every tool and site page.
- [ ] JSON-LD validated; hreflang and sitemap alternates correct; coming-soon pages noindex.
- [ ] Baloo 2 and Open Sans loaded through `next/font`; Inter and Poppins removed; tokens in `theme.css`.
- [ ] Logo files in `public/brand/` and icons in `app/`.
- [ ] Keyboard-only and screen reader pass on every tool; contrast pairs as measured in section 5.
- [ ] `npm test`, typecheck, build and the bundle check pass.
- [ ] Lighthouse 95+ in all categories on home and three tool routes.
- [ ] About, contact, privacy, cookie policy, terms, disclaimer and sponsors pages live; sponsor list on every tool page.
- [ ] Two blog posts published with verified facts.
- [ ] Deployed to https://toolvanta-dailycalc.netlify.app and checked by hand on a phone.
