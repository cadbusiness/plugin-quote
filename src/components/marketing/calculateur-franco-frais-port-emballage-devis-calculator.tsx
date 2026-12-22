"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  EMBALLAGE_OPTS,
  REGIME_PORT,
  RISQUE_OPTS,
  TVA_OPTS,
  compute,
  fmtEur,
  fmtPct,
  type FrancoResult,
} from "@/lib/marketing/calculateur-franco-frais-port-emballage-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurFrancoFraisPortEmballageDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as FrancoResult, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const verdict = view.verdict;
  const niveau = verdict?.niveau ?? "ok";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {!view.ok ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">
          {view.error}
        </p>
      ) : null}

      <form
        className={"rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6 " + (view.ok ? "" : "opacity-50")}
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">Paramètres du devis et de la logistique</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="marchandisesHt" label="Montant marchandises (€ HT)" min="0" step="any" value={values.marchandisesHt} onChange={setValue} />
          <NumberField
            id="margeBrutePct"
            label="Marge brute marchandises hors port (%)"
            min="0"
            max="99"
            step="any"
            value={values.margeBrutePct}
            onChange={setValue}
          />
          <NumberField
            id="margeCiblePct"
            label="Marge nette minimale visée après port (%)"
            min="0"
            max="99"
            step="any"
            value={values.margeCiblePct}
            onChange={setValue}
          />
          <NumberField
            id="seuilFrancoHt"
            label="Seuil de franco de port actuel (€ HT, 0 si aucun)"
            min="0"
            step="any"
            value={values.seuilFrancoHt}
            onChange={setValue}
          />
          <NumberField id="coutPortHt" label="Coût réel du transporteur (€ HT)" min="0" step="any" value={values.coutPortHt} onChange={setValue} />
          <NumberField
            id="coutEmbHt"
            label="Coût réel emballage / palettisation (€ HT)"
            min="0"
            step="any"
            value={values.coutEmbHt}
            onChange={setValue}
          />
          <NumberField
            id="portFactureHt"
            label="Port forfaitaire facturé sous le franco (€ HT)"
            min="0"
            step="any"
            value={values.portFactureHt}
            onChange={setValue}
          />
          <NumberField id="embFactureHt" label="Emballage facturé à part (€ HT)" min="0" step="any" value={values.embFactureHt} onChange={setValue} />
          <SelectField id="tvaPct" label="Taux de TVA des marchandises" value={values.tvaPct} options={TVA_OPTS} onChange={setValue} />
          <SelectField id="regimePort" label="Régime TVA du transport facturé" value={values.regimePort} options={REGIME_PORT} onChange={setValue} />
          <SelectField id="emballage" label="Régime des emballages" value={values.emballage} options={EMBALLAGE_OPTS} onChange={setValue} />
          <SelectField id="risque" label="Clause de transfert des risques" value={values.risque} options={RISQUE_OPTS} onChange={setValue} />
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {"Valeurs par défaut : hypothèses d'exemple (commande de 2 400 € HT, franco à 2 000 € HT, 280 € HT de logistique réelle), pas un dossier réel."}
        </p>
      </form>

      {view.ok ? (
        <>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Le résultat</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Metric label="Coût logistique absorbé" value={fmtEur(view.ecartAbsorbeC ?? 0) + " HT"} tone={niveau === "bad" ? "bad" : undefined} />
              <Metric
                label="Marge nette après logistique"
                value={fmtEur(view.margeNetteC ?? 0) + " HT (" + fmtPct(view.margeNetteSurMarchPct ?? 0) + ")"}
              />
              <Metric
                label="Seuil de franco conseillé"
                value={view.seuilConseilleC !== null && view.seuilConseilleC !== undefined ? fmtEur(view.seuilConseilleC) + " HT" : "Non atteignable"}
              />
              <Metric label="Total devis TTC" value={fmtEur(view.totalTtcC ?? 0)} />
            </dl>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(niveau)}>
              {(verdict?.titre ?? "") + " : " + (verdict?.detail ?? "")}
            </p>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Calcul local · aucune donnée envoyée. Outil indicatif d'aide au chiffrage, ce n'est pas un conseil juridique ni fiscal."}
            </p>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Récapitulatif chiffré</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.resume}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.resume ?? ""} label="Copier le récapitulatif" />
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Clause frais de port, emballage et transfert des risques à adapter</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clauseTexte}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.clauseTexte ?? ""} label="Copier la clause" />
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)}>
        {Object.entries(options).map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

function NumberField({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: string;
  max?: string;
  step: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
      />
    </div>
  );
}

function Metric({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: string }) {
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className={"text-lg font-semibold tabular-nums " + (tone === "bad" ? "text-rose-700" : "text-mk-accent")}>{value}</dd>
      {hint ? <p className="mt-1 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function alertClass(etat: string) {
  if (etat === "ok") return "bg-emerald-50 font-semibold text-emerald-800";
  if (etat === "bad") return "bg-rose-50 font-semibold text-rose-800";
  if (etat === "warn") return "bg-amber-50 font-semibold text-amber-900";
  return "bg-[#fce8dc] font-medium text-mk-ink";
}
