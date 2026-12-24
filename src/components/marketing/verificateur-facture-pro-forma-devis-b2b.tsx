"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  CONTEXT_OPTS,
  DEFAULT_GUARDS,
  DEFAULTS,
  ETAPE_OPTS,
  GUARD_HINTS,
  GUARD_LABELS,
  GUARDS,
  MENTION_VARIANT_OPTS,
  TAUX_TVA_OPTS,
  compute,
  formatEuro,
  type GuardId,
} from "@/lib/marketing/verificateur-facture-pro-forma-devis-b2b";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

type FormState = {
  contexte: string;
  etape: string;
  acompteDemande: boolean;
  acompteEncaisse: boolean;
  confusionFacture: boolean;
  montantHt: string;
  tauxTva: string;
  pctAcompte: string;
  numeroPf: string;
  mentionVariant: string;
  guards: Record<GuardId, boolean>;
};

const INITIAL: FormState = {
  contexte: DEFAULTS.contexte,
  etape: DEFAULTS.etape,
  acompteDemande: DEFAULTS.acompteDemande,
  acompteEncaisse: DEFAULTS.acompteEncaisse,
  confusionFacture: DEFAULTS.confusionFacture,
  montantHt: DEFAULTS.montantHt,
  tauxTva: DEFAULTS.tauxTva,
  pctAcompte: DEFAULTS.pctAcompte,
  numeroPf: DEFAULTS.numeroPf,
  mentionVariant: DEFAULTS.mentionVariant,
  guards: { ...DEFAULT_GUARDS },
};

