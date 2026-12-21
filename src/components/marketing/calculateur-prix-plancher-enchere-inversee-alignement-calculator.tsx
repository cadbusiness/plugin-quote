"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computePlancher,
  fmtEur,
  fmtPct,
} from "@/lib/marketing/calculateur-prix-plancher-enchere-inversee-alignement";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code de commerce, articles L442-1, L442-3, L442-4 et L442-8 ; code civil, articles 1112, 1116 et 1117 ; Cass. com., 8 juillet 2020, n° 17-31.536 ; Cass. com., 11 janvier 2023, n° 21-18.299. Textes lus le 15 décembre 2026. Mode de calcul : coût complet = coût variable + frais fixes divisés par la quantité ; prix plancher = coût complet divisé par (1 moins la marge minimale), arrondi au centime supérieur ; nombre de pas = écart entre le prix de départ et le plancher, divisé par le pas, arrondi à l'entier inférieur ; marge en pourcentage du prix de vente. L'enregistrement est conservé un an par l'acheteur ; la validité de l'offre proposée est de trente jours.";

type Controle = { label: string; statut: string; texte: string };
type Vue = {
  ok: boolean;
  coutComplet?: number;
  fixeUnitaire?: number;
  seuilCa?: number;
  plancher?: number;
  entrer?: boolean;
  nbPas?: number;
  dernierPrix?: number;
  pctDernier: number | null;
  margePlancher?: number;
  pctPlancher?: number;
  caPlancher?: number;
  margeDepart?: number;
  pctDepart?: number;
  caDepart?: number;
  margeDemande?: number;
  pctDemande: number | null;
  retroCout?: number;
  retroPartMarge: number | null;
  pctApresHausse?: number;
  plancher2?: number;
  coutReponse?: number;
  enregistrement?: string;
  verdict: { niveau: string; texte: string };
  controles: Controle[];
  clause?: string;
  message?: string;
  recap?: string;
};

