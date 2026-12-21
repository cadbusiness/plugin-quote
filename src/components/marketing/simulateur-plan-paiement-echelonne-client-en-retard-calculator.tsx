"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computePlan,
  fmtC,
  fmtDate,
  fmtNb,
} from "@/lib/marketing/simulateur-plan-paiement-echelonne-client-en-retard";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1103, 1231-5, 1305-5, 1342-10, 1343-5, 2240 ; code de commerce, articles L441-10, D441-5 et L611-7 ; Cass. com., 18 novembre 2020, n° 19-12.404 ; Cass. 3e civ., 14 mai 2020, n° 19-16.210 ; Cass. com., 27 mars 2024, n° 22-19.635. Textes lus le 15 décembre 2026. Mode de calcul : pénalités et portage = montant payé × taux annuel × jours entre l'échéance d'origine et le paiement ÷ 365, arrondi au centime à chaque ligne ; une échéance qui tombe un samedi ou un dimanche est reportée au lundi (les jours fériés ne sont pas gérés). Le plan du client et les 24 échéances égales partent de la date de signature, sans acompte. Le scénario à 24 échéances est une hypothèse de comparaison, pas la prévision d'une décision de justice.";

type Paiement = { date: number; c: number; jours: number; pen: number; port: number; decale: boolean };
type Controle = { label: string; statut: string; texte: string };
type Vue = {
  ok: boolean;
  resteC?: number;
  acompteC?: number;
  mensualiteC?: number;
  derniereC?: number;
  finJour?: number;
  dureeJours?: number;
  joursRetardSignature?: number;
  accrueC?: number;
  indemniteC?: number;
  plan?: { pays: Paiement[]; pen: number; port: number; moyen: number };
  client?: { port: number; fin: number };
  juge?: { port: number; fin: number };
  verdict: { niveau: string; texte: string };
  controles: Controle[];
  clause?: string;
  message?: string;
  recap?: string;
};

