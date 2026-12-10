"use client";

import { useState } from "react";
import { formatNumber as f } from "#shared/core";
import { Field, Results } from "#shared/ui";
import { ringDiameter, ringSizes, ukToIndex, type RingSystem } from "../../lib/unitdesk/size-convert/sizes";

const systems: { id: RingSystem; name: string }[] = [
  { id: "US", name: "US / Canada" },
  { id: "UK", name: "UK / Australia (letter)" },
  { id: "EU", name: "EU / ISO" },
  { id: "JP", name: "Japan" },
  { id: "diameter", name: "Inner diameter (mm)" },
  { id: "circumference", name: "Inner circumference (mm)" },
];

export function Tool() {
  const [system, setSystem] = useState<RingSystem>("US");
  const [text, setText] = useState("7");

  const value = system === "UK" ? ukToIndex(text) : text.trim() === "" ? NaN : Number(text);
  const d = ringDiameter(system, value);
  const ok = Number.isFinite(d) && d > 10 && d < 30;
  const s = ringSizes(d);

  return (
    <div>
      <div className="tk-fields">
        <Field label="I know my size in">
          <select value={system} onChange={(e) => setSystem(e.target.value as RingSystem)}>
            {systems.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Size" hint={system === "UK" ? "A letter, e.g. N or N 1/2" : undefined}>
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </div>

      {!ok && <p className="tk-error">Enter a ring size (inner diameter between 10 and 30 mm).</p>}
      {ok && (
        <Results
          items={[
            { label: "US", value: f(s.us), main: true },
            { label: "UK / AU", value: s.uk },
            { label: "EU / ISO", value: f(s.eu, 1) },
            { label: "Japan", value: String(s.jp) },
            { label: "Inner diameter", value: `${f(s.diameter, 2)} mm` },
            { label: "Inner circumference", value: `${f(s.circumference, 1)} mm` },
          ]}
        />
      )}
      <p className="tk-muted">
        Approximate: jewellers&apos; charts differ slightly, especially for Japanese and UK sizes. To measure, wrap a strip
        of paper around your finger and enter the length as the inner circumference.
      </p>
    </div>
  );
}
