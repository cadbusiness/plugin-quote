"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeGaranties,
  fmtEur,
  fmtJours,
  fmtPct,
} from "@/lib/marketing/calculateur-garantie-restitution-acompte-bonne-execution";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 2288, 2298 et 2321 ; code de la commande publique, article R2191-42 (cité comme référence) ; Cass. com., 20 janvier 1987, n° 85-14.898 ; 19 février 1991, n° 89-19.637 ; 10 février 2015, n° 12-26.580 ; 1er avril 2026, n° 24-13.364. Textes lus le 14 décembre 2026. Mode de calcul de la commission : un trimestre commence à la date d'émission, puis tous les trois mois ; chaque trimestre entamé est dû en entier. Vérifiez le mode de calcul de votre banque, qui peut être différent (au jour, au mois, avec minimum).";

type Controle = { id: string; label: string; statut: string; texte: string };
type Vue = {
  ok: boolean;
  graMontant?: number;
  gbeMontant?: number;
  graCoutDem?: number;
  graCoutNeg?: number;
  gbeCoutDem?: number;
  gbeCoutNeg?: number;
  graTrimDem?: number;
  graTrimNeg?: number;
  gbeTrimDem?: number;
  gbeTrimNeg?: number;
  totalDem?: number;
  totalNeg?: number;
  economie?: number;
  pctPrixDem: number | null;
  pctPrixNeg: number | null;
  pctMargeDem: number | null;
  pctMargeNeg: number | null;
  margeLivDem?: number;
  margeLivNeg?: number;
  jours?: { finGarantie: string };
  verdict: { niveau: string; texte: string };
  controles: Controle[];
  clause?: string;
  message?: string;
  recap?: string;
};

export function CalculateurGarantieRestitutionAcompteBonneExecutionCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeGaranties(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const economie =
    view.economie === undefined
      ? ""
      : view.economie >= 0
        ? fmtEur(view.economie) + " de moins"
        : fmtEur(-view.economie) + " de plus";
  const pctPrix =
    view.pctPrixDem === null ? "Prix nul" : fmtPct(view.pctPrixDem) + " demandé, " + fmtPct(view.pctPrixNeg ?? 0) + " négocié";
  const pctMarge =
    view.pctMargeDem === null ? "Marge nulle" : fmtPct(view.pctMargeDem) + " demandé, " + fmtPct(view.pctMargeNeg ?? 0) + " négocié";
  const margeLiv =
    view.margeLivNeg === undefined || view.margeLivDem === undefined
      ? ""
      : fmtJours(view.margeLivNeg) + " (négociée), " + fmtJours(view.margeLivDem) + " (demandée)";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Les garanties</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="forme" label="Forme demandée par le client" value={values.forme} options={LABEL_SETS.forme} onChange={setValue} />
          <SelectField id="objet" label="Objet de la garantie d'acompte" value={values.objet} options={LABEL_SETS.objet} onChange={setValue} />
          <SelectField id="mainlevee" label="Mainlevée prévue par le client" value={values.mainlevee} options={LABEL_SETS.mainlevee} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Les montants (hypothèses d'exemple)"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="prix" label="Prix de la commande (€ HT)" min="0" max="100000000" step="any" value={values.prix} onChange={setValue} />
          <NumberField id="acompte" label="Acompte (% du prix)" min="0" max="100" step="any" value={values.acompte} onChange={setValue} />
          <NumberField id="gbe" label="Garantie de bonne exécution (% du prix)" min="0" max="100" step="any" value={values.gbe} onChange={setValue} />
          <NumberField id="marge" label="Marge visée (% du prix)" min="0" max="100" step="any" value={values.marge} onChange={setValue} />
          <NumberField
            id="commission"
            label="Commission de la banque (% par trimestre entamé)"
            min="0"
            max="10"
            step="any"
            value={values.commission}
            onChange={setValue}
          />
          <NumberField id="frais" label="Frais d'acte par garantie (€)" min="0" max="100000" step="any" value={values.frais} onChange={setValue} />
          <NumberField
            id="dureeMois"
            label="Durée de la garantie contractuelle après réception (mois)"
            min="0"
            max="120"
            step="any"
            value={values.dureeMois}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="graEmission" label="Émission de la garantie d'acompte" value={values.graEmission} onChange={setValue} />
          <DateField id="livraison" label="Livraison prévue" value={values.livraison} onChange={setValue} />
          <DateField
            id="graFinDemandee"
            label="Fin de la garantie d'acompte demandée par le client"
            value={values.graFinDemandee}
            onChange={setValue}
          />
          <DateField
            id="graFinNegociee"
            label="Fin de la garantie d'acompte que vous proposez"
            value={values.graFinNegociee}
            onChange={setValue}
          />
          <DateField
            id="reception"
            label="Réception prévue (émission de la garantie de bonne exécution)"
            value={values.reception}
            onChange={setValue}
          />
          <DateField
            id="gbeFinDemandee"
            label="Fin de la garantie de bonne exécution demandée"
            value={values.gbeFinDemandee}
            onChange={setValue}
          />
          <DateField
            id="gbeFinNegociee"
            label="Fin de la garantie de bonne exécution que vous proposez"
            value={values.gbeFinNegociee}
            onChange={setValue}
          />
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
              <Metric label="Garantie de restitution d'acompte" value={fmtEur(view.graMontant ?? 0)} />
              <Metric label="Garantie de bonne exécution" value={fmtEur(view.gbeMontant ?? 0)} />
              <Metric
                label="Coût de la garantie d'acompte, conditions demandées"
                value={fmtEur(view.graCoutDem ?? 0) + " (" + (view.graTrimDem ?? 0) + " trimestres entamés)"}
              />
              <Metric
                label="Coût de la garantie d'acompte, conditions proposées"
                value={fmtEur(view.graCoutNeg ?? 0) + " (" + (view.graTrimNeg ?? 0) + " trimestres entamés)"}
              />
              <Metric
                label="Coût de la garantie de bonne exécution, conditions demandées"
                value={fmtEur(view.gbeCoutDem ?? 0) + " (" + (view.gbeTrimDem ?? 0) + " trimestres entamés)"}
              />
              <Metric
                label="Coût de la garantie de bonne exécution, conditions proposées"
                value={fmtEur(view.gbeCoutNeg ?? 0) + " (" + (view.gbeTrimNeg ?? 0) + " trimestres entamés)"}
              />
              <Metric label="Total, conditions demandées" value={fmtEur(view.totalDem ?? 0)} />
              <Metric label="Total, conditions proposées" value={fmtEur(view.totalNeg ?? 0)} />
              <Metric label="Écart" value={economie} />
              <Metric label="Part du prix" value={pctPrix} />
              <Metric label="Part de la marge" value={pctMarge} />
              <Metric label="Marge entre la fin de la garantie d'acompte et la livraison" value={margeLiv} />
              <Metric label="Fin de la période de garantie contractuelle" value={view.jours?.finGarantie ?? ""} />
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
                    <tr key={row.id} className={rowClass(row.statut)}>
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
            <h2 className="text-base font-semibold">La clause à reprendre dans votre devis</h2>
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
            <h2 className="text-base font-semibold">Récapitulatif</h2>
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
