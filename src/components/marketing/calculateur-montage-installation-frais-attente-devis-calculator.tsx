"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  REPLANIF_OPTS,
  compute,
  fmtEur,
  fmtNum,
  type MontageResult,
} from "@/lib/marketing/calculateur-montage-installation-frais-attente-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurMontageInstallationFraisAttenteDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as MontageResult, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const verdict = view.verdict;
  const niveau = verdict?.niveau ?? "ok";
  const rows =
    view.ok && view.v
      ? [
          ["Main-d'œuvre de montage (" + fmtNum(view.heuresPrevuesEquipe ?? 0) + " h-technicien)", fmtEur(view.mainOeuvreBase ?? 0)],
          ["Déplacement, hôtel et repas", fmtEur(view.v.fraisDeplacement)],
          ["Nacelle, levage et consommables", fmtEur(view.v.fraisMateriel)],
          ["Sous-total montage prévu HT", fmtEur(view.coutBaseHt ?? 0)],
          ["Frais d'attente sur site (" + fmtNum(view.v.heuresAttente) + " h d'équipe)", fmtEur(view.coutAttente ?? 0)],
          ["Forfait de replanification", fmtEur(view.coutReplanif ?? 0)],
          [
            "Majoration hors heures ouvrées (" +
              fmtNum(view.v.heuresHorsOuvrees) +
              " h à +" +
              fmtNum(view.v.pctMajoration) +
              " %)",
            fmtEur(view.surcoutHorsOuvrees ?? 0),
          ],
          ["Total intervention HT", fmtEur(view.totalInterventionHt ?? 0), true],
          ["TVA 20 %", fmtEur(view.tvaTotal ?? 0)],
          ["Total intervention TTC", fmtEur(view.totalInterventionTtc ?? 0), true],
        ]
      : [];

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
        <h2 className="text-base font-semibold">1. Équipe et budget de montage prévu</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="nbTechniciens" label="Nombre de techniciens" min="1" step="1" value={values.nbTechniciens} onChange={setValue} />
          <NumberField id="joursPrevus" label="Jours d'intervention prévus" min="0.5" step="0.5" value={values.joursPrevus} onChange={setValue} />
          <NumberField
            id="heuresParJour"
            label="Heures de travail par jour"
            min="1"
            max="12"
            step="0.5"
            value={values.heuresParJour}
            onChange={setValue}
          />
          <NumberField id="tauxHoraire" label="Taux horaire par technicien (€ HT)" min="0" step="1" value={values.tauxHoraire} onChange={setValue} />
          <NumberField
            id="fraisDeplacement"
            label="Déplacement, hôtel et repas (€ HT)"
            min="0"
            step="10"
            value={values.fraisDeplacement}
            onChange={setValue}
          />
          <NumberField
            id="fraisMateriel"
            label="Nacelle, levage et consommables (€ HT)"
            min="0"
            step="10"
            value={values.fraisMateriel}
            onChange={setValue}
          />
        </div>
      </form>

      <form
        className={"rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6 " + (view.ok ? "" : "opacity-50")}
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">2. Aléas sur site : attente, report et hors heures ouvrées</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="heuresAttente"
            label="Heures d'attente d'équipe sur site"
            min="0"
            step="0.5"
            hint="Ex. zone non dégagée ou courant 400 V absent à l'arrivée."
            value={values.heuresAttente}
            onChange={setValue}
          />
          <NumberField
            id="tauxAttenteEquipe"
            label="Tarif d'attente par heure d'équipe (€ HT)"
            min="0"
            step="5"
            value={values.tauxAttenteEquipe}
            onChange={setValue}
          />
          <SelectField
            id="replanification"
            label="Report avec deuxième déplacement ?"
            value={values.replanification}
            options={REPLANIF_OPTS}
            onChange={setValue}
          />
          <NumberField
            id="forfaitReplanif"
            label="Forfait de replanification (€ HT)"
            min="0"
            step="10"
            value={values.forfaitReplanif}
            onChange={setValue}
          />
          <NumberField
            id="delaiPrevenance"
            label="Délai de prévenance sans frais (jours ouvrés)"
            min="1"
            step="1"
            value={values.delaiPrevenance}
            onChange={setValue}
          />
          <NumberField
            id="heuresHorsOuvrees"
            label="Heures d'équipe de nuit / week-end / férié"
            min="0"
            step="0.5"
            value={values.heuresHorsOuvrees}
            onChange={setValue}
          />
          <NumberField
            id="pctMajoration"
            label="Majoration hors heures ouvrées (%)"
            min="0"
            max="150"
            step="5"
            value={values.pctMajoration}
            onChange={setValue}
          />
        </div>
      </form>

      <form
        className={"rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6 " + (view.ok ? "" : "opacity-50")}
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">3. Impact annuel sur votre activité de pose</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="installationsAn"
            label="Nombre d'installations sur site par an"
            min="1"
            step="1"
            value={values.installationsAn}
            onChange={setValue}
          />
          <NumberField
            id="pctChantiersBloques"
            label="Part des chantiers avec attente (%)"
            min="0"
            max="100"
            step="5"
            value={values.pctChantiersBloques}
            onChange={setValue}
          />
        </div>
      </form>

      {view.ok ? (
        <>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Résultats chiffrés (TVA normale à 20 %)</h2>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(niveau)}>{verdict?.texte}</p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Metric label="Montage prévu HT" value={fmtEur(view.coutBaseHt ?? 0)} />
              <Metric label="Surcoût attente + report + nuit" value={fmtEur(view.totalAleasHt ?? 0)} />
              <Metric label="Total intervention HT" value={fmtEur(view.totalInterventionHt ?? 0)} />
              <Metric label="Total intervention TTC" value={fmtEur(view.totalInterventionTtc ?? 0)} />
            </dl>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-mk-border text-left">
                  <th className="py-2 pr-3 font-medium">Poste</th>
                  <th className="py-2 text-right font-medium">Montant HT</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={String(row[0])} className={"border-b border-mk-border " + (row[2] ? "font-semibold" : "")}>
                    <td className="py-2 pr-3">{row[0]}</td>
                    <td className="py-2 text-right tabular-nums">{row[1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <Metric label="CA annuel montage de base" value={fmtEur(view.caAnnuelBase ?? 0)} />
              <Metric label="Attente annuelle non facturée" value={fmtEur(view.perteAnnuelleAttente ?? 0)} />
              <Metric
                label="Part du CA montage exposée"
                value={view.pctCaExpose === null || view.pctCaExpose === undefined ? "Non calculable" : fmtNum(view.pctCaExpose) + " %"}
              />
            </dl>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Clause prête à copier sur votre devis</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.mention}</pre>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <CopyButton text={view.mention ?? ""} label="Copier la clause" />
              <Link
                href="/signup?plan=free"
                className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
              >
                Créer un compte Free QuoteBuilder
              </Link>
              <Link
                href="/c/demo/rayonnage"
                className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
              >
                Voir la démo rayonnage
              </Link>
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
      {hint ? <p className="mt-1 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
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
