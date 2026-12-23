"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  CLAUSE_VARIANT_OPTS,
  DEFAULTS,
  TAUX_TVA_OPTS,
  compute,
  fmtEur,
  signedEur,
  type MoqResult,
} from "@/lib/marketing/calculateur-minimum-commande-frais-petite-commande-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurMinimumCommandeFraisPetiteCommandeDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as MoqResult, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const rows: { name: string; d: MoqResult["sansRegle"]; gain: string }[] = [
    {
      name: "A. Sans minimum ni frais (" + view.sansRegle.volumeAn + "/an)",
      d: view.sansRegle,
      gain: "Référence",
    },
    {
      name: "B. Forfait fixe sous seuil (" + view.forfaitFixe.volumeAn + "/an)",
      d: view.forfaitFixe,
      gain: signedEur(view.forfaitFixe.gainAnnuel),
    },
    {
      name: "C. Complément dégressif (" + view.degressif.volumeAn + "/an)",
      d: view.degressif,
      gain: signedEur(view.degressif.gainAnnuel),
    },
    {
      name:
        "D. MOQ ferme (" +
        view.moqFerme.volumeAn +
        "/an, -" +
        view.moqFerme.commandesEvitees +
        " cdes)",
      d: view.moqFerme,
      gain: signedEur(view.moqFerme.gainAnnuel),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(320px,1fr)_1.35fr]">
        <form
          className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
          onSubmit={(event) => event.preventDefault()}
        >
          <h2 className="text-base font-semibold">1. Coûts fixes internes par commande (HT)</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <NumberField
              id="coutSaisie"
              label="Saisie devis et contrôle stock (€)"
              min="0"
              step="0.5"
              value={values.coutSaisie}
              onChange={setValue}
            />
            <NumberField
              id="coutPrep"
              label="Préparation, picking, emballage (€)"
              min="0"
              step="0.5"
              value={values.coutPrep}
              onChange={setValue}
            />
            <NumberField
              id="coutFactu"
              label="Facturation et suivi règlement (€)"
              min="0"
              step="0.5"
              value={values.coutFactu}
              onChange={setValue}
            />
            <NumberField
              id="coutAdmin"
              label="Administratif, SAV léger, EDI (€)"
              min="0"
              step="0.5"
              value={values.coutAdmin}
              onChange={setValue}
            />
          </div>

          <h3 className="mt-6 text-sm font-semibold text-mk-muted">2. Paramètres commerciaux et fiscaux</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <NumberField
              id="tauxMarge"
              label="Marge brute produits (%)"
              min="1"
              max="99"
              step="0.5"
              value={values.tauxMarge}
              onChange={setValue}
            />
            <div className="sm:col-span-2">
              <SelectField
                id="tauxTva"
                label="Taux de TVA principal (%)"
                value={values.tauxTva}
                options={TAUX_TVA_OPTS}
                onChange={setValue}
              />
            </div>
            <NumberField
              id="commandeHt"
              label="Petite commande type (€ HT)"
              min="0"
              step="1"
              value={values.commandeHt}
              onChange={setValue}
            />
            <NumberField
              id="seuilMoq"
              label="Seuil minimum visé (€ HT)"
              min="0"
              step="5"
              value={values.seuilMoq}
              onChange={setValue}
            />
            <NumberField
              id="forfaitFixe"
              label="Forfait fixe petite commande (€ HT)"
              min="0"
              step="1"
              value={values.forfaitFixe}
              onChange={setValue}
            />
            <NumberField
              id="commandesAn"
              label="Petites commandes par an"
              min="1"
              step="1"
              value={values.commandesAn}
              onChange={setValue}
            />
          </div>
          <div className="mt-4">
            <NumberField
              id="retentionMoq"
              label="Part de clients qui regroupent en MOQ ferme (%)"
              min="0"
              max="100"
              step="1"
              hint="Exemple : 55 % regroupent leurs achats jusqu'au seuil, 45 % renoncent."
              value={values.retentionMoq}
              onChange={setValue}
            />
          </div>
          <div className="mt-4">
            <button
              type="button"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
              onClick={() => setValues({ ...DEFAULTS })}
            >
              {"Réinitialiser l'exemple"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Diagnostic de rentabilité</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <Metric label="Coût fixe / commande" value={fmtEur(view.coutFixe)} hint="Somme des coûts internes HT." />
              <Metric
                label="Seuil de rentabilité exact"
                value={fmtEur(view.seuilRentabilite)}
                hint="Coût fixe divisé par le taux de marge."
              />
              <Metric
                label="Résultat actuel / commande"
                value={signedEur(view.sansRegle.netUnitaire)}
                hint="Marge brute moins coût fixe, sans règle."
                tone={view.sansRegle.netUnitaire < 0 ? "bad" : "ok"}
              />
            </dl>
            <p
              className={
                "mt-4 rounded-xl px-4 py-3 text-sm font-semibold " +
                (view.statusKind === "bad"
                  ? "bg-rose-50 text-rose-800"
                  : view.statusKind === "warn"
                    ? "bg-amber-50 text-amber-900"
                    : "bg-emerald-50 text-emerald-800")
              }
            >
              {view.statusBanner}
            </p>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Comparaison des quatre scénarios</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="text-[12px] uppercase tracking-wide text-mk-muted">
                    <th className="py-2 pr-2">Scénario</th>
                    <th className="py-2 pr-2 text-right">Frais HT</th>
                    <th className="py-2 pr-2 text-right">TVA</th>
                    <th className="py-2 pr-2 text-right">TTC client</th>
                    <th className="py-2 pr-2 text-right">Net / cde</th>
                    <th className="py-2 pr-2 text-right">Net annuel</th>
                    <th className="py-2 text-right">Gain / an</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.name} className="border-t border-mk-border">
                      <td className="py-2 pr-2">{row.name}</td>
                      <td className="whitespace-nowrap py-2 pr-2 text-right tabular-nums">{fmtEur(row.d.fraisHt)}</td>
                      <td className="whitespace-nowrap py-2 pr-2 text-right tabular-nums">{fmtEur(row.d.tva)}</td>
                      <td className="whitespace-nowrap py-2 pr-2 text-right tabular-nums">{fmtEur(row.d.totalTtc)}</td>
                      <td
                        className={
                          "whitespace-nowrap py-2 pr-2 text-right tabular-nums font-semibold " +
                          (row.d.netUnitaire < 0 ? "text-rose-800" : "text-emerald-800")
                        }
                      >
                        {signedEur(row.d.netUnitaire)}
                      </td>
                      <td
                        className={
                          "whitespace-nowrap py-2 pr-2 text-right tabular-nums font-semibold " +
                          (row.d.netAnnuel < 0 ? "text-rose-800" : "text-emerald-800")
                        }
                      >
                        {signedEur(row.d.netAnnuel)}
                      </td>
                      <td className="whitespace-nowrap py-2 text-right tabular-nums">{row.gain}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[12px] leading-5 text-mk-muted">
              {
                "TVA calculée au taux principal conformément à l'article 267 I 2° du CGI (frais accessoires inclus dans la base imposable)."
              }
            </p>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Clause prête à copier sur vos devis et CGV</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(CLAUSE_VARIANT_OPTS).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={
                    "rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 " +
                    (values.clauseVariant === id
                      ? "bg-mk-accent text-white ring-mk-accent"
                      : "bg-[#fffdf9] text-mk-ink ring-mk-border")
                  }
                  onClick={() => setValue("clauseVariant", id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              id="clauseBox"
              className="mt-3 min-h-[118px] w-full rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm leading-6 ring-1 ring-mk-border"
              readOnly
              value={view.clause}
            />
            <div className="mt-3">
              <CopyButton text={view.clause} label="Copier la clause" />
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

function Metric({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "ok" | "bad" | "warn";
}) {
  const color =
    tone === "ok" ? "text-emerald-800" : tone === "bad" ? "text-rose-800" : tone === "warn" ? "text-amber-900" : "text-mk-accent";
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className={"whitespace-nowrap text-lg font-semibold tabular-nums " + color}>{value}</dd>
      <p className="mt-1 text-[12px] leading-5 text-mk-muted">{hint}</p>
    </div>
  );
}
