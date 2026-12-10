"use client";

import { useRef, useState } from "react";
import {
  CopyButton,
  DataTable,
  Field,
  ResultCard,
  ShareLinkButton,
  Tabs,
  useClipboard,
  useHistory,
  useHotkeys,
  useLocalState,
  useUrlState,
} from "#shared/ui";
import {
  categories,
  category,
  convert,
  convertColumn,
  defaultTargetFor,
  describeConversion,
  fmt,
  fmtPlain,
  formatMixedLength,
  formatMixedMass,
  parseFlexibleNumber,
  parseMixedLength,
  parseMixedMass,
  searchUnits,
  unit,
  validateCategoryValue,
  type PrecisionMode,
} from "../../lib/unitdesk/unit-swap/units";
import { POPULAR_PAIRS } from "../../lib/unitdesk/unit-swap/pairs";

type PinnedPair = {
  id: string;
  catId: string;
  from: string;
  to: string;
  label: string;
};

type SavedConversion = {
  catId: string;
  catName: string;
  fromId: string;
  toId: string;
  inputStr: string;
  outputStr: string;
};

type Prefs = {
  cat: string;
  from: string;
  to: string;
  v: string;
  p: string;
};

const DEFAULT_PREFS: Prefs = {
  cat: "length",
  from: "m",
  to: "ft",
  v: "1",
  p: "auto",
};

const STARTER_PINS: PinnedPair[] = [
  { id: "length:cm:in", catId: "length", from: "cm", to: "in", label: "cm → in" },
  { id: "mass:kg:lb", catId: "mass", from: "kg", to: "lb", label: "kg → lb" },
  { id: "temperature:c:f", catId: "temperature", from: "c", to: "f", label: "°C → °F" },
  { id: "speed:kmh:mph", catId: "speed", from: "kmh", to: "mph", label: "km/h → mph" },
];

function parsePrecision(p: string): PrecisionMode {
  if (p === "2") return 2;
  if (p === "4") return 4;
  if (p === "6") return 6;
  if (p === "10") return 10;
  return "auto";
}

