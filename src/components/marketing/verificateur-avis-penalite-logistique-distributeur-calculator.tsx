"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  compute,
  fmtC,
  fmtDate,
  fmtPct,
  toCents,
} from "@/lib/marketing/verificateur-avis-penalite-logistique-distributeur";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code de commerce, articles L441-1-2, L441-3 (I bis), L441-17, L441-18, L442-1 (I, 3°) et L442-4 ; code civil, articles 1231-5, 1347, 1347-1 et 1353 ; Conseil constitutionnel, décision n° 2024-1087 QPC du 30 avril 2024 ; CEPC, recommandation n° 19-1 (guide des bonnes pratiques en matière de pénalités logistiques). Textes lus le 16 décembre 2026. Mode de calcul : plafond = 2 % de la valeur des produits commandés de la catégorie saisie ; taux de service = valeur commandée moins manquants, divisée par la valeur commandée ; pénalité sur les manquants = manquants réels × taux du contrat si le taux de service réel est sous le taux convenu ; un incident est exclu s'il est antérieur au même jour de l'année précédant l'avis. Le montant maximal défendable retient les manquants s'il y a rupture de stock (démontrée ou à vérifier) ou préjudice écrit, les retards non excusés s'ils ont causé une rupture ou un préjudice écrit, puis applique le plafond. Le texte ne dit pas sur quelle période se mesure la valeur des produits commandés : l'outil prend la période que vous saisissez, à faire écrire dans la convention.";

type Controle = { label: string; statut: string; texte: string };
type Vue = {
  ok: boolean;
  valeurC?: number;
  plafondC?: number;
  avisC?: number;
  depassementC?: number;
  limiteAn?: number;
  maxC?: number;
  justifieC?: number;
  restitutionC?: number;
  apresAccordC?: number;
  verdict: { niveau: string; texte: string };
  controles?: Controle[];
  reponse?: string;
  clause?: string;
  recap?: string;
  v?: { client: string; manquantsReels: number; manquantsDeclares: number };
};

