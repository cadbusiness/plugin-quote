"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeDevise,
} from "@/lib/marketing/verificateur-devis-devise-etrangere";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1343 et 1343-3, code monétaire et financier, article L. 112-2, code général des impôts, articles 266 (1 bis) et 289 (IV), lus sur Légifrance le 2 décembre 2026, le code de commerce, article L. 622-25 (extrait de la page Légifrance), avec le BOFiP BOI-TVA-DECLA-30-20-20-10 (version du 18 octobre 2013, § 380 à 410), les taux de référence de la BCE, la page de la BCEAO sur le franc CFA, la fiche Assurance Change Négociation de Bpifrance Assurance Export, et les arrêts Cass. 1re civ., 18 décembre 1990, n° 88-20.232, et Cass. com., 5 juin 2007, n° 05-21.767, textes intégraux lus sur Juricaf. Lectures retenues : le scénario défavorable est le pire des deux cas, devise en baisse ou en hausse de la variation testée ; l'acompte et la part couverte sont convertis au cours du devis ; la clause de partage joue sur la part ni payée d'avance ni couverte ; un prix en euros qui suit un cours, dans un contrat interne, est lu comme une indexation. Non traités : client consommateur, crypto-actifs, instruments financiers autres que le change à terme et l'assurance change, frais bancaires, comptabilisation des écarts de change, régime de TVA de l'opération.";

const BCE =
  "La BCE publie ses taux de référence vers 16 h, heure d'Europe centrale, chaque jour ouvré. Elle précise qu'ils sont publiés à titre d'information et déconseille de s'en servir comme cours de transaction : votre banque convertira à son propre cours. Le taux de référence sert à fixer le prix, pas à prédire ce que vous encaisserez au centime près.";

const NUM_LIMITS: Record<string, { min: string; max: string; step: string }> = {
  montant: { min: "0", max: "1000000000", step: "0.01" },
  taux: { min: "0", max: "1000000", step: "0.0001" },
  coutsEur: { min: "0", max: "1000000000", step: "0.01" },
  coutsDev: { min: "0", max: "1000000000", step: "0.01" },
  variation: { min: "0", max: "90", step: "0.1" },
  seuil: { min: "0", max: "90", step: "0.1" },
  acompte: { min: "0", max: "100", step: "0.1" },
  couvert: { min: "0", max: "100", step: "0.1" },
  delai: { min: "0", max: "3650", step: "1" },
};

type Controle = { id: string; point: string; statut: string; texte: string };

type DeviseView = {
  pmtLabel: string;
  R0Label: string;
  marge0Label: string;
  worstLabel: string;
  impactLabel: string;
  beLabel: string;
  nbBad: number;
  nbWarn: number;
  etat: string;
  verdict: string;
  xofTexte: string;
  tvaTexte: string;
  controles: Controle[];
  clause: string;
  actions: string[];
  message: string;
  recap: string;
};

export function VerificateurDevisDeviseEtrangereCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeDevise(values) as unknown as DeviseView, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La devise et le client</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="devise"
            label="Devise demandée"
            hint="Le franc CFA a une parité fixe avec l'euro : l'outil retient 655,957."
            value={values.devise}
            options={LABEL_SETS.devise}
            onChange={setValue}
          />
          <SelectField
            id="client"
            label="Client et opération"
            hint="Flux international : livraison à l'étranger, ou achats faits à l'étranger pour ce contrat."
            value={values.client}
            options={LABEL_SETS.client}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="usage"
            label="Usage de cette devise dans votre métier"
            hint="Compte seulement pour une opération entre professionnels réalisée en France."
            value={values.usage}
            options={LABEL_SETS.usage}
            onChange={setValue}
          />
          <SelectField
            id="mode"
            label="Prix et paiement"
            value={values.mode}
            options={LABEL_SETS.mode}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="tva"
            label="TVA sur la facture"
            hint="Export hors de l'Union ou client professionnel établi dans un autre État membre, par exemple."
            value={values.tva}
            options={LABEL_SETS.tva}
            onChange={setValue}
          />
          <SelectField
            id="tauxSource"
            label="Cours écrit dans le devis"
            value={values.tauxSource}
            options={LABEL_SETS.tauxSource}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le contrat et la couverture</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="clause"
            label="Clause de change"
            value={values.clause}
            options={LABEL_SETS.clause}
            onChange={setValue}
          />
          <SelectField
            id="couverture"
            label="Couverture"
            value={values.couverture}
            options={LABEL_SETS.couverture}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les montants</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="montant"
            label="Montant du devis, dans la monnaie du prix (HT)"
            hint="En devise si le prix est en devise, en euros sinon."
            value={values.montant}
            onChange={setValue}
          />
          <NumberField
            id="taux"
            label="Cours du devis : 1 euro = combien d'unités de devise"
            hint="Sens de cotation de la BCE : 1 euro = 1,0856 dollar le 2 décembre 2026."
            value={values.taux}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="coutsEur"
            label="Vos coûts payés en euros (HT)"
            value={values.coutsEur}
            onChange={setValue}
          />
          <NumberField
            id="coutsDev"
            label="Vos coûts payés dans la devise (montant en devise)"
            hint="Achats ou sous-traitance réglés dans la même devise : ils compensent une partie du risque."
            value={values.coutsDev}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="variation"
            label="Variation du cours testée, dans les deux sens (%)"
            value={values.variation}
            onChange={setValue}
          />
          <NumberField
            id="seuil"
            label="Seuil de la clause de partage (%)"
            hint="Utilisé seulement si la clause de partage est choisie."
            value={values.seuil}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="acompte"
            label="Acompte payé à la commande (% du prix)"
            value={values.acompte}
            onChange={setValue}
          />
          <NumberField
            id="couvert"
            label="Part couverte par la couverture (%)"
            value={values.couvert}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="delai"
            label="Jours entre le devis et le dernier paiement"
            value={values.delai}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric id="pmtOut" label="Paiement en devise" value={view.pmtLabel} />
          <Metric id="r0Out" label="Prix en euros au cours du devis" value={view.R0Label} />
          <Metric id="marge0Out" label="Marge au cours du devis" value={view.marge0Label} />
          <Metric id="worstOut" label="Marge dans le scénario défavorable" value={view.worstLabel} />
          <Metric id="impactOut" label="Effet du change sur la marge" value={view.impactLabel} />
          <Metric id="beOut" label="Cours de rupture, sans clause ni couverture" value={view.beLabel} />
          <Metric id="compteurs" label="Points bloquants / à revoir" value={view.nbBad + " / " + view.nbWarn} />
        </dl>
        <p id="verdict" className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.etat)}>{view.verdict}</p>
        <p className="mt-3 rounded-xl bg-[#fce8dc] px-4 py-3 text-sm leading-6">
          <strong>Le cours de la BCE.</strong> {BCE}
        </p>
        {view.xofTexte ? <p id="xofOut" className="mt-3 text-[13px] leading-5 text-mk-faint">{view.xofTexte}</p> : null}
        <p id="tvaTexteOut" className="mt-3 text-[13px] leading-5 text-mk-faint">{view.tvaTexte}</p>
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
        <h2 className="text-base font-semibold">Le courrier</h2>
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