export function Tool() {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { copy, copied } = useClipboard();

  const [urlState, setUrlState] = useUrlState({ cat: "", from: "", to: "", v: "", p: "" });
  const [prefs, setPrefs] = useLocalState<Prefs>("unit-swap:all-units:prefs:v1", DEFAULT_PREFS);
  const [pins, setPins] = useLocalState<PinnedPair[]>("unit-swap:all-units:pins:v1", STARTER_PINS);
  const history = useHistory<SavedConversion>("unit-swap:all-units:history:v1", 15);

  const [searchQuery, setSearchQuery] = useState("");
  const [editSide, setEditSide] = useState<"from" | "to">("from");
  const [toRawText, setToRawText] = useState("");
  const [batchInput, setBatchInput] = useState("1\n5\n10\n25.5\n100");
  const [mixedLengthInput, setMixedLengthInput] = useState(`5'11"`);
  const [mixedMassInput, setMixedMassInput] = useState("11 st 4 lb");

  const catId = urlState.cat || prefs.cat;
  const cat = category(catId);
  const fromUnit = unit(cat, urlState.from || prefs.from);
  const toUnit = unit(cat, urlState.to || prefs.to);
  const precisionStr = urlState.p || prefs.p;
  const precision = parsePrecision(precisionStr);
  const fromRawText = urlState.v || prefs.v;

  const updateSelection = (patch: Partial<Prefs>) => {
    const next: Prefs = {
      cat: patch.cat ?? cat.id,
      from: patch.from ?? fromUnit.id,
      to: patch.to ?? toUnit.id,
      v: patch.v ?? fromRawText,
      p: patch.p ?? precisionStr,
    };
    setPrefs(next);
    setUrlState(next);
  };

  // Compute bidirectional values
  const fromNum = parseFlexibleNumber(fromRawText);
  const toNum = parseFlexibleNumber(toRawText);

  const activeInputNum = editSide === "from" ? fromNum : toNum;
  const activeUnit = editSide === "from" ? fromUnit : toUnit;
  const validationError = validateCategoryValue(cat.id, activeUnit.id, activeInputNum);
  const isOk = validationError === null;

  const baseValue = isOk ? activeUnit.toBase(activeInputNum) : NaN;
  const computedFromNum = isOk ? (editSide === "from" ? fromNum : fromUnit.fromBase(baseValue)) : NaN;
  const computedToNum = isOk ? (editSide === "to" ? toNum : toUnit.fromBase(baseValue)) : NaN;

  const displayFromInput = editSide === "from" ? fromRawText : isOk ? fmtPlain(computedFromNum, precision) : "";
  const displayToInput = editSide === "to" ? toRawText : isOk ? fmtPlain(computedToNum, precision) : "";

  const plainOutput = isOk ? fmtPlain(computedToNum, precision) : "";
  const formattedOutput = isOk ? fmt(computedToNum, precision) : "—";
  const outputWithUnit = isOk ? `${formattedOutput} ${toUnit.symbol}` : "";

  const handleFromChange = (raw: string) => {
    setEditSide("from");
    updateSelection({ v: raw });
  };

  const handleToChange = (raw: string) => {
    setEditSide("to");
    setToRawText(raw);
    const parsed = parseFlexibleNumber(raw);
    if (validateCategoryValue(cat.id, toUnit.id, parsed) === null) {
      const convertedBack = fromUnit.fromBase(toUnit.toBase(parsed));
      updateSelection({ v: fmtPlain(convertedBack, precision) });
    }
  };

  const pickCategory = (nextCatId: string) => {
    const nextCat = category(nextCatId);
    const nextFrom = nextCat.units[0].id;
    const nextTo = nextCat.units[1]?.id ?? nextCat.units[0].id;
    setEditSide("from");
    updateSelection({ cat: nextCat.id, from: nextFrom, to: nextTo });
  };

  const swapUnits = () => {
    setEditSide("from");
    updateSelection({ from: toUnit.id, to: fromUnit.id });
  };

  const applyPair = (nextCatId: string, nextFrom: string, nextTo: string, sample?: number) => {
    setEditSide("from");
    updateSelection({
      cat: nextCatId,
      from: nextFrom,
      to: nextTo,
      v: sample !== undefined ? String(sample) : fromRawText,
    });
  };

  const searchHits = searchUnits(searchQuery, 8);

  const pickSearchHit = (hitCategoryId: string, hitUnitId: string) => {
    const target = defaultTargetFor(hitCategoryId, hitUnitId);
    setEditSide("from");
    updateSelection({ cat: hitCategoryId, from: hitUnitId, to: target });
    setSearchQuery("");
  };

  const currentPinId = `${cat.id}:${fromUnit.id}:${toUnit.id}`;
  const isPinned = pins.some((p) => p.id === currentPinId);

  const togglePin = () => {
    if (isPinned) {
      setPins((prev) => prev.filter((p) => p.id !== currentPinId));
    } else {
      const nextPin: PinnedPair = {
        id: currentPinId,
        catId: cat.id,
        from: fromUnit.id,
        to: toUnit.id,
        label: `${fromUnit.symbol} → ${toUnit.symbol}`,
      };
      setPins((prev) => [nextPin, ...prev].slice(0, 10));
    }
  };

  const saveToHistory = () => {
    if (!isOk) return;
    history.add({
      catId: cat.id,
      catName: cat.name,
      fromId: fromUnit.id,
      toId: toUnit.id,
      inputStr: `${fmt(computedFromNum, precision)} ${fromUnit.symbol}`,
      outputStr: `${formattedOutput} ${toUnit.symbol}`,
    });
  };

  useHotkeys([
    {
      key: "/",
      handler: () => {
        searchInputRef.current?.focus();
      },
    },
    {
      key: "s",
      handler: () => swapUnits(),
    },
    {
      key: "c",
      handler: () => {
        if (plainOutput) void copy(plainOutput);
      },
    },
  ]);

  const explanation = describeConversion(cat.id, fromUnit.id, toUnit.id);

  const batchRows = convertColumn(batchInput, cat.id, fromUnit.id, toUnit.id, precision);

  const batchColumnText = batchRows
    .map((r) => (r.output !== null ? fmtPlain(r.output, precision) : r.error ?? "—"))
    .join("\n");

  const parsedMixedM = parseMixedLength(mixedLengthInput);
  const parsedMixedKg = parseMixedMass(mixedMassInput);

  return (
    <div className="us-stack">
      {/* Search + Quick Pinned Chips */}
      <div className="us-box">
        <div className="us-two-col">
          <Field
            label="Find any unit"
            hint="Type ft, feet, pies, psi, kWh, bar, carat... (shortcut: /)"
          >
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              placeholder="Search 130+ units & aliases..."
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Field>
          <div>
            <p className="us-box-title">Pinned pairs</p>
            <div className="us-chips" aria-label="Pinned conversion pairs">
              {pins.map((pin) => {
                const active = pin.catId === cat.id && pin.from === fromUnit.id && pin.to === toUnit.id;
                return (
                  <span key={pin.id} className={active ? "us-chip is-active" : "us-chip"}>
                    <button
                      type="button"
                      style={{ border: 0, background: "transparent", color: "inherit", font: "inherit", cursor: "pointer", padding: 0 }}
                      onClick={() => applyPair(pin.catId, pin.from, pin.to)}
                    >
                      {pin.label}
                    </button>
                    <button
                      type="button"
                      className="us-chip-remove"
                      aria-label={`Remove ${pin.label}`}
                      onClick={() => setPins((prev) => prev.filter((p) => p.id !== pin.id))}
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
        {searchHits.length > 0 && (
          <div className="us-search-list" role="listbox" aria-label="Unit search results">
            {searchHits.map((hit) => (
              <button
                key={`${hit.categoryId}:${hit.unitId}`}
                type="button"
                className="us-search-item"
                onClick={() => pickSearchHit(hit.categoryId, hit.unitId)}
              >
                <span>
                  <strong>{hit.unitName}</strong>
                </span>
                <span className="us-badge">{hit.categoryName}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Category & Precision */}
      <div className="tk-fields" style={{ margin: 0 }}>
        <Field label="Category">
          <select value={cat.id} onChange={(e) => pickCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.units.length})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Significant figures" hint="Auto uses up to 6–8 decimals cleanly">
          <select value={precisionStr} onChange={(e) => updateSelection({ p: e.target.value })}>
            <option value="auto">Auto</option>
            <option value="2">2 sig figs</option>
            <option value="4">4 sig figs</option>
            <option value="6">6 sig figs</option>
            <option value="10">10 sig figs</option>
          </select>
        </Field>
      </div>

      {/* Bidirectional Converter */}
      <div className="us-two-col">
        <div className="us-box us-stack">
          <Field label={`From (${fromUnit.symbol})`} hint="Edit either box — accepts 1,234.5, 1 234,5 or 1e-9">
            <input
              type="text"
              inputMode="decimal"
              value={displayFromInput}
              onChange={(e) => handleFromChange(e.target.value)}
              aria-label="From value"
            />
          </Field>
          <Field label="From unit">
            <select
              value={fromUnit.id}
              onChange={(e) => {
                setEditSide("from");
                updateSelection({ from: e.target.value });
              }}
            >
              {cat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="us-box us-stack">
          <Field label={`To (${toUnit.symbol})`} hint="Type here to convert backwards">
            <input
              type="text"
              inputMode="decimal"
              value={displayToInput}
              onChange={(e) => handleToChange(e.target.value)}
              aria-label="To value"
            />
          </Field>
          <Field label="To unit">
            <select
              value={toUnit.id}
              onChange={(e) => {
                setEditSide("from");
                updateSelection({ to: e.target.value });
              }}
            >
              {cat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="us-between">
        <div className="tk-actions">
          <button className="tk-btn tk-btn-ghost tk-btn-sm" type="button" onClick={swapUnits}>
            Swap units (S)
          </button>
          <button
            className="tk-btn tk-btn-ghost tk-btn-sm"
            type="button"
            disabled={!plainOutput}
            onClick={() => void copy(plainOutput)}
          >
            {copied ? "Copied!" : "Copy number (C)"}
          </button>
          {outputWithUnit && <CopyButton text={outputWithUnit} label="Copy with unit" />}
          <button className="tk-btn tk-btn-ghost tk-btn-sm" type="button" onClick={togglePin}>
            {isPinned ? "Unpin pair" : "Pin pair"}
          </button>
          <button className="tk-btn tk-btn-ghost tk-btn-sm" type="button" disabled={!isOk} onClick={saveToHistory}>
            Save to history
          </button>
          <ShareLinkButton />
        </div>
        <span className="tk-muted" style={{ fontSize: "13px" }}>
          Shortcuts: <span className="us-kbd">/</span> search · <span className="us-kbd">S</span> swap ·{" "}
          <span className="us-kbd">C</span> copy
        </span>
      </div>

      {/* Validation or Primary Result */}
      {validationError && (
        <p className="tk-error" role="alert">
          {validationError}
        </p>
      )}

      {isOk && (
        <div className="us-two-col">
          <ResultCard
            main
            label={`${fromUnit.symbol} → ${toUnit.symbol}`}
            value={`${formattedOutput} ${toUnit.symbol}`}
            hint={`${fmt(computedFromNum, precision)} ${fromUnit.symbol} = ${formattedOutput} ${toUnit.symbol}`}
            copyText={plainOutput}
          />
          <ResultCard
            label="Exact factor & formula"
            value={explanation.forward}
            hint={`${explanation.formula} · Inverse: ${explanation.inverse}`}
          />
        </div>
      )}

      {/* Mixed-unit readout when in Length or Mass */}
      {isOk && cat.id === "length" && (
        <p className="tk-muted">
          <strong>Feet &amp; inches breakdown:</strong> {formatMixedLength(baseValue)}
        </p>
      )}
      {isOk && cat.id === "mass" && (
        <p className="tk-muted">
          <strong>Stones &amp; pounds breakdown:</strong> {formatMixedMass(baseValue)}
        </p>
      )}
      {cat.id === "fuel" && (
        <p className="tk-muted">
          L/100km is the inverse of km/L and mpg: lower L/100km means better fuel economy.
        </p>
      )}

      {/* Popular quick-jump chips */}
      <div>
        <p className="us-box-title">Popular conversions</p>
        <div className="us-chips">
          {POPULAR_PAIRS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="us-chip"
              onClick={() => applyPair(p.catId, p.from, p.to, p.sample)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs: All Units, Batch Column, Mixed Units, History */}
      <Tabs
        label="Converter modes"
        items={[
          {
            id: "table",
            label: `All ${cat.name} units (${cat.units.length})`,
            content: isOk ? (
              <DataTable
                columns={["Unit", "Symbol", "Value"]}
                rows={cat.units.map((u) => [u.name, u.symbol, fmt(u.fromBase(baseValue), precision)])}
                csvName={`${cat.id}-conversions.csv`}
              />
            ) : (
              <p className="tk-muted">Enter a valid value above to populate all units in {cat.name}.</p>
            ),
          },
          {
            id: "batch",
            label: "Batch / Multi-value",
            content: (
              <div className="us-stack">
                <p className="tk-muted">
                  Paste one number per line to convert from <strong>{fromUnit.name}</strong> to{" "}
                  <strong>{toUnit.name}</strong>.
                </p>
                <div className="us-two-col">
                  <label className="tk-field">
                    <span className="tk-field-label">Input column ({fromUnit.symbol})</span>
                    <textarea
                      className="us-textarea"
                      value={batchInput}
                      onChange={(e) => setBatchInput(e.target.value)}
                      placeholder="1&#10;2.5&#10;10"
                    />
                  </label>
                  <div className="us-stack">
                    <div className="us-between">
                      <span className="tk-field-label">Converted column ({toUnit.symbol})</span>
                      <CopyButton text={batchColumnText} label="Copy column" />
                    </div>
                    <DataTable
                      columns={[`Input (${fromUnit.symbol})`, `Output (${toUnit.symbol})`]}
                      rows={batchRows.map((r) => [r.raw, r.error ? `Error: ${r.error}` : r.formatted])}
                      csvName={`${fromUnit.id}-to-${toUnit.id}-batch.csv`}
                    />
                  </div>
                </div>
              </div>
            ),
          },
          {
            id: "mixed",
            label: "Mixed Units (ft/in & st/lb)",
            content: (
              <div className="us-two-col">
                <div className="us-box us-stack">
                  <Field
                    label="Height / Length (ft & in)"
                    hint={`Accepts 5'11", 5 ft 11 in, 1 yd 2 ft`}
                  >
                    <input
                      type="text"
                      value={mixedLengthInput}
                      onChange={(e) => setMixedLengthInput(e.target.value)}
                    />
                  </Field>
                  {Number.isFinite(parsedMixedM) ? (
                    <div className="us-stack">
                      <ResultCard
                        main
                        label="Centimetres & Metres"
                        value={`${fmt(parsedMixedM * 100, 5)} cm (${fmt(parsedMixedM, 5)} m)`}
                        copyText={fmtPlain(parsedMixedM * 100, 5)}
                      />
                      <p className="tk-muted">{formatMixedLength(parsedMixedM)}</p>
                    </div>
                  ) : (
                    <p className="tk-error">Enter a mixed length such as 5&apos;11&quot; or 5 ft 11 in.</p>
                  )}
                </div>

                <div className="us-box us-stack">
                  <Field label="Body / Parcel Weight (st & lb)" hint="Accepts 11 st 4 lb, 11st 4lb, 2 lb 8 oz">
                    <input
                      type="text"
                      value={mixedMassInput}
                      onChange={(e) => setMixedMassInput(e.target.value)}
                    />
                  </Field>
                  {Number.isFinite(parsedMixedKg) ? (
                    <div className="us-stack">
                      <ResultCard
                        main
                        label="Kilograms & Pounds"
                        value={`${fmt(parsedMixedKg, 5)} kg (${fmt(convert("mass", parsedMixedKg, "kg", "lb"), 5)} lb)`}
                        copyText={fmtPlain(parsedMixedKg, 5)}
                      />
                      <p className="tk-muted">{formatMixedMass(parsedMixedKg)}</p>
                    </div>
                  ) : (
                    <p className="tk-error">Enter a mixed mass such as 11 st 4 lb or 2 lb 8 oz.</p>
                  )}
                </div>
              </div>
            ),
          },
          {
            id: "history",
            label: `History (${history.items.length})`,
            content: (
              <div className="us-stack">
                {history.items.length === 0 ? (
                  <p className="tk-muted">
                    No saved conversions yet. Click &quot;Save to history&quot; above to keep conversions for quick recall.
                  </p>
                ) : (
                  <>
                    <div className="us-between">
                      <span className="tk-muted">Saved locally in your browser</span>
                      <button className="tk-btn tk-btn-ghost tk-btn-sm" type="button" onClick={history.clear}>
                        Clear history
                      </button>
                    </div>
                    <ul className="tk-list">
                      {history.items.map((item) => (
                        <li key={item.id} className="is-done">
                          <span className="tk-name">
                            {item.data.inputStr} = {item.data.outputStr}
                          </span>
                          <span className="us-badge">{item.data.catName}</span>
                          <button
                            type="button"
                            className="tk-btn tk-btn-ghost tk-btn-sm"
                            onClick={() =>
                              applyPair(
                                item.data.catId,
                                item.data.fromId,
                                item.data.toId,
                                parseFlexibleNumber(item.data.inputStr.split(" ")[0]),
                              )
                            }
                          >
                            Load
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
