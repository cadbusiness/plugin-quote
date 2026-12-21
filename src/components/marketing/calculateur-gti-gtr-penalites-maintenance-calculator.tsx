"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeSla,
  fmtDateHeure,
  fmtDuree,
  fmtEur,
  fmtPct,
} from "@/lib/marketing/calculateur-gti-gtr-penalites-maintenance";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1231-5 (clause pénale), 1231-3 (dommage prévisible) et 1170 (obligation essentielle) ; code du travail, article L3133-1 (fêtes légales) ; Cour de cassation, chambre commerciale, 29 juin 2010, n° 09-11.841 (Faurecia). Textes lus le 9 décembre 2026 dans leur version reprise de Légifrance. CCAG-TIC (arrêté du 30 mars 2021), article 14, pour comparaison avec les marchés publics. Jours fériés propres à l'Alsace et à la Moselle non pris en compte ; changement d'heure non pris en compte.";

export function CalculateurGtiGtrPenalitesMaintenanceCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeSla(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const limite = (t: number | null) =>
    t !== null ? fmtDateHeure(t) : view.appel === null ? "Appel à indiquer" : !view.plageOk ? "Plage à corriger" : "Non calculable";
  const retard = (m: number | null, p: number, quoi: string) =>
    m === null ? quoi : m === 0 ? "Aucun" : fmtDuree(m) + " (" + fmtEur(p) + ")";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">{"L'appel"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="appelDate" label="Date de réception de l'appel" value={values.appelDate} onChange={setValue} />
          <TimeField id="appelHeure" label="Heure de réception de l'appel" value={values.appelHeure} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Votre engagement</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="plage" label="Plage de service" value={values.plage} options={LABEL_SETS.plage} onChange={setValue} />
          <SelectField id="feries" label="Jours fériés" value={values.feries} options={LABEL_SETS.feries} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="debutPlage"
            label="Début de la plage (heure)"
            hint="Ignoré en 24 heures sur 24."
            min="0"
            max="23"
            step="1"
            value={values.debutPlage}
            onChange={setValue}
          />
          <NumberField id="finPlage" label="Fin de la plage (heure)" min="1" max="24" step="1" value={values.finPlage} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="gtiHeures"
            label="GTI, délai d'intervention (heures)"
            min="0"
            max="720"
            step="0.25"
            value={values.gtiHeures}
            onChange={setValue}
          />
          <NumberField
            id="gtrHeures"
            label="GTR, délai de rétablissement (heures)"
            min="0"
            max="720"
            step="0.25"
            value={values.gtrHeures}
            onChange={setValue}
          />
        </div>
        <div className="mt-4">
          <NumberField
            id="suspensionHeures"
            label="Suspension du décompte du fait du client (heures comptées dans la plage)"
            hint="Accès refusé, site fermé, interlocuteur absent : le temps est ajouté aux deux échéances."
            min="0"
            max="720"
            step="0.25"
            value={values.suspensionHeures}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Ce qui s'est passé"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="arriveeDate" label="Date d'arrivée du technicien" value={values.arriveeDate} onChange={setValue} />
          <TimeField id="arriveeHeure" label="Heure d'arrivée du technicien" value={values.arriveeHeure} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="finDate" label="Date de remise en service" value={values.finDate} onChange={setValue} />
          <TimeField id="finHeure" label="Heure de remise en service" value={values.finHeure} onChange={setValue} />
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">Laissez ces champs vides pour connaître seulement les heures limites.</p>
        <h2 className="mt-6 text-base font-semibold">Vos pénalités</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="penaliteGti"
            label="Pénalité par heure de retard sur la GTI (€ HT)"
            min="0"
            max="100000"
            step="0.01"
            value={values.penaliteGti}
            onChange={setValue}
          />
          <NumberField
            id="penaliteGtr"
            label="Pénalité par heure de retard sur la GTR (€ HT)"
            min="0"
            max="100000"
            step="0.01"
            value={values.penaliteGtr}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="calcul" label="Calcul du retard" value={values.calcul} options={LABEL_SETS.calcul} onChange={setValue} />
          <NumberField
            id="redevance"
            label="Redevance mensuelle du contrat (€ HT)"
            min="0"
            max="10000000"
            step="0.01"
            value={values.redevance}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="plafondPct"
            label="Plafond mensuel des pénalités (% de la redevance, 0 = aucun)"
            min="0"
            max="1000"
            step="0.1"
            value={values.plafondPct}
            onChange={setValue}
          />
          <NumberField
            id="dejaMois"
            label="Pénalités déjà retenues ce mois-ci (€ HT)"
            min="0"
            max="10000000"
            step="0.01"
            value={values.dejaMois}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">La clause proposée par le client</h2>
        <p className="mt-2 text-[13px] leading-5 text-mk-faint">
          Le calcul de comparaison compte toujours 24 heures sur 24, 7 jours sur 7, sans jour férié, avec les mêmes GTI, GTR et heures.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField
            id="penaliteGtiClient"
            label="Pénalité GTI du client (€ HT par heure)"
            min="0"
            max="100000"
            step="0.01"
            value={values.penaliteGtiClient}
            onChange={setValue}
          />
          <NumberField
            id="penaliteGtrClient"
            label="Pénalité GTR du client (€ HT par heure)"
            min="0"
            max="100000"
            step="0.01"
            value={values.penaliteGtrClient}
            onChange={setValue}
          />
          <NumberField
            id="plafondClientPct"
            label="Plafond du client (% de la redevance mensuelle, 0 = aucun)"
            min="0"
            max="1000"
            step="0.1"
            value={values.plafondClientPct}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Heure limite d'intervention (GTI)" value={limite(view.echGti)} />
          <Metric label="Retard sur la GTI" value={retard(view.retardGti, view.penGti, "Heure d'arrivée à indiquer")} />
          <Metric label="Heure limite de remise en service (GTR)" value={limite(view.echGtr)} />
          <Metric label="Retard sur la GTR" value={retard(view.retardGtr, view.penGtr, "Heure de remise en service à indiquer")} />
          <Metric label="Pénalités avant plafond (HT)" value={fmtEur(view.total)} />
          <Metric label="Plafond disponible ce mois-ci (HT)" value={view.plafondMois === null ? "Aucun plafond" : fmtEur(view.plafondMois)} />
          <Metric label="Pénalités retenues (HT)" value={fmtEur(view.retenu)} />
          <Metric label="Part de la redevance mensuelle" value={view.part === null ? "Redevance à indiquer" : fmtPct(view.part)} />
          <Metric label="Même panne avec la clause du client (HT)" value={fmtEur(view.retenuC)} />
          <Metric
            label="Part de la redevance annuelle, clause du client"
            value={view.partAnC === null ? "Redevance à indiquer" : fmtPct(view.partAnC)}
          />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdictClass)}>{view.verdict}</p>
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
              {view.controles.map((row: { id: string; label: string; statut: string; texte: string }) => (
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
        <h2 className="text-base font-semibold">La clause à écrire dans votre devis</h2>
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
        <h2 className="text-base font-semibold">Le courriel au client</h2>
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
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input id={id} type="date" className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)} />
    </div>
  );
}

function TimeField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input id={id} type="time" className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)} />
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
