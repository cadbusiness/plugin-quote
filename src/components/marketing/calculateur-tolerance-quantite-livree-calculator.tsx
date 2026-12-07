"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeTolerance,
  fmtEur,
  fmtNum,
  fmtSigne,
} from "@/lib/marketing/calculateur-tolerance-quantite-livree";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1119 (conditions générales), 1194 (suites que donnent au contrat l'équité, l'usage ou la loi), 1217 (sanctions de l'inexécution), 1223 (réduction du prix), 1604 (délivrance) et 1616 à 1619 (contenance), lus sur Légifrance le 7 décembre 2026. Convention des Nations unies sur les contrats de vente internationale de marchandises (Vienne, 11 avril 1980), articles 35, 39, 51 et 52, lus le 7 décembre 2026. Usages professionnels de l'imprimerie (FICG et UNIIC, édition de janvier 1997), article 38, lus dans une copie en ligne. Lectures retenues : la tolérance est un pourcentage de la quantité commandée ; la fourchette est arrondie au nombre entier de pièces le plus favorable au respect de la tolérance (bas arrondi au-dessus, haut arrondi au-dessous) ; une quantité minimale ferme supprime la tolérance en moins ; quand les conditions générales des deux parties se contredisent, l'outil retient une tolérance nulle ; le surplus hors fourchette n'est facturé qu'avec l'accord écrit du client ; avec un prix global, un manquant hors fourchette réduit le prix en proportion. Non traités : vente à un consommateur, défauts de qualité (voir l'article sur la livraison non conforme), pertes en transport, loi étrangère choisie au contrat, pénalités prévues par le client, marchés publics, TVA des pièces offertes.";

export function CalculateurToleranceQuantiteLivreeCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeTolerance(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La tolérance</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="base"
            label="Où la tolérance est écrite"
            hint="Un document particulier accepté l'emporte sur les conditions générales."
            value={values.base}
            options={LABEL_SETS.base}
            onChange={setValue}
          />
          <SelectField id="sens" label="Sens de la tolérance" value={values.sens} options={LABEL_SETS.sens} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="tolerancePlus" label="Tolérance en plus (%)" min="0" max="50" step="0.5" value={values.tolerancePlus} onChange={setValue} />
          <NumberField id="toleranceMoins" label="Tolérance en moins (%)" min="0" max="50" step="0.5" value={values.toleranceMoins} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="minimum"
            label="Quantité minimale ferme"
            hint="Un minimum ferme supprime la tolérance en moins."
            value={values.minimum}
            options={LABEL_SETS.minimum}
            onChange={setValue}
          />
          <SelectField id="vente" label="Type de vente" value={values.vente} options={LABEL_SETS.vente} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">La commande et la livraison</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="quantiteCommandee" label="Quantité commandée" min="0" max="10000000" step="1" value={values.quantiteCommandee} onChange={setValue} />
          <NumberField
            id="quantiteLivree"
            label="Quantité livrée (bon de livraison)"
            min="0"
            max="10000000"
            step="1"
            value={values.quantiteLivree}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="prixUnitaire"
            label="Prix unitaire (€ HT)"
            hint="Pour un prix global, saisissez le prix global divisé par la quantité commandée."
            min="0"
            max="1000000"
            step="0.01"
            value={values.prixUnitaire}
            onChange={setValue}
          />
          <SelectField id="facturation" label="Mode de prix" value={values.facturation} options={LABEL_SETS.facturation} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="tva" label="Taux de TVA (%)" min="0" max="25" step="0.1" value={values.tva} onChange={setValue} />
          <SelectField
            id="acceptation"
            label="Réaction du client"
            value={values.acceptation}
            options={LABEL_SETS.acceptation}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Ce que l'écart vous coûte"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="coutRevient" label="Coût de revient unitaire (€)" min="0" max="1000000" step="0.01" value={values.coutRevient} onChange={setValue} />
          <NumberField
            id="coutRelance"
            label="Frais fixes d'une relance de fabrication (€ HT)"
            hint="Calage, réglage, transport du reliquat. Ordre de grandeur à adapter."
            min="0"
            max="10000000"
            step="0.01"
            value={values.coutRelance}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Situation" value={view.niveau} />
          <Metric label="Fourchette admise" value={fmtNum(view.qMin) + " à " + fmtNum(view.qMax) + " pièces"} />
          <Metric label="Écart livré par rapport à la commande" value={fmtSigne(view.ecart) + " (" + fmtSigne(view.ecartPct) + " %)"} />
          <Metric label="Quantité à facturer" value={fmtNum(view.qFact) + " pièces"} />
          <Metric label="Montant à facturer (HT)" value={fmtEur(view.montantHt)} />
          <Metric label="TVA" value={fmtEur(view.montantTva)} />
          <Metric label="Montant à facturer (TTC)" value={fmtEur(view.montantTtc)} />
          <Metric label="Écart de facturation par rapport à la commande (HT)" value={fmtSigne(view.ecartMontant) + " €"} />
          <Metric label="Hors fourchette (surplus / manquant)" value={fmtNum(view.surplusHors) + " / " + fmtNum(view.manquantHors)} />
          <Metric label="Coût de l'écart pour vous" value={fmtEur(view.coutEcart)} />
          <Metric label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.etat)}>{view.verdict}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le contrôle point par point</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="text-left text-mk-muted">
                <th className="py-2 pr-2 font-semibold">Point</th>
                <th className="py-2 pr-2 font-semibold">Statut</th>
                <th className="py-2 pr-2 font-semibold">Ce que cela veut dire</th>
              </tr>
            </thead>
            <tbody>
              {view.controles.map((row: { point: string; statut: string; texte: string }) => (
                <tr key={row.point} className={rowClass(row.statut)}>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.point}</td>
                  <td className={"border-t border-mk-border py-2 pr-2 align-top font-medium " + statusClass(row.statut)}>
                    {STATUT_LABELS[row.statut as keyof typeof STATUT_LABELS]}
                  </td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.texte}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{NOTE}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">La clause à écrire dans vos devis</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.clause} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">{"Ce qu'il faut faire"}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-mk-ink">
          {view.actions.map((item: string) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le courrier au client</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.message}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.message} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Récapitulatif</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.recap}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.recap} />
        </div>
      </section>
    </div>
  );
}

function SelectField({
  id,
  label,
  hint,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  options: Record<string, string>;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <select id={id} className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)}>
        {Object.entries(options).map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>{optionLabel}</option>
        ))}
      </select>
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function NumberField({
  id,
  label,
  hint,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  min: string;
  max: string;
  step: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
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
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums text-mk-accent">{value}</dd>
    </div>
  );
}

function alertClass(etat: string) {
  if (etat === "ok") return "bg-emerald-50 font-semibold text-emerald-800";
  if (etat === "bad") return "bg-rose-50 font-semibold text-rose-800";
  if (etat === "warn") return "bg-amber-50 font-semibold text-amber-900";
  return "bg-[#fce8dc] font-medium text-mk-ink";
}

function rowClass(statut: string) {
  if (statut === "bad" || statut === "warn") return "bg-amber-50";
  return "";
}

function statusClass(statut: string) {
  if (statut === "ok") return "text-emerald-700";
  if (statut === "bad") return "text-rose-700";
  if (statut === "warn") return "text-amber-800";
  return "text-mk-muted";
}
