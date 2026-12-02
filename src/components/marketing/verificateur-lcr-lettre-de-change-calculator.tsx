"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeLcr,
  fmtEur,
  pluriel,
} from "@/lib/marketing/verificateur-lcr-lettre-de-change";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code de commerce, articles L441-10, L511-1, L511-1-1, L511-12, L511-15 à L511-21, L511-38, L511-39, L511-43 à L511-45, L511-78, L512-1 et L512-6, et code de procédure civile, article 1405, lus sur Légifrance le 2 décembre 2026 (certains articles par leur reprise publique intégrale), avec Cass. com., 2 juin 2015, n° 14-13.775 (lu dans son résumé publié) et Cass. com., 12 juin 2024, n° 22-21.573 (lu dans deux commentaires). Codes motifs de rejet et seuil de 1 524 € : guide de la Centrale des incidents de paiement sur effets de la Banque de France, lu dans des extraits publics, pas en entier. Lectures retenues : l'échéance maximale est calculée sur la formule que vous choisissez ; l'escompte est estimé en jours calendaires sur une base de 360 jours, sans jours de banque ; les pénalités en jours calendaires sur 365 jours. Taux et commissions sont des hypothèses à remplacer. Non traités : délais propres à certains secteurs (transport, denrées périssables), export et outre-mer, chèque, virement, prélèvement SEPA, protêt et ses frais, effets à l'étranger, procédure collective du client au-delà de la déclaration de créance.";

const NUM_LIMITS: Record<string, { min: string; max: string; step: string }> = {
  delaiLibre: { min: "0", max: "365", step: "1" },
  montantDu: { min: "0", max: "1000000000", step: "0.01" },
  montantEffet: { min: "0", max: "1000000000", step: "0.01" },
  tauxEscompte: { min: "0", max: "50", step: "0.01" },
  commission: { min: "0", max: "100000", step: "0.01" },
  tauxPenalites: { min: "0", max: "50", step: "0.01" },
};

type LcrView = {
  x: { escompte: string; etat: string };
  controles: { id: string; point: string; statut: string; texte: string }[];
  nbBad: number;
  nbWarn: number;
  etat: string;
  verdict: string;
  echeanceMaxLabel: string;
  ecartJours: number;
  natureLabel: string;
  engagementLabel: string;
  agiosLabel: string;
  netLabel: string;
  penalites: number;
  retard: number;
  limiteTitreLabel: string;
  clause: string;
  message: string;
  actions: string[];
  recap: string;
};

export function VerificateurLcrLettreDeChangeCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeLcr(values) as unknown as LcrView, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">{"L'effet"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="forme"
            label="Forme de l'effet"
            hint="Une LCR envoyée par fichier sans titre papier n'est pas juridiquement une lettre de change."
            value={values.forme}
            options={LABEL_SETS.forme}
            onChange={setValue}
          />
          <SelectField
            id="mentions"
            label="Mentions du titre"
            hint="Pour un titre papier ou électronique : article L511-1 (lettre de change) ou L512-1 (billet à ordre)."
            value={values.mentions}
            options={LABEL_SETS.mentions}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="acceptation"
            label="Acceptation par le client"
            value={values.acceptation}
            options={LABEL_SETS.acceptation}
            onChange={setValue}
          />
          <SelectField id="aval" label="Aval" value={values.aval} options={LABEL_SETS.aval} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="accord"
            label="Ce qui est convenu avec le client"
            value={values.accord}
            options={LABEL_SETS.accord}
            onChange={setValue}
          />
          <SelectField
            id="delaiType"
            label="Délai de paiement convenu"
            hint="Les deux méthodes du « 45 jours fin de mois » sont admises : écrivez celle que vous appliquez."
            value={values.delaiType}
            options={LABEL_SETS.delaiType}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="delaiLibre"
            label="Délai en jours (seulement pour « Autre délai »)"
            value={values.delaiLibre}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id="dateFacture" label="Date de la facture" value={values.dateFacture} onChange={setValue} />
          <TextField
            id="dateReception"
            label="Date de réception ou de fin de prestation"
            hint="Sert seulement si aucun délai n'est convenu."
            value={values.dateReception}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id="dateEcheance" label="Échéance écrite sur l'effet" value={values.dateEcheance} onChange={setValue} />
          <TextField
            id="dateCalcul"
            label="Date de calcul"
            hint="Aujourd'hui, ou la date de remise à l'escompte."
            value={values.dateCalcul}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="montantDu"
            label="Montant restant dû selon la facture (€ TTC)"
            hint="Après acompte et avoirs."
            value={values.montantDu}
            onChange={setValue}
          />
          <TextField id="montantEffet" label="Montant de l'effet (€)" value={values.montantEffet} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="escompte" label="Encaissement" value={values.escompte} options={LABEL_SETS.escompte} onChange={setValue} />
          <TextField
            id="tauxEscompte"
            label="Taux d'escompte annuel (%)"
            hint="Hypothèse : remplacez-le par le taux de votre banque."
            value={values.tauxEscompte}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            id="commission"
            label="Commission fixe de la banque (€)"
            hint="Hypothèse, hors TVA éventuelle."
            value={values.commission}
            onChange={setValue}
          />
          <TextField
            id="tauxPenalites"
            label="Taux des pénalités de retard de vos conditions (% par an)"
            hint="Au moins trois fois le taux d'intérêt légal (article L441-10)."
            value={values.tauxPenalites}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"Après l'échéance"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="etat" label="État" value={values.etat} options={LABEL_SETS.etat} onChange={setValue} />
          <SelectField
            id="motif"
            label="Motif du rejet (avis de la banque)"
            hint="Codes de la Banque de France pour les LCR et BOR impayés."
            value={values.motif}
            options={LABEL_SETS.motif}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric id="maxOut" label="Échéance maximale de la formule" value={view.echeanceMaxLabel} />
          <Metric id="ecartOut" label="Écart avec l'échéance écrite" value={ecartLabel(view)} />
          <Metric id="natureOut" label="Nature juridique" value={view.natureLabel} />
          <Metric id="engagementOut" label="Engagement du client" value={view.engagementLabel} />
          <Metric id="agiosOut" label="Agios d'escompte estimés" value={view.x.escompte === "oui" ? view.agiosLabel : "Sans escompte"} />
          <Metric id="netOut" label="Montant crédité" value={view.netLabel} />
          <Metric id="penalitesOut" label="Pénalités et indemnité (si impayé)" value={penalitesLabel(view)} />
          <Metric id="limiteOut" label="Action sur le titre jusqu'au" value={view.limiteTitreLabel} />
          <Metric id="compteurs" label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
        </dl>
        <p id="verdict" className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.etat)}>{view.verdict}</p>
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
            <tbody id="controles">
              {view.controles.map((row) => (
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
        <h2 className="text-base font-semibold">La clause à écrire dans vos devis</h2>
        <pre id="clauseOut" className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.clause} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">{"Ce qu'il faut faire"}</h2>
        <ul id="actions" className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-mk-ink">
          {view.actions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le courrier au client</h2>
        <pre id="message" className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.message}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.message} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Récapitulatif</h2>
        <pre id="recapOut" className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.recap}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.recap} />
        </div>
      </section>
    </div>
  );
}

function ecartLabel(view: LcrView) {
  if (!Number.isFinite(view.ecartJours)) return "Dates à saisir";
  if (view.ecartJours > 0) return (pluriel as (n: number, s: string, p?: string) => string)(view.ecartJours, "jour") + " de trop";
  return "Aucun dépassement";
}

function penalitesLabel(view: LcrView) {
  if (view.x.etat !== "impayee") return "Sans objet";
  return fmtEur(view.penalites) + " + " + (view.retard > 0 ? "40 €" : "0 €");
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
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  const limits = NUM_LIMITS[id];
  const date = DATE_IDS.includes(id);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type={date ? "date" : "number"}
        min={limits?.min}
        max={limits?.max}
        step={limits?.step}
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
      />
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function Metric({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd id={id} className="text-lg font-semibold tabular-nums text-mk-accent">{value}</dd>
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
