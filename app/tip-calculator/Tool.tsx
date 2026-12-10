"use client";

import { useEffect, useState } from "react";
import { safeStorage } from "#shared/core";
import { useLocalState } from "#shared/ui";
import { computeTip, computeUneven, parseAmount, settle, type Diner, type Rounding } from "../../lib/money/tip";
import { SunBand } from "../_components/SunBand";

const CURRENCIES = ["PKR", "INR", "AED", "SAR", "GBP", "USD", "EUR", "IDR", "BRL", "RUB", "CNY"] as const;
type Currency = (typeof CURRENCIES)[number];
const TIP_CHIPS = [0, 5, 10, 12.5, 15, 18, 20];

type Prefs = {
  tipPercent: number;
  rounding: Rounding;
  currency: Currency;
  remember: boolean;
  bill?: string;
};

const PREFS_KEY = "dailycalc:tip:prefs";

type Form = {
  bill: string;
  tipMode: "percent" | "fixed";
  tipPercent: number;
  custom: string;
  tipFixed: string;
  tax: string;
  preTax: boolean;
  people: number;
  rounding: Rounding;
  currency: Currency;
};

const EXAMPLE: Form = {
  bill: "4,500",
  tipMode: "percent",
  tipPercent: 10,
  custom: "",
  tipFixed: "",
  tax: "0",
  preTax: false,
  people: 1,
  rounding: "none",
  currency: "PKR",
};

const PRESETS: { label: string; form: Partial<Form>; note?: string }[] = [
  {
    label: "Dinner for 4 in Lahore",
    form: { bill: "8,600", tipPercent: 0, tipMode: "percent", people: 4, currency: "PKR", rounding: "total100" },
    note: "A service charge is already on this bill, so the tip starts at 0%. Add one if you want to.",
  },
  { label: "Coffee in London", form: { bill: "12.40", tipPercent: 12.5, tipMode: "percent", people: 1, currency: "GBP", rounding: "none" } },
  { label: "Taxi in Dubai", form: { bill: "47", tipPercent: 0, tipMode: "percent", people: 1, currency: "AED", rounding: "total10" } },
];

function useMoney(currency: Currency, locale: string) {
  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const plain = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return {
    money: (minor: number) => fmt.format(minor / 100),
    num: (minor: number) => plain.format(minor / 100),
  };
}