export function CalculateurPrixPlancherEnchereInverseeAlignementCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computePlancher(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const coutComplet =
    view.coutComplet === undefined
      ? ""
      : fmtEur(view.coutComplet) + " par unité (dont " + fmtEur(view.fixeUnitaire ?? 0) + " de frais fixes)";
  const seuil =
    view.coutComplet === undefined
      ? ""
      : fmtEur(view.coutComplet) + ", soit " + fmtEur(view.seuilCa ?? 0) + " de chiffre d'affaires sans marge";
  const pas =
    view.entrer === undefined
      ? ""
      : view.entrer
        ? (view.nbPas ?? 0) +
          " pas, dernier prix " +
          fmtEur(view.dernierPrix ?? 0) +
          " (" +
          (view.pctDernier === null ? "" : fmtPct(view.pctDernier)) +
          ")"
        : "Plancher au dessus du prix de départ";
  const margePlancher =
    view.margePlancher === undefined
      ? ""
      : fmtEur(view.margePlancher) + " (" + fmtPct(view.pctPlancher ?? 0) + ") sur " + fmtEur(view.caPlancher ?? 0);
  const margeDepart =
    view.margeDepart === undefined
      ? ""
      : fmtEur(view.margeDepart) + " (" + fmtPct(view.pctDepart ?? 0) + ") sur " + fmtEur(view.caDepart ?? 0);
  const demande =
    view.margeDemande === undefined
      ? ""
      : fmtEur(view.margeDemande) + (view.pctDemande === null ? "" : " (" + fmtPct(view.pctDemande) + ")");
  const retro =
    view.retroCout === undefined
      ? ""
      : fmtEur(view.retroCout) + (view.retroPartMarge === null ? "" : ", " + fmtPct(view.retroPartMarge) + " de la marge au plancher");
  const matiere =
    view.pctApresHausse === undefined
      ? ""
      : fmtPct(view.pctApresHausse) + " de marge au plancher, nouveau plancher " + fmtEur(view.plancher2 ?? 0);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Le cadre</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="contexte" label="Situation" value={values.contexte} options={LABEL_SETS.contexte} onChange={setValue} />
          <DateField id="dateEnchere" label="Date de l'enchère ou de votre offre" value={values.dateEnchere} onChange={setValue} />
          <SelectField
            id="elements"
            label="Éléments déterminants reçus"
            value={values.elements}
            options={LABEL_SETS.elements}
            onChange={setValue}
          />
          <SelectField
            id="conditions"
            label="Conditions et modalités d'achat reçues"
            value={values.conditions}
            options={LABEL_SETS.conditions}
            onChange={setValue}
          />
          <SelectField
            id="criteres"
            label="Critères de sélection détaillés reçus"
            value={values.criteres}
            options={LABEL_SETS.criteres}
            onChange={setValue}
          />
          <SelectField id="regles" label="Règles de l'enchère reçues" value={values.regles} options={LABEL_SETS.regles} onChange={setValue} />
          <SelectField
            id="agricole"
            label="Produit agricole ou alimentaire concerné"
            value={values.agricole}
            options={LABEL_SETS.agricole}
            onChange={setValue}
          />
          <SelectField
            id="automatique"
            label="Clause d'alignement automatique dans les conditions d'achat"
            value={values.automatique}
            options={LABEL_SETS.automatique}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Vos coûts et vos prix (hypothèses d'exemple)"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="quantite" label="Quantité sur la durée du contrat" min="1" max="100000000" step="any" value={values.quantite} onChange={setValue} />
          <NumberField
            id="coutVariable"
            label="Coût variable par unité (€ HT)"
            min="0"
            max="10000000"
            step="any"
            value={values.coutVariable}
            onChange={setValue}
          />
          <NumberField
            id="fraisFixes"
            label="Frais fixes propres au contrat (€ HT : outillage, mise en production, qualité)"
            min="0"
            max="100000000"
            step="any"
            value={values.fraisFixes}
            onChange={setValue}
          />
          <NumberField id="margeMin" label="Marge minimale acceptée (% du prix)" min="0" max="95" step="any" value={values.margeMin} onChange={setValue} />
          <NumberField
            id="prixDepart"
            label="Prix de départ ou prix actuel (€ HT par unité)"
            min="0.01"
            max="10000000"
            step="any"
            value={values.prixDepart}
            onChange={setValue}
          />
          <NumberField id="pas" label="Pas d'enchère (€ par unité)" min="0.01" max="1000000" step="any" value={values.pas} onChange={setValue} />
          <NumberField
            id="prixDemande"
            label="Prix demandé par le client ou meilleur prix affiché (€ HT)"
            min="0"
            max="10000000"
            step="any"
            value={values.prixDemande}
            onChange={setValue}
          />
          <NumberField
            id="caPasse"
            label="Chiffre d'affaires déjà facturé sur la période passée (€ HT)"
            min="0"
            max="1000000000"
            step="any"
            value={values.caPasse}
            onChange={setValue}
          />
          <NumberField
            id="remiseRetro"
            label="Remise demandée sur la période passée (%)"
            min="0"
            max="100"
            step="any"
            value={values.remiseRetro}
            onChange={setValue}
          />
          <NumberField
            id="partMatiere"
            label="Part matière dans le coût variable (€ par unité)"
            min="0"
            max="10000000"
            step="any"
            value={values.partMatiere}
            onChange={setValue}
          />
          <NumberField
            id="hausseMatiere"
            label="Hausse de la matière à tester (%)"
            min="0"
            max="500"
            step="any"
            value={values.hausseMatiere}
            onChange={setValue}
          />
          <NumberField id="heures" label="Heures passées à préparer la réponse" min="0" max="10000" step="any" value={values.heures} onChange={setValue} />
          <NumberField id="tauxHoraire" label="Coût horaire (€)" min="0" max="10000" step="any" value={values.tauxHoraire} onChange={setValue} />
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
              <Metric label="Coût complet" value={coutComplet} />
              <Metric label="Seuil de perte" value={seuil} />
              <Metric label="Prix plancher" value={fmtEur(view.plancher ?? 0)} />
              <Metric label="Pas entre le départ et le plancher" value={pas} />
              <Metric label="Marge au plancher" value={margePlancher} />
              <Metric label="Marge au prix de départ" value={margeDepart} />
              <Metric label="Marge au prix demandé" value={demande} />
              <Metric label="Coût de la remise sur le passé" value={retro} />
              <Metric label="Effet de la hausse de la matière" value={matiere} />
              <Metric label="Coût de la réponse" value={fmtEur(view.coutReponse ?? 0)} />
              <Metric label="Enregistrement de l'enchère conservé jusqu'au" value={view.enregistrement ?? ""} />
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
                  {view.controles.map((row) => (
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
            <h2 className="text-base font-semibold">La clause à reprendre dans votre offre</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.clause ?? ""} />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Le message au client</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.message}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.message ?? ""} />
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