export function VerificateurFactureProFormaDevisB2b() {
  const [values, setValues] = useState<FormState>(INITIAL);
  const view = useMemo(() => compute(values), [values]);

  function setValue<K extends keyof FormState>(id: K, value: FormState[K]) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  function setGuard(id: GuardId, checked: boolean) {
    setValues((current) => ({ ...current, guards: { ...current.guards, [id]: checked } }));
  }

  const risqueClass =
    view.risque === "élevé"
      ? "bg-rose-50 text-rose-800"
      : view.risque === "moyen"
        ? "bg-amber-50 text-amber-900"
        : "bg-emerald-50 text-emerald-800";
  const scoreClass =
    view.score.niveau === "conforme"
      ? "bg-emerald-50 text-emerald-800"
      : view.score.niveau === "a_corriger"
        ? "bg-amber-50 text-amber-900"
        : "bg-rose-50 text-rose-800";

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(320px,1fr)_1.35fr]">
        <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">1. Contexte de la vente</h2>
            <div className="mt-4 grid gap-4">
              <SelectField
                id="contexte"
                label="Situation B2B"
                value={values.contexte}
                options={CONTEXT_OPTS}
                onChange={(id, value) => setValue("contexte", value)}
              />
              <SelectField
                id="etape"
                label="Où en est l'accord avec le client ?"
                value={values.etape}
                options={ETAPE_OPTS}
                onChange={(id, value) => setValue("etape", value)}
              />
              <CheckRow
                id="acompteDemande"
                checked={values.acompteDemande}
                label="Un acompte est demandé avant la livraison"
                onChange={(checked) => setValue("acompteDemande", checked)}
              />
              <CheckRow
                id="acompteEncaisse"
                checked={values.acompteEncaisse}
                label="L'acompte a déjà été encaissé"
                onChange={(checked) => setValue("acompteEncaisse", checked)}
              />
              <CheckRow
                id="confusionFacture"
                checked={values.confusionFacture}
                label="Le document risque d'être traité comme une facture (titre « Facture » seul, numéro de la série des factures)"
                onChange={(checked) => setValue("confusionFacture", checked)}
              />
            </div>
            <div className="mt-4 rounded-xl bg-[#f6f0e8] p-4 ring-1 ring-mk-border">
              <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + risqueClass}>
                {"Risque fiscal et comptable : " + view.risque}
              </span>
              <p className="mt-2 text-base font-semibold">{"Document recommandé : " + view.document}</p>
              <p className="mt-2 text-sm leading-6 text-mk-muted">{view.explication}</p>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">{"2. Simulateur d'acompte et de TVA"}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <NumberField
                id="montantHt"
                label="Montant total HT (€)"
                min="0"
                step="0.01"
                value={values.montantHt}
                onChange={(id, value) => setValue("montantHt", value)}
              />
              <SelectField
                id="tauxTva"
                label="Taux de TVA (%)"
                value={values.tauxTva}
                options={TAUX_TVA_OPTS}
                onChange={(id, value) => setValue("tauxTva", value)}
              />
              <NumberField
                id="pctAcompte"
                label="Acompte demandé (%)"
                min="0"
                max="100"
                step="1"
                hint={
                  !values.acompteDemande && !values.acompteEncaisse
                    ? "La case acompte est décochée : le taux saisi n'est pas appliqué, l'acompte demandé reste à 0 %."
                    : undefined
                }
                value={values.pctAcompte}
                onChange={(id, value) => setValue("pctAcompte", value)}
              />
              <div>
                <label htmlFor="numeroPf" className="text-sm font-medium">
                  Numéro de pro forma
                </label>
                <input
                  id="numeroPf"
                  type="text"
                  className={fieldClass}
                  value={values.numeroPf}
                  onChange={(event) => setValue("numeroPf", event.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              className="mt-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
              onClick={() => setValues({ ...INITIAL, guards: { ...DEFAULT_GUARDS } })}
            >
              {"Réinitialiser l'exemple"}
            </button>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">3. Garde-fous de la pro forma</h2>
            <div className="mt-4 grid gap-3">
              {GUARDS.map((id) => (
                <CheckRow
                  key={id}
                  id={id}
                  checked={values.guards[id]}
                  label={GUARD_LABELS[id]}
                  hint={GUARD_HINTS[id]}
                  muted={id === "export" && !view.score.exportApplicable}
                  onChange={(checked) => setGuard(id, checked)}
                />
              ))}
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between gap-3">
                <strong className="text-sm">Score de conformité</strong>
                <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + scoreClass}>
                  {view.score.ok + " / " + view.score.total}
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-mk-border">
                <span className="block h-full bg-mk-accent" style={{ width: view.score.pct + "%" }} />
              </div>
              <p className="mt-2 text-[12px] leading-5 text-mk-muted">{view.scoreMsg}</p>
            </div>
          </section>
        </form>

        <div className="space-y-4">
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Montants calculés</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <Metric label="Montant pro forma" value={formatEuro(view.proformaTtc)} />
              <Metric label="Acompte TTC demandé" value={formatEuro(view.acompteTtc)} />
              <Metric label="TVA exigible à l'encaissement" value={view.kpiTvaAcompte} />
            </dl>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody>
                  {view.rows.map(([label, amount]) => (
                    <tr key={label} className="border-t border-mk-border">
                      <td className="py-2 pr-2">{label}</td>
                      <td className="whitespace-nowrap py-2 text-right tabular-nums">{amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 space-y-2">
              {view.alertes.length ? (
                view.alertes.map((alerte) => (
                  <p
                    key={alerte}
                    className={
                      "rounded-xl px-3 py-2 text-sm leading-6 " +
                      (values.confusionFacture ? "bg-rose-50 text-rose-800" : "bg-amber-50 text-amber-900")
                    }
                  >
                    {alerte}
                  </p>
                ))
              ) : (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm leading-6 text-emerald-800">
                  {"Aucune alerte sur ces paramètres. La TVA de l'acompte n'est due qu'à son encaissement, sur la facture d'acompte."}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Mentions prêtes à copier</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(MENTION_VARIANT_OPTS).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={
                    "rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 " +
                    (values.mentionVariant === id
                      ? "bg-mk-accent text-white ring-mk-accent"
                      : "bg-[#fffdf9] text-mk-ink ring-mk-border")
                  }
                  onClick={() => setValue("mentionVariant", id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              id="clauseBox"
              className="mt-3 min-h-[118px] w-full rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm leading-6 ring-1 ring-mk-border"
              readOnly
              value={view.mention}
            />
            <div className="mt-3">
              <CopyButton text={view.mention} label="Copier la mention" />
            </div>
          </section>
        </div>
      </div>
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
      <select id={id} className={fieldClass + " pr-8"} value={value} onChange={(event) => onChange(id, event.target.value)}>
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
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: string;
  max?: string;
  step: string;
  hint?: string;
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
      {hint ? <p className="mt-1 text-[12px] leading-5 text-mk-muted">{hint}</p> : null}
    </div>
  );
}

function CheckRow({
  id,
  checked,
  label,
  hint,
  muted,
  onChange,
}: {
  id: string;
  checked: boolean;
  label: string;
  hint?: string;
  muted?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={"flex items-start gap-3 rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm ring-1 ring-mk-border " + (muted ? "opacity-55" : "")}>
      <input
        id={id}
        type="checkbox"
        className="mt-1"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        {label}
        {hint ? <small className="mt-1 block text-[12px] text-mk-muted">{hint}</small> : null}
      </span>
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className="whitespace-nowrap text-lg font-semibold tabular-nums text-mk-accent">{value}</dd>
    </div>
  );
}
