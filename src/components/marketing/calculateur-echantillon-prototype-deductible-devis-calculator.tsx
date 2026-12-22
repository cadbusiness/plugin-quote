"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  REGLE_DEDUCTION,
  compute,
  eur,
  pct,
  type ResultatPrototype,
} from "@/lib/marketing/calculateur-echantillon-prototype-deductible-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurEchantillonPrototypeDeductibleDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as ResultatPrototype, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const rule = values.regleDeduction ?? DEFAULTS.regleDeduction;
  const marge = view.margeSansSuite ?? 0;
  const reste = view.resteACharge ?? 0;
  const resultAnnuel = view.resultatAnnuelNonTransfo ?? 0;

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
        <h2 className="text-base font-semibold">1. Coût de revient réel du prototype (en € HT)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="matiere" label="Matière et consommables (€ HT)" min="0" step="10" value={values.matiere} onChange={setValue} />
          <NumberField
            id="fraisFixes"
            label="Frais fixes : outillage, emballage, livraison (€ HT)"
            min="0"
            step="10"
            value={values.fraisFixes}
            onChange={setValue}
          />
          <NumberField id="heuresBe" label="Heures bureau d'études / préparation" min="0" step="0.5" value={values.heuresBe} onChange={setValue} />
          <NumberField id="tauxBe" label="Taux horaire bureau d'études (€ HT/h)" min="0" step="1" value={values.tauxBe} onChange={setValue} />
          <NumberField
            id="heuresAtelier"
            label="Heures atelier / usinage / montage"
            min="0"
            step="0.5"
            value={values.heuresAtelier}
            onChange={setValue}
          />
          <NumberField id="tauxAtelier" label="Taux horaire atelier (€ HT/h)" min="0" step="1" value={values.tauxAtelier} onChange={setValue} />
        </div>

        <h2 className="mt-6 text-base font-semibold">2. Facturation au prospect et règle de déduction</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="prixFacture"
            label="Prix facturé pour le prototype (€ HT)"
            min="0"
            step="50"
            value={values.prixFacture}
            onChange={setValue}
          />
          <NumberField
            id="commandeFinale"
            label="Montant estimé de la commande finale (€ HT)"
            min="0"
            step="500"
            value={values.commandeFinale}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <SelectField
            id="regleDeduction"
            label="Règle de déduction"
            value={values.regleDeduction}
            options={REGLE_DEDUCTION}
            onChange={setValue}
          />
          {rule === "totale_seuil" ? (
            <NumberField id="seuilCommande" label="Seuil de commande (€ HT)" min="0" step="500" value={values.seuilCommande} onChange={setValue} />
          ) : null}
          {rule === "partielle_pct" ? (
            <NumberField id="pctDeduction" label="Part déductible (%)" min="0" max="100" step="5" value={values.pctDeduction} onChange={setValue} />
          ) : null}
          <NumberField
            id="delaiValidite"
            label="Délai de validité de la déduction (jours)"
            min="1"
            max="365"
            step="1"
            value={values.delaiValidite}
            onChange={setValue}
          />
        </div>

        <h2 className="mt-6 text-base font-semibold">3. Impact sur votre année</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="volumeAnnuel"
            label="Nombre de prototypes réalisés par an"
            min="0"
            max="5000"
            step="1"
            value={values.volumeAnnuel}
            onChange={setValue}
          />
          <NumberField
            id="tauxTransfo"
            label="Taux de transformation en commande (%)"
            min="0"
            max="100"
            step="1"
            value={values.tauxTransfo}
            onChange={setValue}
          />
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {"Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <div className="mt-3">
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
            onClick={() => setValues({ ...DEFAULTS })}
          >
            {"Remettre les valeurs d'exemple"}
          </button>
        </div>
      </form>

      {view.ok ? (
        <>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Résultats</h2>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Metric
                label="Coût de revient réel du prototype"
                value={eur(view.coutRevient ?? 0) + " HT"}
                hint={
                  "Matière " +
                  eur(view.v?.matiere ?? 0) +
                  " + BE " +
                  eur(view.coutBe ?? 0) +
                  " + atelier " +
                  eur(view.coutAtelier ?? 0) +
                  " + fixes " +
                  eur(view.v?.fraisFixes ?? 0)
                }
              />
              <Metric
                label="Résultat si le prospect ne commande pas"
                value={(marge >= 0 ? "+" : "") + eur(marge) + " HT"}
                hint={
                  view.margePctFacture === null
                    ? "Aucun montant facturé sur le prototype"
                    : marge < 0
                      ? "Reste à charge de " + eur(reste) + " HT (" + pct(view.margePctFacture ?? 0) + " du prix facturé)"
                      : "Marge brute de " + pct(view.margePctFacture ?? 0) + " du prix facturé"
                }
                tone={marge < 0 ? "bad" : undefined}
              />
              <Metric
                label="Montant déductible sur la commande finale"
                value={eur(view.montantDeductible ?? 0) + " HT"}
                hint={view.deductibleNote}
              />
              <Metric
                label="Net à payer sur la commande finale"
                value={eur(view.netCommandeHt ?? 0) + " HT"}
                hint={"Soit " + eur(view.netCommandeTtc ?? 0) + " TTC (TVA indicative 20 %)"}
              />
            </dl>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-mk-border text-mk-muted">
                    <th className="py-2 pr-3 font-semibold">Indicateur annuel</th>
                    <th className="py-2 pr-3 text-right font-semibold">Si prototype offert</th>
                    <th className="py-2 text-right font-semibold">Avec votre tarif</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-mk-border">
                    <td className="py-2 pr-3">
                      Prototypes non transformés ({String(view.dossiersNonTransfo ?? 0).replace(".", ",")} dossiers / an)
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums">{eur(view.coutAnnuelGratuit ?? 0) + " HT"}</td>
                    <td className="py-2 text-right tabular-nums">
                      {resultAnnuel < 0
                        ? eur(view.coutAnnuelResteACharge ?? 0) + " HT (reste à charge)"
                        : "+" + eur(resultAnnuel) + " HT (marge)"}
                    </td>
                  </tr>
                  <tr className="border-b border-mk-border">
                    <td className="py-2 pr-3">Poids sur le CA gagné ({eur(view.caAnnuelGagne ?? 0) + " HT"})</td>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {view.pctCaGratuit === null ? "Non calculable (CA nul)" : pct(view.pctCaGratuit ?? 0) + " du CA gagné"}
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      {view.pctCaFacture === null ? "Non calculable (CA nul)" : pct(view.pctCaFacture ?? 0) + " du CA gagné"}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold">Économie annuelle directe sur les dossiers perdus</td>
                    <td className="py-2 pr-3 text-right tabular-nums">0,00 € HT</td>
                    <td className="py-2 text-right font-semibold tabular-nums">{eur(view.economieAnnuelle ?? 0) + " HT"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Mention à copier sur le devis (à relire et adapter)</h2>
            <p className="mt-2 text-[13px] leading-5 text-mk-faint">
              {"Cette mention distingue le devis de prototype de la commande finale, fixe la règle de déduction et rappelle la confidentialité prévue par l'article 1112-2 du code civil."}
            </p>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.mention}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.mention ?? ""} label="Copier la mention" />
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
