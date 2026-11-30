"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeObligation,
} from "@/lib/marketing/verificateur-obligation-moyens-resultat";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1103, 1112-1, 1119, 1170, 1218, 1231-1, 1231-3 et 1353, lus le 30 novembre 2026, avec Cass. com., 22 octobre 1996, n° 93-18.632 (Chronopost, publié au Bulletin), Cass. 3e civ., 5 novembre 2020, n° 19-10.857, Cass. com., 12 mai 2021, n° 19-18.593, Cass. 1re civ., 11 mai 2022, n° 20-19.732 (publié au Bulletin) et Cass. 3e civ., 9 octobre 2025, n° 23-23.924. Lectures retenues : la qualification est un indice calculé à partir de vos réponses (promesse écrite, type de prestation, aléa, données du client, maîtrise, conditions générales), pas une décision ; les seuils de 10 % et 25 % du prix pour le plafond sont des repères de prudence de l'outil, pas des seuils fixés par la loi. Cas non traités : garanties légales des constructeurs (articles 1792 et suivants), garantie des vices cachés, responsabilité du fait des produits défectueux, contrats avec un consommateur, transport soumis à un régime propre, assurance.";

export function VerificateurObligationMoyensResultatCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeObligation(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La prestation</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="prestation" label="Type de prestation" value={values.prestation} options={LABEL_SETS.prestation} onChange={setValue} />
          <SelectField id="engagement" label="Ce que dit le devis" value={values.engagement} options={LABEL_SETS.engagement} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="alea" label="Part d'aléa dans le résultat" value={values.alea} options={LABEL_SETS.alea} onChange={setValue} />
          <SelectField id="donnees" label="Données fournies par le client" value={values.donnees} options={LABEL_SETS.donnees} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="maitrise" label="Qui touche à l'ouvrage" value={values.maitrise} options={LABEL_SETS.maitrise} onChange={setValue} />
          <SelectField
            id="securite"
            label="La prestation touche-t-elle la sécurité des personnes ?"
            value={values.securite}
            options={LABEL_SETS.securite}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Vos documents</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="clauseQualif"
            label="Vos conditions générales sur la nature de l'engagement"
            value={values.clauseQualif}
            options={LABEL_SETS.clauseQualif}
            onChange={setValue}
          />
          <SelectField id="preuve" label="Ce que vous pouvez montrer" value={values.preuve} options={LABEL_SETS.preuve} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="clauseLimite" label="Clause de responsabilité" value={values.clauseLimite} options={LABEL_SETS.clauseLimite} onChange={setValue} />
          <SelectField
            id="essentielle"
            label="Le plafond porte-t-il sur l'obligation essentielle ?"
            hint="L'obligation essentielle, c'est ce pour quoi le client a signé."
            value={values.essentielle}
            options={LABEL_SETS.essentielle}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="incident" label="Où en êtes-vous" value={values.incident} options={LABEL_SETS.incident} onChange={setValue} />
          <TextField id="prix" label="Prix de la commande (€ HT)" value={values.prix} onChange={setValue} numeric />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="prejudice"
            label="Montant réclamé par le client (€ HT)"
            hint="Laissez 0 s'il n'y a pas de réclamation."
            value={values.prejudice}
            onChange={setValue}
            numeric
          />
          <TextField
            id="plafondPct"
            label="Plafond de la clause (% du prix HT)"
            hint="Utilisé seulement si la clause est un plafond."
            value={values.plafondPct}
            onChange={setValue}
            numeric
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Qualification probable" value={view.qualifLabel} />
          <Metric label="Plafond de la clause" value={view.plafondLabel} />
          <Metric label="Exposition avec la clause" value={view.expoAvecLabel} />
          <Metric label="Exposition si la clause est écartée" value={view.expoSansLabel} />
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
