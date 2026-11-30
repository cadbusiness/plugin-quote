"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeReclamation,
} from "@/lib/marketing/verificateur-reclamation-livraison-non-conforme";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1226, 1231-3, 1353, 1604 à 1624, 1641, 1642, 1648 et 2254, et code de commerce, articles L. 110-4 et L. 133-3, lus sur Légifrance le 30 novembre 2026, avec Cass. com., 8 janvier 2002, n° 99-12.101, Cass. com., 17 février 2021, n° 18-15.012 (F-P) et Cass. com., 29 juin 2022, n° 20-19.258 (inédit), textes intégraux lus sur Juricaf et Légifrance. Lectures retenues : la réception sans réserve couvre les défauts apparents de conformité ; une réserve générale est traitée comme incertaine ; le délai de trois jours de l'article L. 133-3 est compté jours fériés non compris. Non traités : vente ou transport international, client consommateur, garantie légale de conformité des consommateurs, produits défectueux, assurance, clauses d'agréage propres à un secteur.";

export function VerificateurReclamationLivraisonNonConformeCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeReclamation(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La livraison</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="contrat" label="Nature du contrat" value={values.contrat} options={LABEL_SETS.contrat} onChange={setValue} />
          <SelectField id="transport" label="Transport" value={values.transport} options={LABEL_SETS.transport} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="nature" label="Ce que le client reproche" value={values.nature} options={LABEL_SETS.nature} onChange={setValue} />
          <SelectField
            id="apparence"
            label="Le défaut était-il apparent à la livraison ?"
            value={values.apparence}
            options={LABEL_SETS.apparence}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="reserves"
            label="Réserves faites par le client à la réception"
            value={values.reserves}
            options={LABEL_SETS.reserves}
            onChange={setValue}
          />
          <SelectField
            id="usage"
            label="La marchandise a-t-elle été utilisée ?"
            value={values.usage}
            options={LABEL_SETS.usage}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Vos documents</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="preuve" label="Ce que vous pouvez montrer" value={values.preuve} options={LABEL_SETS.preuve} onChange={setValue} />
          <SelectField
            id="notification"
            label="Notification écrite du client"
            value={values.notification}
            options={LABEL_SETS.notification}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="clauseOpposable"
            label="Votre clause de contrôle à réception est-elle opposable ?"
            value={values.clauseOpposable}
            options={LABEL_SETS.clauseOpposable}
            onChange={setValue}
          />
          <TextField
            id="clauseJours"
            label="Délai de réclamation de votre clause (jours, 0 si aucune)"
            hint="Utilisé pour comparer avec la date de la réclamation."
            value={values.clauseJours}
            onChange={setValue}
            numeric
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants et les délais</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id="prix" label="Prix de la commande (€ HT)" value={values.prix} onChange={setValue} numeric />
          <TextField
            id="conteste"
            label="Valeur de la marchandise contestée (€ HT)"
            value={values.conteste}
            onChange={setValue}
            numeric
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="annexe"
            label="Dommages annexes réclamés (€ HT)"
            hint="Arrêt de chantier, remplacement en urgence, frais de reprise."
            value={values.annexe}
            onChange={setValue}
            numeric
          />
          <TextField
            id="jours"
            label="Jours entre la réception et la réclamation écrite"
            hint="Jours fériés non compris. Sert au délai de trois jours du transport et à la clause."
            value={values.jours}
            onChange={setValue}
            numeric
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Qualification probable" value={view.qualifLabel} />
          <Metric label="Réclamation du client" value={view.recevLabel} />
          <Metric label="Recours contre le transporteur" value={view.recoursLabel} />
          <Metric label="Exposition maximale" value={view.expoMaxLabel} />
          <Metric label="Exposition si la réception sans réserve est retenue" value={view.expoSiReceptionLabel} />
          <Metric label="Exposition probable" value={view.expoProbableLabel} />
          <Metric label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.etat)}>{view.verdict}</p>
        <p className="mt-3 rounded-xl bg-[#fce8dc] px-4 py-3 text-sm leading-6">
          <strong>Qui doit prouver quoi.</strong> {view.preuveCharge}
        </p>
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
        <h2 className="text-base font-semibold">Le courrier au client</h2>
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