export function VerificateurAvisPenaliteLogistiqueDistributeurCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const grossiste = view.v?.client === "grossiste";
  const plafond =
    view.plafondC === undefined
      ? ""
      : grossiste
        ? "Pas de plafond légal (grossiste)"
        : fmtC(view.plafondC) + " (2 % de " + fmtC(view.valeurC ?? 0) + ")";
  const avis =
    view.avisC === undefined
      ? ""
      : fmtC(view.avisC) +
        ((view.depassementC ?? 0) > 0 && !grossiste ? ", " + fmtC(view.depassementC ?? 0) + " au-dessus du plafond" : "");
  const taux =
    view.valeurC === undefined || view.v === undefined
      ? ""
      : fmtPct(view.valeurC - toCents(view.v.manquantsReels), view.valeurC) +
        " réel, " +
        fmtPct(view.valeurC - toCents(view.v.manquantsDeclares), view.valeurC) +
        " selon l'avis";
  const an = view.limiteAn === undefined ? "" : "Incidents antérieurs au " + fmtDate(view.limiteAn) + " exclus";
  const max = view.maxC === undefined ? "" : fmtC(view.maxC);
  const justifie = view.justifieC === undefined ? "" : fmtC(view.justifieC);
  const restitution = view.restitutionC === undefined ? "" : fmtC(view.restitutionC);
  const accord = view.apresAccordC === undefined ? "" : fmtC(view.apresAccordC);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">{"Les montants de l'avis"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="valeur" label="Valeur des produits commandés de la catégorie sur la période (€ HT)" min="0.01" max="100000000" step="any" value={values.valeur} onChange={setValue} />
          <NumberField id="manquantsDeclares" label="Manquants déclarés par le distributeur (€ HT)" min="0" max="100000000" step="any" value={values.manquantsDeclares} onChange={setValue} />
          <NumberField id="manquantsReels" label="Manquants réels selon vos bons de livraison signés (€ HT)" min="0" max="100000000" step="any" value={values.manquantsReels} onChange={setValue} />
          <NumberField id="tauxPen" label="Pénalité sur les manquants prévue au contrat (% de leur valeur)" min="0" max="100" step="any" value={values.tauxPen} onChange={setValue} />
          <NumberField id="seuil" label="Taux de service convenu (%)" min="0" max="100" step="any" value={values.seuil} onChange={setValue} />
          <NumberField id="nbRetards" label="Nombre de retards facturés" min="0" max="1000" step="any" value={values.nbRetards} onChange={setValue} />
          <NumberField id="montantRetard" label="Pénalité par retard (€)" min="0" max="100000" step="any" value={values.montantRetard} onChange={setValue} />
          <NumberField id="retardsExcuses" label="Dont retards dus à une circonstance indépendante" min="0" max="1000" step="any" value={values.retardsExcuses} onChange={setValue} />
          <NumberField id="ancienMontant" label="Montant réclamé pour l'incident le plus ancien (€)" min="0" max="10000000" step="any" value={values.ancienMontant} onChange={setValue} />
          <DateField id="dateAncien" label="Date de cet incident" value={values.dateAncien} onChange={setValue} />
          <DateField id="dateAvis" label="Date de l'avis de pénalité" value={values.dateAvis} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Paiement et déduction</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="deduction" label="Somme déjà déduite de vos factures (€)" min="0" max="100000000" step="any" value={values.deduction} onChange={setValue} />
          <NumberField id="delaiDemande" label="Délai de paiement de la pénalité exigé (jours)" min="0" max="365" step="any" value={values.delaiDemande} onChange={setValue} />
          <NumberField id="delaiDistributeur" label="Délai de paiement que le distributeur applique à vos factures (jours)" min="0" max="365" step="any" value={values.delaiDistributeur} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Ce que contient l'avis"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="client" label="Votre client" value={values.client} options={LABEL_SETS.client} onChange={setValue} />
          <SelectField id="convention" label="Convention logistique" value={values.convention} options={LABEL_SETS.convention} onChange={setValue} />
          <SelectField id="marge" label="Tolérance" value={values.marge} options={LABEL_SETS.marge} onChange={setValue} />
          <SelectField id="preuves" label="Preuves jointes" value={values.preuves} options={LABEL_SETS.preuves} onChange={setValue} />
          <SelectField id="rupture" label="Ruptures de stock" value={values.rupture} options={LABEL_SETS.rupture} onChange={setValue} />
          <SelectField id="prejudice" label="Préjudice écrit" value={values.prejudice} options={LABEL_SETS.prejudice} onChange={setValue} />
          <SelectField id="retardsRupture" label="Effet des retards" value={values.retardsRupture} options={LABEL_SETS.retardsRupture} onChange={setValue} />
          <SelectField id="forceMajeure" label="Force majeure" value={values.forceMajeure} options={LABEL_SETS.forceMajeure} onChange={setValue} />
          <SelectField id="retour" label="Refus ou retour de marchandises" value={values.retour} options={LABEL_SETS.retour} onChange={setValue} />
        </div>
      </form>
      {!view.ok ? (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
          <h2 className="text-base font-semibold">Le résultat</h2>
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
        </section>
      ) : (
        <>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Le résultat</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Metric label="Plafond légal" value={plafond} />
              <Metric label="Total réclamé par l'avis" value={avis} />
              <Metric label="Taux de service" value={taux} />
              <Metric label="Délai d'un an" value={an} />
              <Metric label="Montant maximal défendable" value={max} />
              <Metric label="Montant justifié en l'état" value={justifie} />
              <Metric label="Déduction d'office à restituer" value={restitution} />
              <Metric label="Solde à reverser après accord écrit" value={accord} />
            </dl>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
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
                  {(view.controles ?? []).map((row) => (
                    <tr key={row.label} className={rowClass(row.statut)}>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.label}</td>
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
            <h2 className="text-base font-semibold">La réponse au distributeur</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.reponse}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.reponse ?? ""} />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">La clause à proposer pour la convention logistique</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.clause ?? ""} />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Récapitulatif pour la note interne</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.recap}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.recap ?? ""} />
            </div>
          </section>
        </>
      )}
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
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function DateField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input id={id} type="date" className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)} />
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