export function SimulateurPlanPaiementEchelonneClientEnRetardCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computePlan(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const reste =
    view.resteC === undefined ? "" : fmtC(view.resteC) + " après l'acompte de " + fmtC(view.acompteC ?? 0);
  const mensualite =
    view.mensualiteC === undefined
      ? ""
      : fmtC(view.mensualiteC) +
        (view.derniereC !== view.mensualiteC ? " (dernière de " + fmtC(view.derniereC ?? 0) + ")" : "");
  const fin =
    view.finJour === undefined
      ? ""
      : fmtDate(view.finJour) + ", " + fmtNb(view.dureeJours ?? 0) + " jours après la signature";
  const moyen =
    view.plan === undefined
      ? ""
      : fmtNb(view.plan.moyen) + " jours de retard moyen pondéré par rapport à l'échéance d'origine";
  const accrue =
    view.accrueC === undefined
      ? ""
      : fmtC(view.accrueC) +
        " à la signature (" +
        fmtNb(view.joursRetardSignature ?? 0) +
        " jours)" +
        (view.indemniteC ? " plus " + fmtC(view.indemniteC) + " d'indemnité" : "");
  const pen =
    view.plan === undefined
      ? ""
      : fmtC(view.plan.pen) + " si le client paie aux dates du plan et que rien n'est abandonné";
  const portage = view.plan === undefined ? "" : fmtC(view.plan.port);
  const client =
    view.client === undefined
      ? ""
      : fmtC(view.client.port) + " de portage, dernier paiement le " + fmtDate(view.client.fin);
  const juge =
    view.juge === undefined
      ? ""
      : fmtC(view.juge.port) + " de portage, dernier paiement le " + fmtDate(view.juge.fin);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La facture et les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="montant" label="Somme due, TTC (€)" min="0.01" max="1000000" step="any" value={values.montant} onChange={setValue} />
          <DateField id="echeance" label="Échéance d'origine de la facture" value={values.echeance} onChange={setValue} />
          <DateField id="signature" label="Date de signature du plan" value={values.signature} onChange={setValue} />
          <DateField id="dateAcompte" label="Date du premier paiement (acompte)" value={values.dateAcompte} onChange={setValue} />
          <NumberField id="acompte" label="Acompte à la signature (€)" min="0" max="1000000" step="any" value={values.acompte} onChange={setValue} />
          <NumberField id="nb" label="Nombre d'échéances après l'acompte" min="1" max="60" step="any" value={values.nb} onChange={setValue} />
          <NumberField id="jour" label="Jour du mois des échéances (1 à 28)" min="1" max="28" step="any" value={values.jour} onChange={setValue} />
          <NumberField
            id="nbClient"
            label="Nombre d'échéances demandées par le client"
            min="1"
            max="60"
            step="any"
            value={values.nbClient}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Vos taux (hypothèses d'exemple)"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="tauxPen"
            label="Taux annuel des pénalités de retard de vos conditions (%)"
            min="0"
            max="30"
            step="any"
            value={values.tauxPen}
            onChange={setValue}
          />
          <NumberField
            id="tauxFin"
            label="Coût annuel de votre trésorerie (%)"
            min="0"
            max="30"
            step="any"
            value={values.tauxFin}
            onChange={setValue}
          />
          <NumberField
            id="indemnite"
            label="Indemnité forfaitaire pour frais de recouvrement (€)"
            min="0"
            max="1000"
            step="any"
            value={values.indemnite}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Ce que le plan prévoit</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="ecrit" label="Forme de l'accord" value={values.ecrit} options={LABEL_SETS.ecrit} onChange={setValue} />
          <SelectField
            id="reconnaissance"
            label="Reconnaissance de la dette"
            value={values.reconnaissance}
            options={LABEL_SETS.reconnaissance}
            onChange={setValue}
          />
          <SelectField
            id="contestation"
            label="Contestation de la facture"
            value={values.contestation}
            options={LABEL_SETS.contestation}
            onChange={setValue}
          />
          <SelectField
            id="renonciation"
            label="Pénalités de retard"
            value={values.renonciation}
            options={LABEL_SETS.renonciation}
            onChange={setValue}
          />
          <SelectField
            id="imputation"
            label="Imputation des paiements"
            value={values.imputation}
            options={LABEL_SETS.imputation}
            onChange={setValue}
          />
          <SelectField id="decheance" label="Déchéance du terme" value={values.decheance} options={LABEL_SETS.decheance} onChange={setValue} />
          <SelectField id="garantie" label="Garantie obtenue" value={values.garantie} options={LABEL_SETS.garantie} onChange={setValue} />
          <SelectField id="procedure" label="Situation du client" value={values.procedure} options={LABEL_SETS.procedure} onChange={setValue} />
          <SelectField id="livraisons" label="Nouvelles livraisons" value={values.livraisons} options={LABEL_SETS.livraisons} onChange={setValue} />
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
              <Metric label="Reste dû après l'acompte" value={reste} />
              <Metric label="Échéance" value={mensualite} />
              <Metric label="Dernier paiement" value={fin} />
              <Metric label="Retard moyen" value={moyen} />
              <Metric label="Pénalités déjà acquises" value={accrue} />
              <Metric label="Pénalités sur la durée du plan" value={pen} />
              <Metric label="Coût de portage du plan proposé" value={portage} />
              <Metric label="Plan demandé par le client" value={client} />
              <Metric label="Vingt-quatre échéances égales" value={juge} />
            </dl>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">{"L'échéancier"}</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="text-left text-mk-muted">
                    <th className="py-2 pr-2 font-semibold">Date</th>
                    <th className="py-2 pr-2 font-semibold">Montant</th>
                    <th className="py-2 pr-2 font-semibold">Jours de retard</th>
                    <th className="py-2 pr-2 font-semibold">Pénalités</th>
                    <th className="py-2 pr-2 font-semibold">Portage</th>
                  </tr>
                </thead>
                <tbody>
                  {(view.plan?.pays ?? []).map((row) => (
                    <tr key={String(row.date) + "-" + String(row.c)}>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">
                        {fmtDate(row.date) + (row.decale ? " (reportée du week-end)" : "")}
                      </td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtC(row.c)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtNb(row.jours)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtC(row.pen)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtC(row.port)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
            <h2 className="text-base font-semibold">La clause à reprendre dans votre plan</h2>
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
