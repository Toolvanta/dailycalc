"use client";

import { useState } from "react";
import { Field } from "#shared/ui";
import { MARKET_MAUND_KG, maundUnits, STANDARD_MAUND_KG } from "../../lib/unitdesk/local";
import { UnitConverter } from "../_components/UnitConverter";

export function Tool() {
  const [maund, setMaund] = useState(STANDARD_MAUND_KG);

  return (
    <div>
      <UnitConverter
        units={maundUnits(maund)}
        from="maund"
        to="kg"
        extraFields={
          <Field label="1 maund =">
            <select value={maund} onChange={(e) => setMaund(Number(e.target.value))}>
              <option value={STANDARD_MAUND_KG}>37.3242 kg (standard)</option>
              <option value={MARKET_MAUND_KG}>40 kg (market maund)</option>
            </select>
          </Field>
        }
      />
      <p className="tk-muted">
        Standard maund = 40 seer = 37.3242 kg, so 1 seer ≈ 0.9331 kg and 1 chhatank = 1/16 seer. Many grain and produce
        markets in Pakistan now quote a rounded 40 kg maund; pick the one your trader uses.
      </p>
    </div>
  );
}
