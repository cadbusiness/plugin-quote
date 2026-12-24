"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  STATUS_OPTS,
  TAUX_TVA_OPTS,
  compute,
  formatEuro,
  formatPct,
  isAnnualOk,
  isSingleOk,
  type FuelForm,
} from "@/lib/marketing/calculateur-indexation-carburant-pied-facture-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: FuelForm = { ...DEFAULTS };

export function CalculateurIndexationCarburantPiedFactureDevis() {
  const [values, setValues] = useState<FuelForm>(INITIAL);
  const view = useMemo(() => compute(values), [values]);

  function setValue<K extends keyof FuelForm>(id: K, value: FuelForm[K]) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  function applyPreset(kind: "hausse" | "baisse") {
    setValues((current) => ({
      ...current,
      prixHt: "1850",
      partCarb: "24",
      indiceRef: "150",
      indiceReal: kind === "hausse" ? "168.75" : "138",
      tauxTva: "20",
    }));
  }

  const single = view.single;
  const annual = view.annual;
  const baisse = view.baisse;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">{"1. Votre statut juridique sur l'opération"}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(Object.keys(STATUS_OPTS) as Array<keyof typeof STATUS_OPTS>).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setValue("status", status)}
              className={
                "rounded-xl px-4 py-3 text-left ring-1 " +
                (values.status === status ? "bg-[#fff7f0] ring-mk-accent" : "bg-[#fffdf9] ring-mk-border")
              }
            >
              <strong className="block text-sm">{STATUS_OPTS[status]}</strong>
              <span className="mt-1 block text-[13px] leading-5 text-mk-muted">
                {status === "transporteur"
                  ? "Régime légal obligatoire d'ordre public (Code des transports, art. L. 3222-1, L. 3222-2 et L. 1432-11)."
                  : "Régime contractuel (Code civil, art. 1103 et 1104) : clause obligatoire sur le devis accepté."}
              </span>
            </button>
          ))}
        </div>
        <p
          className={
            "mt-3 rounded-xl px-3 py-2 text-sm " +
            (view.statusAlert.tone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900")
          }
        >
          {view.statusAlert.text}
        </p>
        {view.partAlert ? <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">{view.partAlert}</p> : null}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">2. Mode 1 : Calculateur course ou livraison ponctuelle</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset("hausse")}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Exemple 1 : Hausse +12,50 % (150 -&gt; 168,75)
          </button>
          <button
            type="button"
            onClick={() => applyPreset("baisse")}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Variante baisse : -8,00 % (150 -&gt; 138,00)
          </button>
        </div>
        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(280px,1fr)_1.2fr]">
          <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
            <NumberField id="prixHt" label="Prix transport initial HT (€)" min="0" step="0.01" value={values.prixHt} onChange={setValue} />
            <NumberField
              id="partCarb"
              label="Part carburant dans le prix transport (%)"
              min="0"
              max="100"
              step="0.1"
              hint="Ex. 22 % à 28 % en 40 t longue distance, 12 % à 18 % en régional."
              value={values.partCarb}
              onChange={setValue}
            />
            <NumberField
              id="indiceRef"
              label="Indice CNR de référence (date du devis)"
              min="0.01"
              step="0.01"
              value={values.indiceRef}
              onChange={setValue}
            />
            <NumberField
              id="indiceReal"
              label="Indice CNR à réalisation (date du transport)"
              min="0.01"
              step="0.01"
              value={values.indiceReal}
              onChange={setValue}
            />
            <div>
              <label htmlFor="tauxTva" className="text-sm font-medium">
                Taux de TVA applicable (%)
              </label>
              <select
                id="tauxTva"
                className={fieldClass + " pr-8"}
                value={values.tauxTva}
                onChange={(event) => setValue("tauxTva", event.target.value)}
              >
                {Object.entries(TAUX_TVA_OPTS).map(([optionValue, optionLabel]) => (
                  <option key={optionValue} value={optionValue}>
                    {optionLabel}
                  </option>
                ))}
              </select>
            </div>
          </form>
          <div>
            {!isSingleOk(single) ? (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{single.error}</p>
            ) : (
              <>
                <dl className="grid gap-3 sm:grid-cols-2">
                  <Metric label="Variation indice CNR" value={formatPct(single.variationPct, true)} hint="Entre devis et réalisation" />
                  <Metric label="Coefficient pied de facture" value={formatPct(single.coeffPct, true)} hint="Part carburant x Variation" />
                  <Metric
                    label="Pied de facture HT"
                    value={formatEuro(single.surchargeHt, true)}
                    hint={view.sens ?? ""}
                    tone={single.surchargeHt < 0 ? "bad" : single.surchargeHt > 0 ? "ok" : undefined}
                  />
                  <Metric label="Nouveau prix transport HT" value={formatEuro(single.nouveauHt)} hint="Base soumise à TVA" />
                  <Metric label="TVA calculée" value={formatEuro(single.tva)} hint="CGI art. 267, I, 2°" />
                  <Metric label="Total TTC facture" value={formatEuro(single.totalTtc)} hint="Net à payer" />
                </dl>
                <h3 className="mt-5 text-sm font-semibold">Comparaison immédiate (hausse vs variante baisse -8,00 %)</h3>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-mk-muted">
                        <th className="py-2 pr-3 font-semibold">Poste</th>
                        <th className="py-2 pr-3 text-right font-semibold">Scénario actuel</th>
                        <th className="py-2 text-right font-semibold">Variante baisse (-8,00 %)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <CmpRow
                        label="Transport initial HT"
                        current={formatEuro(single.prixHt)}
                        low={!isSingleOk(baisse) ? "-" : formatEuro(baisse.prixHt)}
                      />
                      <CmpRow
                        label="Pied de facture HT"
                        current={formatEuro(single.surchargeHt, true)}
                        low={!isSingleOk(baisse) ? "-" : formatEuro(baisse.surchargeHt, true)}
                      />
                      <CmpRow
                        label="Total HT révisé"
                        current={formatEuro(single.nouveauHt)}
                        low={!isSingleOk(baisse) ? "-" : formatEuro(baisse.nouveauHt)}
                      />
                      <CmpRow
                        label="Total TTC"
                        current={formatEuro(single.totalTtc)}
                        low={!isSingleOk(baisse) ? "-" : formatEuro(baisse.totalTtc)}
                      />
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Mode 2 : Projection contrat annuel récurrent</h2>
        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(280px,1fr)_1.2fr]">
          <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
            <NumberField id="annNb" label="Nombre de livraisons par an" min="1" step="1" value={values.annNb} onChange={setValue} />
            <NumberField
              id="annPrix"
              label="Montant moyen HT par livraison (€)"
              min="0"
              step="1"
              value={values.annPrix}
              onChange={setValue}
            />
            <NumberField
              id="annPart"
              label="Part carburant contractuelle (%)"
              min="0"
              max="100"
              step="0.1"
              value={values.annPart}
              onChange={setValue}
            />
            <NumberField
              id="annVar"
              label="Variation moyenne d'indice sur l'année (%)"
              min="-90"
              max="300"
              step="0.1"
              hint="Saisissez une valeur négative (ex. -6) pour simuler une baisse annuelle."
              value={values.annVar}
              onChange={setValue}
            />
          </form>
          <div>
            {!isAnnualOk(annual) ? (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{annual.error}</p>
            ) : (
              <>
                <dl className="grid gap-3 sm:grid-cols-2">
                  <Metric label="Budget annuel initial HT" value={formatEuro(annual.budgetInitialHt)} hint="Hors indexation" />
                  <Metric
                    label="Écart par livraison HT"
                    value={formatEuro(annual.ecartParCourseHt, true)}
                    hint={"Soit " + formatEuro(annual.nouveauPrixCourseHt) + " HT/course"}
                  />
                  <Metric
                    label="Impact annuel HT préservé"
                    value={formatEuro(annual.impactAnnuelHt, true)}
                    hint="Marge protégée sur 12 mois"
                    tone={annual.impactAnnuelHt < 0 ? "bad" : annual.impactAnnuelHt > 0 ? "ok" : undefined}
                  />
                  <Metric
                    label="Total annuel révisé HT"
                    value={formatEuro(annual.totalAnnuelHt)}
                    hint={"TTC (TVA " + view.tvaLabel + " %) : " + formatEuro(annual.totalAnnuelTtc)}
                  />
                </dl>
                <p className="mt-3 text-[13.5px] leading-6 text-mk-muted">
                  {"Sans clause d'indexation sur un contrat annuel de vente avec port refacturé, cet écart annuel réduit directement votre marge nette. En transport public routier, il joue de plein droit (art. L. 3222-1 et L. 3222-2)."}
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">4. Trois modèles de clauses prêts à copier sur vos devis</h2>
        <ClauseBlock title="Modèle 1 : Transporteur public routier / Commissionnaire" text={view.clauses.transporteur} />
        <ClauseBlock title="Modèle 2 : Vendeur / Négoce (compte propre ou port refacturé)" text={view.clauses.vendeur} />
        <ClauseBlock title="Modèle 3 : Contrat cadre annuel avec révision mensuelle" text={view.clauses.annuel} />
      </section>
    </div>
  );
}

function ClauseBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-4 rounded-xl bg-[#fffdf9] p-4 ring-1 ring-mk-border">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <CopyButton text={text} label="Copier la clause" />
      </div>
      <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-white p-3 text-[13.5px] leading-6 ring-1 ring-mk-border">{text}</pre>
    </div>
  );
}

function CmpRow({ label, current, low }: { label: string; current: string; low: string }) {
  return (
    <tr className="border-t border-mk-border">
      <td className="py-2 pr-3">{label}</td>
      <td className="py-2 pr-3 text-right tabular-nums">{current}</td>
      <td className="py-2 text-right tabular-nums">{low}</td>
    </tr>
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
  id: keyof FuelForm;
  label: string;
  min: string;
  max?: string;
  step: string;
  hint?: string;
  value: string;
  onChange: (id: keyof FuelForm, value: string) => void;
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

function Metric({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "ok" | "bad";
}) {
  const color = tone === "ok" ? "text-emerald-800" : tone === "bad" ? "text-rose-800" : "text-mk-accent";
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className={"whitespace-nowrap text-lg font-semibold tabular-nums " + color}>{value}</dd>
      <p className="mt-1 text-[12px] leading-5 text-mk-muted">{hint}</p>
    </div>
  );
}