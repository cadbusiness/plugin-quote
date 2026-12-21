"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeSousTraitance,
  fmtEur,
  fmtPct,
  pluriel,
} from "@/lib/marketing/verificateur-sous-traitance-rgpd-article-28";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Règlement (UE) 2016/679, articles 26, 28, 29, 30, 32, 33, 82 et 83, lus sur le site de la CNIL le 8 décembre 2026. Décision d'exécution (UE) 2021/915 de la Commission du 4 juin 2021 (clauses contractuelles types entre responsables du traitement et sous-traitants). Non traités : transferts hors de l'Union dans le détail, données de santé et hébergement de données de santé, responsables conjoints au delà du rappel de l'article 26, plafonds de responsabilité.";

export function VerificateurSousTraitanceRgpdArticle28Checker() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeSousTraitance(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Votre rôle et la forme du contrat</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="role"
            label="Votre rôle pour cette prestation"
            hint="Qui décide pourquoi et comment les données sont traitées ?"
            value={values.role}
            options={LABEL_SETS.role}
            onChange={setValue}
          />
          <SelectField id="ecrit" label="Forme du contrat" value={values.ecrit} options={LABEL_SETS.ecrit} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="description" label="Description du traitement" value={values.description} options={LABEL_SETS.description} onChange={setValue} />
          <SelectField id="sensibles" label="Nature des données" value={values.sensibles} options={LABEL_SETS.sensibles} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Ce que prévoit le document</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="instructions" label="Instructions du client" value={values.instructions} options={LABEL_SETS.instructions} onChange={setValue} />
          <SelectField
            id="confidentialite"
            label="Confidentialité du personnel"
            value={values.confidentialite}
            options={LABEL_SETS.confidentialite}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="securite" label="Sécurité" value={values.securite} options={LABEL_SETS.securite} onChange={setValue} />
          <SelectField
            id="sousTraitants"
            label="Sous-traitants ultérieurs"
            hint="Hébergeur, outil de tickets, envoi d'e-mails, sauvegardes."
            value={values.sousTraitants}
            options={LABEL_SETS.sousTraitants}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="assistance" label="Aide au client" value={values.assistance} options={LABEL_SETS.assistance} onChange={setValue} />
          <SelectField id="finContrat" label="Fin du contrat" value={values.finContrat} options={LABEL_SETS.finContrat} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="audits" label="Audits" value={values.audits} options={LABEL_SETS.audits} onChange={setValue} />
          <SelectField
            id="transferts"
            label="Transferts hors de l'Union"
            value={values.transferts}
            options={LABEL_SETS.transferts}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="violation"
            label="Notification des violations"
            value={values.violation}
            options={LABEL_SETS.violation}
            onChange={setValue}
          />
          <NumberField
            id="delaiHeures"
            label="Délai demandé pour prévenir le client (heures)"
            hint="Compté à partir du moment où vous avez connaissance de l'incident."
            min="0"
            max="720"
            step="1"
            value={values.delaiHeures}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Ce que le cadre vous coûte</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="joursMiseEnPlace"
            label="Temps de mise en place (jours)"
            hint="Relecture, annexes, contrats de vos propres sous-traitants."
            min="0"
            max="100"
            step="0.5"
            value={values.joursMiseEnPlace}
            onChange={setValue}
          />
          <NumberField
            id="joursAuditAn"
            label="Audits et questionnaires (jours par an)"
            min="0"
            max="50"
            step="0.5"
            value={values.joursAuditAn}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="tjm" label="Tarif journalier (€ HT)" min="0" max="10000" step="1" value={values.tjm} onChange={setValue} />
          <NumberField
            id="montantAnnuel"
            label="Montant annuel du devis (€ HT)"
            min="0"
            max="100000000"
            step="0.01"
            value={values.montantAnnuel}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="dureeAns" label="Durée du contrat (ans)" min="1" max="20" step="1" value={values.dureeAns} onChange={setValue} />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Niveau" value={view.niveau} />
          <Metric label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
          <Metric
            label="Temps qui reste au client sur ses 72 heures"
            value={view.reste === null ? "Pas de délai chiffré" : pluriel(view.reste, "heure", "heures")}
          />
          <Metric label="Mise en place du cadre (HT)" value={fmtEur(view.coutMise)} />
          <Metric label="Audits sur la durée du contrat (HT)" value={fmtEur(view.coutAudits)} />
          <Metric label="Coût total du cadre RGPD (HT)" value={fmtEur(view.coutTotal)} />
          <Metric label="Part du contrat sur sa durée" value={fmtPct(view.part)} />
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
              {view.controles.map((row: { id: string; point: string; statut: string; texte: string }) => (
                <tr key={row.id} className={rowClass(row.statut)}>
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
