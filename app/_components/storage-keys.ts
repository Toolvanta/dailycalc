/**
 * One-time migration of saved settings to the dailycalc: prefix (README section 3).
 * Runs as a tiny inline script in <head>, before any tool reads localStorage, so it
 * costs no JS chunk. Old keys are copied only when the new key is empty, then removed.
 */
export const LEGACY_KEYS: Record<string, string> = {
  "dt-wd-weekend": "dailycalc:days:weekend",
  "dt-wd-halfdays": "dailycalc:days:halfdays",
  "dt-wd-holidays": "dailycalc:days:holidays",
  "dt-age-dob": "dailycalc:age:dob",
  "dt-age-feb29": "dailycalc:age:feb29",
  "dt-hijri-cal": "dailycalc:hijri:calendar",
  "dt-hijri-adj": "dailycalc:hijri:adjust",
  "dt-hijri-lang": "dailycalc:hijri:lang",
  "dt-add-sub-history": "dailycalc:hours:history",
  "unit-swap:sdt:prefs:v1": "dailycalc:sdt:prefs",
  "unit-swap:sdt:history:v1": "dailycalc:sdt:history",
  "unit-swap:all-units:prefs:v1": "dailycalc:units:prefs",
  "unit-swap:all-units:pins:v1": "dailycalc:units:pins",
  "unit-swap:all-units:history:v1": "dailycalc:units:history",
};

export const MIGRATE_SCRIPT = `try{var m=${JSON.stringify(LEGACY_KEYS)},s=localStorage;for(var k in m){var v=s.getItem(k);if(v!==null){if(s.getItem(m[k])===null)s.setItem(m[k],v);s.removeItem(k);}}}catch(e){}`;
