"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeRegime,
  fmtEur,
  fmtJours,
  fmtPct,
} from "@/lib/marketing/verificateur-regime-machine-directive-reglement-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const ANNEXE_LABELS = {
  aucune: "Aucune catégorie de l'annexe I",
  B: "Annexe I, partie B (presses, plieuses, injection, protections de détection...)",
  A: "Annexe I, partie A (ponts élévateurs, systèmes à apprentissage automatique de sécurité...)",
};

const NOTE =
  "Règlement (UE) 2023/1230 du 14 juin 2023, articles 3, 10, 11, 13, 15, 17, 18, 21, 22, 25, 51, 52 et 54, annexes I, III et V ; code du travail, articles L4311-1, L4311-5, R4311-2 ; code civil, articles 1103, 1104 et 1112-1 ; cour d'appel de Rennes, 3 octobre 2023, n° 21/05027. Textes lus le 11 décembre 2026.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Vue = {
  ok: boolean;
  regimeLabel?: string;
  jourLivraison?: string;
  ecartSeuil?: number;
  report: number | null;
  franchit?: boolean;
  surcout?: number;
  pctPrix: number | null;
  pctMarge: number | null;
  totalAvenant?: number;
  ecartOptions: number | null;
  penEur: number | null;
  semaines: number | null;
  totalFournisseur?: number;
  l4311Label?: string;
  conservOk?: boolean;
  conservLabel?: string;
  verdict: { niveau: string; texte: string };
  controles: Controle[];
  documents: string[];
  clause?: string;
  message?: string;
  recap?: string;
};

export function VerificateurRegimeMachineDirectiveReglement2027Calculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeRegime(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const ecart =
    view.ecartSeuil === undefined
      ? ""
      : view.ecartSeuil >= 0
        ? fmtJours(view.ecartSeuil) + " après"
        : fmtJours(-view.ecartSeuil) + " avant";
  const franchit = view.report === null ? "Pas de report saisi" : view.franchit ? "Oui" : "Non";
  const report = view.report === null ? "Aucun" : fmtJours(view.report);
  const pctPrix = view.pctPrix === null ? "Prix nul" : fmtPct(view.pctPrix);
  const pctMarge = view.pctMarge === null ? "Marge nulle" : fmtPct(view.pctMarge);
  const compare =
    view.ecartOptions === null
      ? "Sans objet"
      : view.ecartOptions > 0
        ? "Plus cher de " + fmtEur(view.ecartOptions)
        : view.ecartOptions < 0
          ? "Moins cher de " + fmtEur(-view.ecartOptions)
          : "Même coût";
  const pen =
    view.penEur === null
      ? "Sans objet"
      : fmtEur(view.penEur) + " (" + view.semaines + " semaines entamées), total avec le dossier " + fmtEur(view.totalFournisseur ?? 0);
  const conserv = view.conservOk ? (view.conservLabel ?? "") : "Règles de la directive, non détaillées";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Ce que vous vendez</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="objet" label="Objet de la vente" value={values.objet} options={LABEL_SETS.objet} onChange={setValue} />
          <SelectField id="role" label="Votre rôle" value={values.role} options={LABEL_SETS.role} onChange={setValue} />
          <SelectField
            id="annexe"
            label="Catégorie dans l'annexe I du règlement"
            value={values.annexe}
            options={ANNEXE_LABELS}
            onChange={setValue}
          />
          <SelectField
            id="connectee"
            label="Machine connectée ou avec logiciel de sécurité"
            value={values.connectee}
            options={LABEL_SETS.connectee}
            onChange={setValue}
          />
          <SelectField id="notice" label="Forme de la notice" value={values.notice} options={LABEL_SETS.notice} onChange={setValue} />
          <SelectField id="langue" label="Langue de la notice remise" value={values.langue} options={LABEL_SETS.langue} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="dateCommande" label="Date de la commande" value={values.dateCommande} onChange={setValue} />
          <DateField
            id="dateInitiale"
            label="Date de livraison d'origine (vide si pas de report)"
            value={values.dateInitiale}
            onChange={setValue}
          />
          <DateField id="dateLivraison" label="Date de première livraison prévue" value={values.dateLivraison} onChange={setValue} />
          <SelectField id="cause" label="Cause du report" value={values.cause} options={LABEL_SETS.cause} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Les montants (hypothèses d'exemple)"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="prix" label="Prix du contrat (€ HT)" min="0" max="100000000" step="any" value={values.prix} onChange={setValue} />
          <NumberField id="marge" label="Marge visée (% du prix)" min="0" max="100" step="any" value={values.marge} onChange={setValue} />
          <NumberField id="h1" label="Heures de dossier technique et notice" min="0" max="100000" step="any" value={values.h1} onChange={setValue} />
          <NumberField id="t1" label="Taux horaire correspondant (€)" min="0" max="10000" step="any" value={values.t1} onChange={setValue} />
          <NumberField
            id="h2"
            label="Heures de revue du logiciel et des accès"
            min="0"
            max="100000"
            step="any"
            value={values.h2}
            onChange={setValue}
          />
          <NumberField id="t2" label="Taux horaire correspondant (€)" min="0" max="10000" step="any" value={values.t2} onChange={setValue} />
          <NumberField
            id="coutAvance"
            label="Coût pour tenir la date d'origine (€ HT)"
            min="0"
            max="100000000"
            step="any"
            value={values.coutAvance}
            onChange={setValue}
          />
          <NumberField
            id="penPct"
            label="Pénalité de retard (% du prix par semaine entamée)"
            min="0"
            max="100"
            step="any"
            value={values.penPct}
            onChange={setValue}
          />
          <NumberField
            id="penCap"
            label="Plafond des pénalités (% du prix)"
            min="0"
            max="100"
            step="any"
            value={values.penCap}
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
              <Metric label="Texte applicable à la date de livraison" value={view.regimeLabel ?? ""} />
              <Metric label="Jour de la livraison" value={view.jourLivraison ?? ""} />
              <Metric label="Écart avec le 20 janvier 2027" value={ecart} />
              <Metric label="Report franchit le 20 janvier 2027" value={franchit} />
              <Metric label="Écart de report" value={report} />
              <Metric label="Surcoût de mise en conformité" value={fmtEur(view.surcout ?? 0)} />
              <Metric label="Part du prix" value={pctPrix} />
              <Metric label="Part de la marge" value={pctMarge} />
              <Metric label="Total du contrat avec avenant" value={fmtEur(view.totalAvenant ?? 0)} />
              <Metric label="Tenir la date d'origine, par rapport à l'avenant" value={compare} />
              <Metric label="Pénalités si le report vient du fournisseur" value={pen} />
              <Metric label="Fin du délai de l'article L4311-5" value={view.l4311Label ?? ""} />
              <Metric label="Conservation des documents jusqu'au" value={conserv} />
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
            <h2 className="text-base font-semibold">Les documents à remettre</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-mk-ink">
              {view.documents.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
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
