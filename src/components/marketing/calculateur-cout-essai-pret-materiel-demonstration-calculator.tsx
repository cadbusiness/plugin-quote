"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeEssai,
  fmtEur,
  fmtJours,
  fmtPct,
  fmtSem,
} from "@/lib/marketing/calculateur-cout-essai-pret-materiel-demonstration";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1304-6, 1588, 1591, 1709, 1732 et 1875 à 1884 ; Cass. 1re civ., 13 octobre 1998, n° 96-19.611 ; Cass. com., 22 mai 1991, n° 89-13.817 ; Cass. 1re civ., 8 juillet 1994, n° 92-17.718 ; Cass. com., 12 novembre 1996, n° 94-19.766. Textes lus le 14 décembre 2026. Mode de calcul : la durée prévue compte les jours du début à la fin inclus, puis les semaines entamées ; le dépassement compte les jours après la fin prévue. Le coût attendu pondère le coût net si commande et le coût net si refus par votre taux de transformation ; le coût par commande gagnée divise ce coût attendu par ce taux.";

type Controle = { label: string; statut: string; texte: string };
type Vue = {
  ok: boolean;
  joursPrevus?: number;
  semPrevues?: number;
  joursDep?: number;
  semDep?: number;
  coutDirect?: number;
  participation?: number;
  partPrevue?: number;
  partDep?: number;
  netGagne?: number;
  netPerdu?: number;
  attendu?: number;
  attenduGratuit?: number;
  parCommande?: number;
  parCommandeGratuit?: number;
  pctCa: number | null;
  pctCaGratuit: number | null;
  pctMarge: number | null;
  pctMargeGratuit: number | null;
  risque?: string;
  jours?: { debut: string; fin: string; retour: string; dateDecision: string };
  verdict: { niveau: string; texte: string };
  controles: Controle[];
  clause?: string;
  message?: string;
  recap?: string;
};

export function CalculateurCoutEssaiPretMaterielDemonstrationCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeEssai(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const semaines =
    view.semPrevues === undefined || view.joursPrevus === undefined
      ? ""
      : fmtSem(view.semPrevues) + " (" + fmtJours(view.joursPrevus) + ")";
  const depassement =
    view.joursDep === undefined
      ? ""
      : view.joursDep > 0
        ? fmtJours(view.joursDep) + ", " + fmtSem(view.semDep ?? 0)
        : "Aucun";
  const participation =
    view.participation === undefined
      ? ""
      : fmtEur(view.participation) +
        " (" +
        fmtEur(view.partPrevue ?? 0) +
        " prévus + " +
        fmtEur(view.partDep ?? 0) +
        " de dépassement)";
  const attendu =
    view.attendu === undefined
      ? ""
      : fmtEur(view.attendu) + " avec participation, " + fmtEur(view.attenduGratuit ?? 0) + " gratuit";
  const parCommande =
    view.parCommande === undefined
      ? ""
      : fmtEur(view.parCommande) + " avec participation, " + fmtEur(view.parCommandeGratuit ?? 0) + " gratuit";
  const pctCa =
    view.pctCa === null
      ? "Commande nulle"
      : fmtPct(view.pctCa) + " avec participation, " + fmtPct(view.pctCaGratuit ?? 0) + " gratuit";
  const pctMarge =
    view.pctMarge === null
      ? "Marge nulle"
      : fmtPct(view.pctMarge) + " avec participation, " + fmtPct(view.pctMargeGratuit ?? 0) + " gratuit";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">{"Le cadre de l'essai"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="regime" label="Régime de l'essai" value={values.regime} options={LABEL_SETS.regime} onChange={setValue} />
          <SelectField
            id="prixFixe"
            label="Prix de la commande écrit avant l'essai"
            value={values.prixFixe}
            options={LABEL_SETS.prixFixe}
            onChange={setValue}
          />
          <SelectField
            id="assurance"
            label="Assurance pendant l'essai"
            value={values.assurance}
            options={LABEL_SETS.assurance}
            onChange={setValue}
          />
          <SelectField
            id="deductible"
            label="Loyer d'essai déduit si commande"
            value={values.deductible}
            options={LABEL_SETS.deductible}
            onChange={setValue}
          />
          <SelectField id="decision" label="Réponse du client" value={values.decision} options={LABEL_SETS.decision} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Les montants (hypothèses d'exemple)"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="prixUnitaire" label="Prix unitaire de la machine (€ HT)" min="0" max="100000000" step="any" value={values.prixUnitaire} onChange={setValue} />
          <NumberField id="quantite" label="Nombre de machines espérées" min="1" max="100000" step="any" value={values.quantite} onChange={setValue} />
          <NumberField id="marge" label="Marge visée (% du prix)" min="0" max="100" step="any" value={values.marge} onChange={setValue} />
          <NumberField
            id="valeurEstimee"
            label="Valeur de la machine de démonstration écrite dans la fiche (€ HT)"
            min="0"
            max="100000000"
            step="any"
            value={values.valeurEstimee}
            onChange={setValue}
          />
          <NumberField id="transport" label="Transport aller et retour (€ HT)" min="0" max="10000000" step="any" value={values.transport} onChange={setValue} />
          <NumberField id="heures" label="Heures de mise en service, formation et suivi" min="0" max="10000" step="any" value={values.heures} onChange={setValue} />
          <NumberField id="tauxHoraire" label="Coût horaire (€)" min="0" max="10000" step="any" value={values.tauxHoraire} onChange={setValue} />
          <NumberField
            id="decoteSemaine"
            label="Usure et décote de la machine par semaine (€)"
            min="0"
            max="10000000"
            step="any"
            value={values.decoteSemaine}
            onChange={setValue}
          />
          <NumberField id="consommables" label="Consommables et pièces d'usure (€)" min="0" max="10000000" step="any" value={values.consommables} onChange={setValue} />
          <NumberField
            id="loyerSemaine"
            label="Loyer d'essai par semaine entamée (€ HT, 0 si gratuit)"
            min="0"
            max="10000000"
            step="any"
            value={values.loyerSemaine}
            onChange={setValue}
          />
          <NumberField
            id="transformation"
            label="Part des essais qui finissent en commande (%)"
            min="1"
            max="100"
            step="any"
            value={values.transformation}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="debut" label="Livraison et début de l'essai" value={values.debut} onChange={setValue} />
          <DateField id="fin" label="Fin de l'essai prévue" value={values.fin} onChange={setValue} />
          <DateField id="retour" label="Retour effectif de la machine" value={values.retour} onChange={setValue} />
          <DateField id="dateDecision" label="Date de la réponse écrite du client" value={values.dateDecision} onChange={setValue} />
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
              <Metric label="Durée prévue" value={semaines} />
              <Metric label="Dépassement" value={depassement} />
              <Metric label="Coût direct de l'essai" value={fmtEur(view.coutDirect ?? 0)} />
              <Metric label="Participation facturée au client" value={participation} />
              <Metric label="Coût net si le client commande" value={fmtEur(view.netGagne ?? 0)} />
              <Metric label="Coût net si le client refuse" value={fmtEur(view.netPerdu ?? 0)} />
              <Metric label="Coût attendu par essai" value={attendu} />
              <Metric label="Coût par commande gagnée" value={parCommande} />
              <Metric label="Part de la commande espérée" value={pctCa} />
              <Metric label="Part de la marge" value={pctMarge} />
              <Metric label="Date limite de réponse du client" value={view.jours?.fin ?? ""} />
              <Metric label="Perte ou casse : la règle par défaut" value={view.risque ?? ""} />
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
