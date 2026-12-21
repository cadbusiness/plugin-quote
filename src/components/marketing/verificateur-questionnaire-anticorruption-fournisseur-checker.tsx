"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeQuestionnaire,
  fmtEur,
  fmtPct,
  pluriel,
} from "@/lib/marketing/verificateur-questionnaire-anticorruption-fournisseur";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Loi n° 2016-1691 du 9 décembre 2016, article 17 (version en vigueur depuis le 15 juin 2025), et code pénal, articles 445-1 et 445-2, lus sur Légifrance le 8 décembre 2026. Agence française anticorruption : fiches pratiques sur l'évaluation des tiers au regard du risque corruptif, et guide pratique anticorruption à destination des PME et des petites ETI (décembre 2021). Non traités : devoir de vigilance, reporting de durabilité, régimes étrangers, cas où c'est vous qui êtes assujetti.";

export function VerificateurQuestionnaireAnticorruptionFournisseurChecker() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeQuestionnaire(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Le client</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="effectifClient"
            label="Effectif du client ou de son groupe (salariés)"
            hint="Groupe dont la société mère a son siège en France : comptez l'effectif du groupe."
            min="0"
            max="1000000"
            step="1"
            value={values.effectifClient}
            onChange={setValue}
          />
          <NumberField
            id="caClientM"
            label="Chiffre d'affaires du client, consolidé s'il y a lieu (millions d'euros)"
            min="0"
            max="1000000"
            step="0.1"
            value={values.caClientM}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="montantAnnuel"
            label="Montant annuel du devis (€ HT)"
            min="0"
            max="100000000"
            step="0.01"
            value={values.montantAnnuel}
            onChange={setValue}
          />
          <NumberField id="dureeAns" label="Durée du contrat (ans)" min="1" max="20" step="1" value={values.dureeAns} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Votre situation</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="identite"
            label="Identification de votre société"
            hint="Kbis, actionnaires, bénéficiaires effectifs."
            value={values.identite}
            options={LABEL_SETS.identite}
            onChange={setValue}
          />
          <SelectField id="signataire" label="Qui signe le questionnaire" value={values.signataire} options={LABEL_SETS.signataire} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="codeConduite" label="Code de conduite" value={values.codeConduite} options={LABEL_SETS.codeConduite} onChange={setValue} />
          <SelectField
            id="formation"
            label="Sensibilisation des personnes exposées"
            value={values.formation}
            options={LABEL_SETS.formation}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="cadeaux"
            label="Règle sur les cadeaux et invitations"
            value={values.cadeaux}
            options={LABEL_SETS.cadeaux}
            onChange={setValue}
          />
          <SelectField
            id="intermediaires"
            label="Intermédiaires dans la relation"
            hint="Agent commercial, apporteur d'affaires, consultant."
            value={values.intermediaires}
            options={LABEL_SETS.intermediaires}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="acteursPublics"
            label="Relations avec des acteurs publics"
            value={values.acteursPublics}
            options={LABEL_SETS.acteursPublics}
            onChange={setValue}
          />
          <SelectField
            id="antecedents"
            label="Poursuites ou condamnations"
            value={values.antecedents}
            options={LABEL_SETS.antecedents}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="sousTraitants"
            label="Sous-traitants sur le contrat"
            value={values.sousTraitants}
            options={LABEL_SETS.sousTraitants}
            onChange={setValue}
          />
          <SelectField
            id="compte"
            label="Compte bancaire pour les paiements"
            value={values.compte}
            options={LABEL_SETS.compte}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Ce que le client vous demande de signer</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="resiliation" label="Clause de résiliation" value={values.resiliation} options={LABEL_SETS.resiliation} onChange={setValue} />
          <SelectField id="audit" label="Clause d'audit" value={values.audit} options={LABEL_SETS.audit} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="valeurCadeau"
            label="Votre cadeau habituel par personne et par an (€)"
            min="0"
            max="100000"
            step="0.01"
            value={values.valeurCadeau}
            onChange={setValue}
          />
          <NumberField
            id="plafondCadeau"
            label="Plafond de la politique cadeaux du client (€)"
            hint="0 si le client interdit tout cadeau."
            min="0"
            max="100000"
            step="0.01"
            value={values.plafondCadeau}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="delaiDemande"
            label="Délai de réponse demandé par le client (jours)"
            min="0"
            max="365"
            step="1"
            value={values.delaiDemande}
            onChange={setValue}
          />
          <NumberField
            id="delaiNecessaire"
            label="Délai dont vous avez besoin (jours)"
            min="0"
            max="365"
            step="1"
            value={values.delaiNecessaire}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Ce que le cadre vous coûte</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="heuresReponse"
            label="Temps de réponse au questionnaire (heures)"
            hint="Rassembler les pièces, remplir, faire signer."
            min="0"
            max="1000"
            step="0.5"
            value={values.heuresReponse}
            onChange={setValue}
          />
          <NumberField
            id="tauxHoraire"
            label="Taux horaire interne (€)"
            min="0"
            max="10000"
            step="0.01"
            value={values.tauxHoraire}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="joursMiseEnPlace"
            label="Mise en place des mesures de base (jours)"
            hint="Code de conduite, règle cadeaux, contrat de l'agent, sensibilisation."
            min="0"
            max="100"
            step="0.5"
            value={values.joursMiseEnPlace}
            onChange={setValue}
          />
          <NumberField
            id="tarifJour"
            label="Tarif journalier de cette mise en place (€)"
            min="0"
            max="10000"
            step="0.01"
            value={values.tarifJour}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="heuresSuiviAn"
            label="Suivi pendant le contrat (heures par an)"
            hint="Questionnaires de mise à jour et accompagnement des audits."
            min="0"
            max="1000"
            step="0.5"
            value={values.heuresSuiviAn}
            onChange={setValue}
          />
          <NumberField
            id="commissionPct"
            label="Commission de l'intermédiaire (% du montant HT)"
            hint="0 s'il n'y a pas d'intermédiaire."
            min="0"
            max="100"
            step="0.01"
            value={values.commissionPct}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Client au-dessus des seuils de l'article 17" value={view.assujetti ? "Oui" : "Non"} />
          <Metric label="Niveau" value={view.niveau} />
          <Metric label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
          <Metric label="Réponse au questionnaire (HT)" value={fmtEur(view.coutReponse)} />
          <Metric label="Mise en place des mesures de base (HT)" value={fmtEur(view.coutMise)} />
          <Metric label="Suivi sur la durée du contrat (HT)" value={fmtEur(view.coutSuivi)} />
          <Metric label="Coût total du cadre (HT)" value={fmtEur(view.coutTotal)} />
          <Metric label="Part du contrat sur sa durée" value={view.part === null ? "Montant du devis à indiquer" : fmtPct(view.part)} />
          <Metric label="Commission de l'intermédiaire par an (HT)" value={fmtEur(view.commissionAn)} />
          <Metric label="Cadeau au-dessus du plafond du client" value={fmtEur(view.ecartCadeau)} />
          <Metric label="Jours qui manquent pour répondre" value={pluriel(view.joursManquants, "jour", "jours")} />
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
        <h2 className="text-base font-semibold">Le courriel au service achats</h2>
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
