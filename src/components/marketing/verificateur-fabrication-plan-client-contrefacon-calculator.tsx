"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeContrefacon,
  fmtEur,
} from "@/lib/marketing/verificateur-fabrication-plan-client-contrefacon";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code de la propriété intellectuelle, articles L513-1, L513-4, L521-1, L521-3, L521-10, L611-2, L613-3, L615-1, L615-5, L615-7, L615-8, L615-14, L712-1, L713-2, L716-4 et L716-4-2, lus sur Légifrance le 3 décembre 2026 ; articles L122-4, L123-1 et L335-3 cités sans relecture ce jour-là. Code civil, articles 1626 à 1630 (garantie d'éviction dans la vente), lus le même jour. Lectures retenues : le délai d'action est calculé à cinq ans de la dernière livraison, en supposant que le titulaire l'a connue le jour même ; s'il l'apprend plus tard, le délai part plus tard. La durée du titre suppose les annuités et prorogations payées. La redevance hypothétique est un ordre de grandeur, pas une estimation de condamnation : l'article L615-7 prévoit une somme forfaitaire supérieure aux redevances qui auraient été dues, et le juge peut retenir le manque à gagner, le préjudice moral et les bénéfices du contrefacteur. Non traités : brevet européen à effet unitaire, juridiction unifiée du brevet, modèles non enregistrés de l'Union européenne, droit des pays hors de France, concurrence déloyale et parasitisme, secret des affaires.";

const NUM_LIMITS: Record<string, { min: string; max: string; step: string }> = {
  quantite: { min: "0", max: "10000000", step: "1" },
  prixUnitaire: { min: "0", max: "1000000", step: "0.01" },
  tauxRedevance: { min: "0", max: "50", step: "0.1" },
};

type Controle = { id: string; point: string; statut: string; texte: string };

type ContrefaconView = {
  niveau: string;
  roleLabel: string;
  titreLabel: string;
  prescriptionLabel: string;
  ca: number;
  redevance: number;
  nbBad: number;
  nbWarn: number;
  etat: string;
  verdict: string;
  controles: Controle[];
  clause: string;
  actions: string[];
  message: string;
  recap: string;
};

export function VerificateurFabricationPlanClientContrefaconCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeContrefacon(values) as ContrefaconView, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La pièce et ses droits</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="origine"
            label="D'où vient la forme de la pièce ?"
            value={values.origine}
            options={LABEL_SETS.origine}
            onChange={setValue}
          />
          <SelectField
            id="droit"
            label="Droit de propriété intellectuelle connu"
            hint="Un brevet protège une solution technique, un modèle protège l'apparence, une marque protège un signe."
            value={values.droit}
            options={LABEL_SETS.droit}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="titulaire"
            label="Qui est titulaire de ce droit ?"
            hint="Ignoré si aucun droit n'est identifié."
            value={values.titulaire}
            options={LABEL_SETS.titulaire}
            onChange={setValue}
          />
          <SelectField
            id="verification"
            label="Vérification faite"
            value={values.verification}
            options={LABEL_SETS.verification}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le devis et le contexte</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="clause"
            label="Clause sur les plans et les droits dans le devis"
            value={values.clause}
            options={LABEL_SETS.clause}
            onChange={setValue}
          />
          <SelectField
            id="assurance"
            label="Assurance responsabilité civile"
            value={values.assurance}
            options={LABEL_SETS.assurance}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="destination"
            label="Où les pièces seront vendues"
            value={values.destination}
            options={LABEL_SETS.destination}
            onChange={setValue}
          />
          <SelectField
            id="volume"
            label="Volume"
            value={values.volume}
            options={LABEL_SETS.volume}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="alerte"
            label="Réclamation ou signal reçu"
            value={values.alerte}
            options={LABEL_SETS.alerte}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField
            id="dateDepot"
            label="Date de dépôt du titre (si connue)"
            hint="Brevet, modèle ou marque. Ignorée pour le droit d'auteur."
            value={values.dateDepot}
            onChange={setValue}
          />
          <DateField
            id="dateLivraison"
            label="Date de la dernière livraison"
            hint="Livrée ou prévue."
            value={values.dateLivraison}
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
          <NumberField
            id="quantite"
            label="Nombre de pièces"
            value={values.quantite}
            onChange={setValue}
          />
          <NumberField
            id="prixUnitaire"
            label="Prix unitaire (€ HT)"
            value={values.prixUnitaire}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="tauxRedevance"
            label="Taux de redevance hypothétique (%)"
            hint="Ordre de grandeur seulement : le juge fixe le préjudice au cas par cas."
            value={values.tauxRedevance}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric id="risqueOut" label="Niveau de risque" value={view.niveau} />
          <Metric id="roleOut" label="Votre position" value={view.roleLabel} />
          <Metric id="titreOut" label="Durée du titre" value={view.titreLabel} />
          <Metric id="prescriptionOut" label="Action du titulaire possible jusqu'au" value={view.prescriptionLabel} />
          <Metric id="caOut" label="Valeur des pièces (HT)" value={fmtEur(view.ca)} />
          <Metric id="redevanceOut" label="Redevance hypothétique" value={fmtEur(view.redevance)} />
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
  const limits = NUM_LIMITS[id];
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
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
