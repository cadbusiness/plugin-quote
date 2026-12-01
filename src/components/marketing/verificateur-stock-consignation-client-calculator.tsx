"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeConsignation,
} from "@/lib/marketing/verificateur-stock-consignation-client";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1196, 1585, 1915 à 1948, 2276 et 2367 à 2372, et code de commerce, articles L. 110-3, L. 441-9, L. 624-9 à L. 624-18, R. 621-8 et R. 624-13 à R. 624-16, lus sur Légifrance le 1er décembre 2026, avec le BOFiP BOI-TVA-BASE-20-10 (version du 21 décembre 2022) et les arrêts 1re civ., 14 octobre 2010, n° 09-16.967, com., 5 mars 2002, n° 98-17.585, com., 3 mai 2016, n° 14-24.586, com., 29 novembre 2016, n° 15-10.608 et n° 15-12.350, com., 17 novembre 2021, n° 20-14.420, com., 11 décembre 2024, n° 23-13.554 et com., 18 février 2026, n° 24-17.226, textes intégraux lus sur Juricaf. Lectures retenues : un stock en dépôt est un bien remis à titre précaire, revendicable s'il se retrouve en nature ; l'exposition probable reste au niveau maximal tant que la revendication n'est pas probable ; les créances sont estimées à partir des prélèvements moyens, sur trente jours par mois. Non traités : stocks envoyés dans un autre État membre, client consommateur, dépôt-vente au public, entreposage par un prestataire logistique, location et crédit-bail, règles propres à un secteur, rang des créances nées après l'ouverture.";

export function VerificateurStockConsignationClientCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeConsignation(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Le contrat</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="modele"
            label="Montage écrit"
            hint="Le dépôt est le montage le plus courant quand le client ne paie que ce qu'il prend."
            value={values.modele}
            options={LABEL_SETS.modele}
            onChange={setValue}
          />
          <SelectField
            id="ecrit"
            label="Forme de l'écrit accepté"
            hint="Contrat, devis accepté ou conditions générales acceptées."
            value={values.ecrit}
            options={LABEL_SETS.ecrit}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="risques" label="Pertes et vols constatés" value={values.risques} options={LABEL_SETS.risques} onChange={setValue} />
          <SelectField id="garde" label="Garde du stock" value={values.garde} options={LABEL_SETS.garde} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="revente" label="Revente en l'état par le client" value={values.revente} options={LABEL_SETS.revente} onChange={setValue} />
          <SelectField id="assurance" label="Assurance du stock" value={values.assurance} options={LABEL_SETS.assurance} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le stock chez le client</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="separation" label="Séparation du stock chez le client" value={values.separation} options={LABEL_SETS.separation} onChange={setValue} />
          <SelectField id="nature" label="Nature des pièces" value={values.nature} options={LABEL_SETS.nature} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="inventaire" label="Inventaire" value={values.inventaire} options={LABEL_SETS.inventaire} onChange={setValue} />
          <SelectField
            id="procedure"
            label="Procédure collective du client"
            hint="Le délai court à compter de la publication du jugement au BODACC."
            value={values.procedure}
            options={LABEL_SETS.procedure}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants et les délais</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="stock"
            label="Valeur du stock déposé au dernier inventaire (€ HT)"
            hint="Au prix convenu pour les prélèvements."
            value={values.stock}
            onChange={setValue}
            numeric
          />
          <TextField id="prelevements" label="Prélèvements moyens par mois (€ HT)" value={values.prelevements} onChange={setValue} numeric />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="factJours"
            label="Jours au plus entre un prélèvement et sa facture"
            hint="30 pour une facture mensuelle, 7 pour une facture hebdomadaire, 0 si chaque sortie est facturée."
            value={values.factJours}
            onChange={setValue}
            numeric
          />
          <TextField id="paiementJours" label="Délai de paiement après facture (jours)" value={values.paiementJours} onChange={setValue} numeric />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="ecart"
            label="Écart au dernier inventaire (% du stock manquant)"
            hint="Pièces absentes par rapport au stock théorique."
            value={values.ecart}
            onChange={setValue}
            numeric
          />
          <TextField id="invJours" label="Jours entre deux inventaires (0 si aucun rythme)" value={values.invJours} onChange={setValue} numeric />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Revendication du stock en cas de procédure" value={view.revLabel} />
          <Metric label="Délai de revendication" value={view.delaiLabel} />
          <Metric label="TVA exigible" value={view.tvaLabel} />
          <Metric label="Créances sans garantie (prélevé non facturé et facturé non payé)" value={view.creancesLabel} />
          <Metric label="Manquants à facturer" value={view.manquantLabel} />
          <Metric label="Exposition maximale" value={view.expoMaxLabel} />
          <Metric label="Exposition si la revendication aboutit" value={view.expoSiLabel} />
          <Metric label="Exposition probable" value={view.expoProbableLabel} />
          <Metric label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.etat)}>{view.verdict}</p>
        <p className="mt-3 rounded-xl bg-[#fce8dc] px-4 py-3 text-sm leading-6">
          <strong>Qui doit prouver quoi.</strong> {view.preuveCharge}
        </p>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{view.tvaTexte}</p>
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
        <h2 className="text-base font-semibold">Le courrier</h2>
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

function TextField({
  id,
  label,
  hint,
  value,
  onChange,
  numeric,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (id: string, value: string) => void;
  numeric?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type="text"
        inputMode={numeric ? "decimal" : "text"}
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
  return "bg-mk-band font-medium text-mk-ink";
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
