"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeGarantie,
} from "@/lib/marketing/verificateur-garantie-paiement-nouveau-client";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1336 à 1340, 2288 à 2320, 2321 et 2322, lus sur Légifrance le 1er décembre 2026, avec Cass. com., 13 mars 2024, n° 22-15.438 (F-B), Cass. com., 1er avril 2026, n° 24-13.364 (F-B) et Cass. com., 18 décembre 2019, n° 18-12.287 (inédit), textes lus sur le site de la Cour de cassation et sur Légifrance. Lectures retenues : la caution personne physique écrit elle-même la mention de l'article 2297 sous peine de nullité ; le plafond couvre le solde TTC et une marge pour les accessoires (choix de l'outil) ; l'engagement qui dépend de la dette du client est un cautionnement, quel que soit son titre. L'indice de risque et le seuil de 30 % d'acompte sont des repères de l'outil, pas des règles légales. Non traités : client consommateur, marchés publics, garantie de paiement de l'article 1799-1, sûretés réelles (gage, hypothèque, nantissement), cautionnement d'un crédit bancaire, client étranger, procédure collective du client, conditions d'une police d'assurance-crédit.";

export function VerificateurGarantiePaiementNouveauClientCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeGarantie(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Le client et la commande</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="profil" label="Profil du client" value={values.profil} options={LABEL_SETS.profil} onChange={setValue} />
          <SelectField id="historique" label="Historique avec vous" value={values.historique} options={LABEL_SETS.historique} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="info" label="Information financière dont vous disposez" value={values.info} options={LABEL_SETS.info} onChange={setValue} />
          <SelectField id="commande" label="Nature de la commande" value={values.commande} options={LABEL_SETS.commande} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Votre protection</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="reserve" label="Clause de réserve de propriété" value={values.reserve} options={LABEL_SETS.reserve} onChange={setValue} />
          <SelectField id="surete" label="Sûreté envisagée" value={values.surete} options={LABEL_SETS.surete} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="acte"
            label="Forme de l'engagement du garant"
            hint="Pour une assurance-crédit : l'agrément écrit de l'assureur sur ce client."
            value={values.acte}
            options={LABEL_SETS.acte}
            onChange={setValue}
          />
          <SelectField
            id="mention"
            label="Mention de la caution personne physique"
            hint="Article 2297 : la caution l'écrit elle-même, avec le montant maximal en lettres et en chiffres."
            value={values.mention}
            options={LABEL_SETS.mention}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="miseEnGarde" label="Mise en garde de la caution" value={values.miseEnGarde} options={LABEL_SETS.miseEnGarde} onChange={setValue} />
          <SelectField id="duree" label="Durée de la garantie" value={values.duree} options={LABEL_SETS.duree} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="suivi" label="Suivi après la signature" value={values.suivi} options={LABEL_SETS.suivi} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id="prix" label="Prix de la commande (€ HT)" value={values.prix} onChange={setValue} numeric />
          <TextField id="acompte" label="Acompte (% du prix TTC)" value={values.acompte} onChange={setValue} numeric />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id="tva" label="TVA (%)" value={values.tva} onChange={setValue} numeric />
          <TextField
            id="marge"
            label="Marge pour les accessoires (%)"
            hint="Intérêts de retard, pénalités et frais, en plus du solde. Choix de l'outil, pas un seuil légal."
            value={values.marge}
            onChange={setValue}
            numeric
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="capacite"
            label="Revenus et patrimoine déclarés par la caution (€, 0 si inconnu)"
            hint="Sert à comparer le plafond à la capacité de la caution personne physique."
            value={values.capacite}
            onChange={setValue}
            numeric
          />
          <TextField
            id="plafond"
            label="Plafond écrit dans l'acte (€, 0 si aucun)"
            hint="En principal et accessoires, TTC."
            value={values.plafond}
            onChange={setValue}
            numeric
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Niveau de risque du client" value={view.niveauLabel} />
          <Metric label="Solde TTC exposé" value={view.soldeLabel} />
          <Metric label="Plafond conseillé" value={view.plafondConseilleLabel} />
          <Metric label="Qualité de la sûreté" value={view.couvLabel} />
          <Metric label="Montant garanti probable" value={view.garantiProbableLabel} />
          <Metric label="Exposition sans sûreté" value={view.expoSansLabel} />
          <Metric label="Exposition si la sûreté tient" value={view.expoSiTientLabel} />
          <Metric label="Exposition retenue" value={view.expoRetenueLabel} />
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
