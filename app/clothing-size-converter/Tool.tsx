"use client";

import { useState } from "react";
import { DataTable, Field, Results, useNumber } from "#shared/ui";
import { clothing, findShoe, shoeSystems, shoeTables, usKidsLabel, type ShoeSystem } from "../../lib/unitdesk/size-convert/sizes";

type Group = keyof typeof shoeTables;

export function Tool() {
  const [group, setGroup] = useState<Group>("men");
  const [system, setSystem] = useState<ShoeSystem>("US");
  const size = useNumber(9);

  const us = (n: number) => (group === "kids" ? usKidsLabel(n) : String(n));
  const ok = Number.isFinite(size.value) && size.value > 0;
  const hit = ok ? findShoe(group, system, size.value) : null;
  const cloth = clothing[group];

  return (
    <div>
      <h2>Shoe size</h2>
      <div className="tk-fields">
        <Field label="Who">
          <select value={group} onChange={(e) => setGroup(e.target.value as Group)}>
            {Object.entries(shoeTables).map(([id, t]) => (
              <option key={id} value={id}>
                {t.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Size system">
          <select value={system} onChange={(e) => setSystem(e.target.value as ShoeSystem)}>
            {shoeSystems.map((s) => (
              <option key={s} value={s}>
                {s === "cm" ? "Foot length (cm)" : s}
              </option>
            ))}
          </select>
        </Field>
        {group === "kids" && system === "US" ? (
          <Field label="Size">
            <select value={String(size.value)} onChange={(e) => size.set(Number(e.target.value))}>
              {shoeTables.kids.rows.map((r) => (
                <option key={r[0]} value={r[0]}>
                  {usKidsLabel(r[0])}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <Field label="Size">
            <input {...size.props} min={0} />
          </Field>
        )}
      </div>

      {!ok && <p className="tk-error">Enter a size.</p>}
      {hit && (
        <Results
          items={[
            { label: "US", value: us(hit.row[0]), main: true, hint: hit.exact ? undefined : "Nearest size in the chart" },
            { label: "UK", value: String(hit.row[1]) },
            { label: "EU", value: String(hit.row[2]) },
            { label: "Foot length", value: `${hit.row[3]} cm` },
          ]}
        />
      )}
      <DataTable
        columns={["US", "UK", "EU", "Foot (cm)"]}
        rows={shoeTables[group].rows.map((r) => [us(r[0]), r[1], r[2], r[3]])}
        caption={`${shoeTables[group].name} shoe sizes`}
      />

      <h2>Clothing size</h2>
      <DataTable columns={cloth.columns} rows={cloth.rows} caption={cloth.name} />
      <p className="tk-muted">
        Sizes are approximate: brands and countries cut differently. For shoes, measure your foot length and compare with
        the brand&apos;s own chart when you can.
      </p>
    </div>
  );
}
