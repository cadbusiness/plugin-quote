"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeRib,
  fmtEur,
} from "@/lib/marketing/verificateur-changement-rib-fraude-virement";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1342, 1342-2, 1342-3 (paiement), 1302 et 1302-1 (restitution de l'indu), 1240 (responsabilité) et 2224 (prescription de cinq ans), lus sur Légifrance le 7 décembre 2026. Cour de cassation, chambre commerciale, 17 juin 2026, n° 24-13.306, publié au bulletin, texte intégral lu le même jour. Code monétaire et financier, articles L133-4 et L133-21 ; règlement (UE) 2024/886, article 5 quater (vérification du bénéficiaire), lu sur EUR-Lex ; code de commerce, articles L441-10 et D441-5 ; code pénal, article 313-1 ; code de procédure pénale, article 8 (six années révolues, version en vigueur au 7 décembre 2026, abrogée au 1er janvier 2029 par l'ordonnance 2025-1091, nouvel article non lu). Lectures retenues : l'action civile est calculée à cinq ans de la découverte, en supposant que la fraude ne pouvait pas être connue plus tôt ; l'action en paiement à cinq ans de l'échéance ; le délai pénal à six ans du virement, à titre indicatif. L'arrêt du 17 juin 2026 dit que le paiement n'est pas libératoire ; il ne tranche pas la part de faute de chacun, renvoyée à la cour d'appel de Lyon. Non traités : clients consommateurs, prélèvements et cartes, droit étranger, assurance cyber, responsabilité de la banque hors vérification du bénéficiaire.";

export function VerificateurChangementRibFraudeVirementCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeRib(values), [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La demande de changement</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="role" label="Votre position" value={values.role} options={LABEL_SETS.role} onChange={setValue} />
          <SelectField
            id="canal"
            label="Comment la demande est arrivée"
            hint="Le canal du message qui annonce le nouveau compte."
            value={values.canal}
            options={LABEL_SETS.canal}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="contreAppel"
            label="Vérification faite par un autre canal"
            hint="Le numéro habituel est celui de vos devis, factures ou contrats antérieurs."
            value={values.contreAppel}
            options={LABEL_SETS.contreAppel}
            onChange={setValue}
          />
          <SelectField
            id="pression"
            label="Urgence ou confidentialité demandée"
            value={values.pression}
            options={LABEL_SETS.pression}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le compte et la banque</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="vop"
            label="Résultat de la vérification du bénéficiaire"
            hint="Depuis le 9 octobre 2025, la banque compare le nom saisi et l'IBAN avant un virement en euros dans la zone euro."
            value={values.vop}
            options={LABEL_SETS.vop}
            onChange={setValue}
          />
          <SelectField
            id="pays"
            label="Le nouveau compte est ouvert dans"
            hint="Par rapport au pays du fournisseur."
            value={values.pays}
            options={LABEL_SETS.pays}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="validation"
            label="Validation interne du paiement"
            value={values.validation}
            options={LABEL_SETS.validation}
            onChange={setValue}
          />
          <SelectField
            id="documents"
            label="Pièces fournies avec la demande"
            value={values.documents}
            options={LABEL_SETS.documents}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le contexte</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="messagerie"
            label="Messagerie, de votre côté ou de l'autre"
            hint="Règles de transfert, connexions inconnues."
            value={values.messagerie}
            options={LABEL_SETS.messagerie}
            onChange={setValue}
          />
          <SelectField
            id="clause"
            label="Ce que disent vos devis et factures"
            value={values.clause}
            options={LABEL_SETS.clause}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="etat" label="Situation du virement" value={values.etat} options={LABEL_SETS.etat} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="dateDemande" label="Date de la demande de changement" value={values.dateDemande} onChange={setValue} />
          <DateField
            id="dateVirement"
            label="Date du virement"
            hint="Ignorée si rien n'est payé."
            value={values.dateVirement}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="dateEcheance" label="Échéance de la facture" value={values.dateEcheance} onChange={setValue} />
          <DateField
            id="dateDecouverte"
            label="Date de découverte de la fraude"
            hint="Ignorée si rien n'est payé."
            value={values.dateDecouverte}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField
            id="dateCalcul"
            label="Date de calcul"
            hint="Aujourd'hui, en général."
            value={values.dateCalcul}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="montantFacture" label="Montant de la facture (€ TTC)" value={values.montantFacture} onChange={setValue} />
          <NumberField
            id="montantVire"
            label="Montant viré vers le nouveau compte (€)"
            hint="Ignoré si rien n'est payé."
            value={values.montantVire}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="montantRecupere"
            label="Montant déjà récupéré par la banque (€)"
            hint="Si le virement est parti."
            value={values.montantRecupere}
            onChange={setValue}
          />
          <NumberField
            id="montantAVenir"
            label="Autres paiements programmés vers ce compte (€)"
            hint="Échéances suivantes, factures en attente."
            value={values.montantAVenir}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Niveau de risque" value={view.niveau} />
          <Metric label="Qui supporte la perte, en principe" value={view.perteLabel} />
          <Metric label="Somme non récupérée" value={fmtEur(view.perte)} />
          <Metric label="Facture toujours due" value={fmtEur(view.du)} />
          <Metric label="Paiements à bloquer vers ce compte" value={fmtEur(view.x.montantAVenir)} />
          <Metric label="Délai entre la demande et le virement" value={view.delaiLabel} />
          <Metric label="Action en paiement de la facture jusqu'au" value={view.actionPaiement} />
          <Metric label="Action civile contre l'auteur ou un tiers fautif jusqu'au" value={view.actionCivile} />
          <Metric label="Plainte pénale possible jusqu'au" value={view.actionPenale} />
          <Metric label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.etat)}>{view.verdict}</p>
        <p className="mt-3 rounded-xl bg-[#fce8dc] px-4 py-3 text-sm leading-6">{view.perteTexte}</p>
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
        <h2 className="text-base font-semibold">Le courrier</h2>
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
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type="date"
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
      />
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function NumberField({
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
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type="number"
        min="0"
        max="1000000000"
        step="0.01"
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