export function Tool({ locale = "en", defaultCurrency = "PKR" }: { locale?: string; defaultCurrency?: Currency }) {
  const [prefs, setPrefs] = useLocalState<Prefs | null>(PREFS_KEY, null);
  const [form, setForm] = useState<Form>({ ...EXAMPLE, currency: defaultCurrency });
  const [note, setNote] = useState<string>("");
  const [loaded, setLoaded] = useState(false);
  const decimalComma = /^(de|es|pt|id|fr|ru)/.test(locale);

  // Apply saved preferences (and a remembered bill) once, after hydration; a share link wins over both.
  useEffect(() => {
    if (loaded) return;
    setLoaded(true);
    const q = new URLSearchParams(window.location.search);
    if (q.has("bill")) {
      const cur = q.get("cur") as Currency;
      setForm((f) => ({
        ...f,
        bill: q.get("bill") ?? f.bill,
        tipPercent: Number(q.get("tip") ?? f.tipPercent),
        people: Math.min(50, Math.max(1, Number(q.get("people") ?? 1))),
        tax: q.get("tax") ?? f.tax,
        preTax: q.get("pre") === "1",
        rounding: (q.get("round") as Rounding) ?? f.rounding,
        currency: CURRENCIES.includes(cur) ? cur : f.currency,
      }));
      return;
    }
    if (prefs) {
      setForm((f) => ({
        ...f,
        tipPercent: prefs.tipPercent,
        rounding: prefs.rounding,
        currency: prefs.currency ?? f.currency,
        bill: prefs.remember && prefs.bill ? prefs.bill : f.bill,
      }));
    }
  }, [loaded, prefs]);

  const set = (patch: Partial<Form>) => {
    setForm((f) => {
      const next = { ...f, ...patch };
      setPrefs((p) => ({
        tipPercent: next.tipPercent,
        rounding: next.rounding,
        currency: next.currency,
        remember: p?.remember ?? false,
        ...(p?.remember ? { bill: next.bill } : {}),
      }));
      return next;
    });
  };

  const billNum = parseAmount(form.bill, decimalComma);
  const taxNum = parseAmount(form.tax || "0", decimalComma);
  const customNum = parseAmount(form.custom, decimalComma);
  const fixedNum = parseAmount(form.tipFixed, decimalComma);
  const tipPercent = form.custom !== "" && Number.isFinite(customNum) ? customNum : form.tipPercent;

  let billError = "";
  if (form.bill.trim() === "") billError = "";
  else if (!Number.isFinite(billNum)) billError = "Enter the bill as a number, for example 4,500 or 4500.50.";
  else if (billNum < 0) billError = "The bill cannot be negative.";
  else if (billNum > 10_000_000) billError = "Enter a bill of 10,000,000 or less.";
  const customError = form.custom !== "" && (!Number.isFinite(customNum) || customNum < 0 || customNum > 100) ? "Enter a tip between 0 and 100%." : "";

  const r = computeTip({
    bill: Number.isFinite(billNum) ? billNum : 0,
    tipMode: form.tipMode,
    tipPercent: Math.min(100, Math.max(0, tipPercent)),
    tipFixed: Number.isFinite(fixedNum) ? fixedNum : 0,
    taxPercent: Number.isFinite(taxNum) ? taxNum : 0,
    tipOnPreTax: form.preTax,
    people: form.people,
    rounding: form.rounding,
  });
  const { money, num } = useMoney(form.currency, locale);
  const hasBill = !billError && r.bill > 0;
  const each = r.roundedShares[r.roundedShares.length - 1] ?? 0;
  const working = hasBill
    ? (form.tipMode === "fixed"
        ? `Fixed tip ${num(r.tip)}, total ${num(r.total)}`
        : `${num(r.tipBase)} x ${tipPercent}% = ${num(r.tip)} tip, total ${num(r.total)}`) +
      (form.people > 1 ? `, ${num(r.shares[r.shares.length - 1])} each for ${form.people} people.` : ".")
    : "";

  // Uneven split
  const [uneven, setUneven] = useState(false);
  const [diners, setDiners] = useState<{ name: string; ordered: string }[]>([
    { name: "Ali", ordered: "1,200" },
    { name: "Sara", ordered: "800" },
  ]);
  const [shared, setShared] = useState("400");
  const [payer, setPayer] = useState(-1);
  const un = computeUneven({
    diners: diners.map((d): Diner => ({ name: d.name, ordered: parseAmount(d.ordered, decimalComma) || 0 })),
    shared: parseAmount(shared, decimalComma) || 0,
    taxPercent: Number.isFinite(taxNum) ? taxNum : 0,
    tipPercent: Math.min(100, Math.max(0, tipPercent)),
    tipOnPreTax: form.preTax,
  });
  const settlement = payer >= 0 ? settle(un.rows, payer) : [];

  const summary = hasBill
    ? [
        `Bill: ${money(r.bill)}`,
        `Tip: ${money(r.tip)}`,
        `Total: ${money(r.total)}`,
        form.people > 1 ? `Each (${form.people} people): ${money(r.shares[r.shares.length - 1])}` : "",
        r.roundingExtra > 0 ? `Rounded total: ${money(r.roundedTotal)} (extra ${money(r.roundingExtra)})` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const share = () => {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("bill", form.bill);
    url.searchParams.set("tip", String(tipPercent));
    url.searchParams.set("people", String(form.people));
    if (form.tax !== "0") url.searchParams.set("tax", form.tax);
    if (form.preTax) url.searchParams.set("pre", "1");
    if (form.rounding !== "none") url.searchParams.set("round", form.rounding);
    url.searchParams.set("cur", form.currency);
    void navigator.clipboard?.writeText(url.toString());
    setNote("Share link copied. It contains the bill amount because you asked for it.");
  };

  return (
    <div className="tip">
      <div className="dc-card">
        <div className="dc-grid">
          <label className="tk-field">
            <span className="tk-field-label">Bill amount</span>
            <span className="tk-field-control has-unit">
              <input
                inputMode="decimal"
                autoComplete="off"
                value={form.bill}
                onChange={(e) => set({ bill: e.target.value })}
                aria-invalid={Boolean(billError)}
                aria-describedby={billError ? "tip-bill-err" : undefined}
              />
              <span className="tk-field-unit">{form.currency}</span>
            </span>
            {billError && (
              <span id="tip-bill-err" className="dc-error">
                {billError}
              </span>
            )}
          </label>
          <label className="tk-field">
            <span className="tk-field-label">People</span>
            <span className="dc-stepper">
              <button type="button" className="tk-btn tk-btn-ghost" aria-label="One person fewer" disabled={form.people <= 1} onClick={() => set({ people: Math.max(1, form.people - 1) })}>
                -
              </button>
              <input
                inputMode="numeric"
                value={form.people}
                onChange={(e) => set({ people: Math.min(50, Math.max(1, Math.floor(Number(e.target.value)) || 1)) })}
              />
              <button type="button" className="tk-btn tk-btn-ghost" aria-label="One person more" disabled={form.people >= 50} onClick={() => set({ people: Math.min(50, form.people + 1) })}>
                +
              </button>
            </span>
          </label>
        </div>

        <p className="tk-field-label" id="tip-chips-label">
          Tip
        </p>
        <div className="dc-chips" role="group" aria-labelledby="tip-chips-label">
          {TIP_CHIPS.map((p) => (
            <button
              key={p}
              type="button"
              className="dc-chip"
              aria-pressed={form.tipMode === "percent" && form.custom === "" && form.tipPercent === p}
              onClick={() => set({ tipMode: "percent", tipPercent: p, custom: "" })}
            >
              {p}%
            </button>
          ))}
        </div>
        <div className="dc-grid">
          <label className="tk-field">
            <span className="tk-field-label">Custom tip (%)</span>
            <input inputMode="decimal" placeholder="e.g. 7.5" value={form.custom} onChange={(e) => set({ custom: e.target.value, tipMode: "percent" })} />
            {customError && <span className="dc-error">{customError}</span>}
          </label>
          <label className="tk-field">
            <span className="tk-field-label">Or a fixed tip ({form.currency})</span>
            <input
              inputMode="decimal"
              placeholder="e.g. 300"
              value={form.tipFixed}
              onChange={(e) => set({ tipFixed: e.target.value, tipMode: e.target.value.trim() ? "fixed" : "percent" })}
            />
          </label>
        </div>
      </div>

      <section className="dc-result" aria-label="Result">
        <SunBand />
        {hasBill ? (
          <>
            <p className="tk-result-label">{form.people > 1 ? "Each person pays" : "Total to pay"}</p>
            <p className="dc-big dc-fade" key={each} aria-live="polite">
              <bdi>{money(form.people > 1 ? each : r.roundedTotal)}</bdi>
            </p>
            <p className="dc-working">{working}</p>
            <ul className="dc-stats">
              <li>
                <span>Tip</span>
                <strong>{money(r.tip)}</strong>
              </li>
              <li>
                <span>Total</span>
                <strong>{money(r.total)}</strong>
              </li>
              {form.people > 1 && (
                <li>
                  <span>Per person</span>
                  <strong>{money(r.shares[r.shares.length - 1])}</strong>
                </li>
              )}
              {r.roundingExtra > 0 && (
                <li>
                  <span>Extra from rounding</span>
                  <strong>{money(r.roundingExtra)}</strong>
                </li>
              )}
            </ul>
            {r.roundingExtra > 0 && (
              <p className="tk-muted">
                Rounded total {money(r.roundedTotal)}
                {form.people > 1 ? `, ${money(each)} each` : ""}.
              </p>
            )}
            {r.leftover > 0 && form.rounding === "none" && (
              <p className="tk-muted">
                The total does not split evenly, so the first person pays {money(r.leftover)} more: {money(r.shares[0])}.
              </p>
            )}
            {form.tax !== "0" && Number.isFinite(taxNum) && taxNum > 0 && (
              <p className="tk-muted">
                Amount before tax or service charge: {money(r.preTax)}; tax or service charge: {money(r.tax)}.
              </p>
            )}
            <div className="tk-actions dc-noprint">
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => void navigator.clipboard?.writeText(summary)}>
                Copy
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={share}>
                Share link
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => window.print()}>
                Print receipt
              </button>
            </div>
            {note && (
              <p className="tk-muted" role="status">
                {note}
              </p>
            )}
          </>
        ) : (
          <p className="dc-big-empty">Enter the bill amount to see the tip and each share.</p>
        )}
      </section>

      <div className="dc-chips" aria-label="Examples">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="dc-chip"
            onClick={() => {
              set({ ...EXAMPLE, ...p.form });
              setNote(p.note ?? "");
            }}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          className="dc-chip"
          onClick={() => {
            set({ ...EXAMPLE, currency: form.currency, bill: "" });
            setNote("");
          }}
        >
          Clear
        </button>
      </div>

      <details className="dc-card dc-options">
        <summary>More options</summary>
        <div className="dc-options-body">
          <div className="dc-grid">
            <label className="tk-field">
              <span className="tk-field-label">Tax or service charge already on the bill (%)</span>
              <input inputMode="decimal" value={form.tax} onChange={(e) => set({ tax: e.target.value })} />
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Rounding</span>
              <select value={form.rounding} onChange={(e) => set({ rounding: e.target.value as Rounding })}>
                <option value="none">No rounding</option>
                <option value="total10">Round the total up to the nearest 10</option>
                <option value="total50">Round the total up to the nearest 50</option>
                <option value="total100">Round the total up to the nearest 100</option>
                <option value="shareUp">Round each share up</option>
              </select>
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Currency</span>
              <select value={form.currency} onChange={(e) => set({ currency: e.target.value as Currency })}>
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="dc-check">
            <input type="checkbox" checked={form.preTax} onChange={(e) => set({ preTax: e.target.checked })} /> Tip on the amount
            before tax or service charge
          </label>
          <label className="dc-check">
            <input
              type="checkbox"
              checked={Boolean(prefs?.remember)}
              onChange={(e) =>
                setPrefs({
                  tipPercent: form.tipPercent,
                  rounding: form.rounding,
                  currency: form.currency,
                  remember: e.target.checked,
                  ...(e.target.checked ? { bill: form.bill } : {}),
                })
              }
            />{" "}
            Remember last bill on this device
          </label>
          <div className="tk-actions">
            <button
              type="button"
              className="tk-btn tk-btn-ghost tk-btn-sm"
              onClick={() => {
                setForm({ ...EXAMPLE, currency: defaultCurrency });
                setNote("");
              }}
            >
              Reset to example
            </button>
            <button
              type="button"
              className="tk-btn tk-btn-ghost tk-btn-sm"
              onClick={() => {
                safeStorage.remove(PREFS_KEY);
                setPrefs(null);
              }}
            >
              Clear saved data
            </button>
          </div>
          <p className="tk-muted">
            Your last tip percent, rounding and currency are kept in this browser ({PREFS_KEY}). The bill is only saved if you turn on
            Remember last bill.
          </p>
        </div>
      </details>

      <div className="dc-card">
        <label className="dc-check">
          <input type="checkbox" checked={uneven} onChange={(e) => setUneven(e.target.checked)} /> Uneven split: each person pays
          for what they ordered
        </label>
        {uneven && (
          <>
            <p className="tk-muted">
              Enter what each person ordered before tax. Shared items are split equally. The tax or service charge percent and the tip
              above are shared in proportion to each order.
            </p>
            {diners.map((d, i) => (
              <div key={i} className="dc-row">
                <label className="tk-field">
                  <span className="tk-field-label">Name</span>
                  <input value={d.name} maxLength={30} onChange={(e) => setDiners(diners.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                </label>
                <label className="tk-field">
                  <span className="tk-field-label">Ordered ({form.currency})</span>
                  <input inputMode="decimal" value={d.ordered} onChange={(e) => setDiners(diners.map((x, j) => (j === i ? { ...x, ordered: e.target.value } : x)))} />
                </label>
                <button
                  type="button"
                  className="tk-btn tk-btn-ghost tk-btn-sm"
                  aria-label={`Remove ${d.name || `person ${i + 1}`}`}
                  disabled={diners.length <= 1}
                  onClick={() => {
                    setDiners(diners.filter((_, j) => j !== i));
                    setPayer(-1);
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
            <div className="tk-actions">
              <button
                type="button"
                className="tk-btn tk-btn-ghost tk-btn-sm"
                disabled={diners.length >= 50}
                onClick={() => setDiners([...diners, { name: "", ordered: "" }])}
              >
                Add person
              </button>
            </div>
            <div className="dc-grid">
              <label className="tk-field">
                <span className="tk-field-label">Shared items ({form.currency})</span>
                <input inputMode="decimal" value={shared} onChange={(e) => setShared(e.target.value)} />
              </label>
              <label className="tk-field">
                <span className="tk-field-label">Who paid?</span>
                <select value={payer} onChange={(e) => setPayer(Number(e.target.value))}>
                  <option value={-1}>Nobody yet</option>
                  {un.rows.map((row, i) => (
                    <option key={i} value={i}>
                      {row.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="tk-table-wrap">
              <table className="tk-table">
                <thead>
                  <tr>
                    <th scope="col">Person</th>
                    <th scope="col">Food</th>
                    <th scope="col">Tax</th>
                    <th scope="col">Tip</th>
                    <th scope="col">Pays</th>
                  </tr>
                </thead>
                <tbody>
                  {un.rows.map((row, i) => (
                    <tr key={i}>
                      <th scope="row">{row.name}</th>
                      <td>{num(row.food)}</td>
                      <td>{num(row.tax)}</td>
                      <td>{num(row.tip)}</td>
                      <td>
                        <strong>{num(row.total)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Total</th>
                    <td>{num(un.food)}</td>
                    <td>{num(un.tax)}</td>
                    <td>{num(un.tip)}</td>
                    <td>
                      <strong>{money(un.total)}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            {settlement.length > 0 && (
              <ul className="tk-list">
                {settlement.map((s) => (
                  <li key={s.from}>
                    {s.from} owes {s.to} {money(s.amount)}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <p className="dc-note">
        Tipping customs differ between countries and between places in the same city. Many restaurants already add a service charge,
        so check the bill before adding a tip.
      </p>
    </div>
  );
}
