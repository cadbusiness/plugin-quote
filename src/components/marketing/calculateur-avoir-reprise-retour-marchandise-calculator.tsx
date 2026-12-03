"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeReprise,
  fmtEur,
  fmtPct,
} from "@/lib/marketing/calculateur-avoir-reprise-retour-marchandise";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1193 (modification du contrat par consentement mutuel), 1217 (sanctions de l'inexécution), 1229 (résolution et restitutions), 1231-5 (clause pénale et modération) et 1352 à 1352-9 (restitutions), lus sur Légifrance le 3 décembre 2026. Code général des impôts, article 272 (TVA imputée ou remboursée lorsque la vente est annulée ou résiliée) et article 289, I, 5 (document qui modifie la facture initiale), avec leur abrogation au 1er janvier 2027 par l'ordonnance n° 2025-1247 du 17 décembre 2025 : les articles du code des impositions sur les biens et services qui les reprennent n'ont pas été lus. BOFiP BOI-TVA-DECLA-30-20-20-20, § 190 à 270 (note d'avoir, facture rectificative, rabais « net de taxes »). Code de commerce, article L442-1, I, 2° (déséquilibre significatif), version en vigueur depuis le 20 août 2026. Cass. com., 31 mars 2021, n° 19-15.913, inédit. Lectures retenues : l'outil applique des décotes d'exemple (10 % pour un standard modifié et pour des pièces déballées, 40 % pour des pièces utilisées, 70 % pour des pièces abîmées, 100 % pour du sur mesure ou de la matière dédiée), qui ne sont pas des taux légaux ; les frais de restockage sont calculés sur le prix hors taxes repris, et l'avoir est net de ces frais ; le coût d'immobilisation est proportionnel au coût de revient et à la durée avant la revente. Non traités : vente à un consommateur, droit de rétractation (voir l'article sur les très petites entreprises), garantie des vices cachés, non-conformité (voir l'article sur la livraison non conforme), qualification des frais de restockage en matière de TVA, ventes internationales, fiscalité de l'avoir pour le client, procédures collectives.";

const NUM_LIMITS: Record<string, { min: string; max: string; step: string }> = {
  quantite: { min: "0", max: "10000000", step: "1" },
  prixUnitaire: { min: "0", max: "1000000", step: "0.01" },
  quantiteRendue: { min: "0", max: "10000000", step: "1" },
  tva: { min: "0", max: "25", step: "0.1" },
  dejaPaye: { min: "0", max: "100000000", step: "0.01" },
  tauxRestockage: { min: "0", max: "100", step: "0.1" },
  coutRevient: { min: "0", max: "1000000", step: "0.01" },
  coutReception: { min: "0", max: "100000", step: "0.01" },
  transportRetour: { min: "0", max: "10000000", step: "0.01" },
  tauxStock: { min: "0", max: "100", step: "0.1" },
  moisStock: { min: "0", max: "120", step: "1" },
};

type Controle = { id: string; point: string; statut: string; texte: string };

type RepriseView = {
  niveau: string;
  brut: number;
  fraisRetenus: number;
  avoirHt: number;
  avoirTva: number;
  avoirTtc: number;
  soldeLabel: string;
  coutsTotal: number;
  plancherTaux: number;
  net: number;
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

export function CalculateurAvoirRepriseRetourMarchandiseCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeReprise(values) as RepriseView, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La demande de retour</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="fondement"
            label="Pourquoi le client veut rendre"
            hint="Un client qui a reçu ce qu'il a commandé n'a pas de droit de retour entre professionnels."
            value={values.fondement}
            options={LABEL_SETS.fondement}
            onChange={setValue}
          />
          <SelectField
            id="accord"
            label="Accord sur la reprise"
            value={values.accord}
            options={LABEL_SETS.accord}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="clause"
            label="Clause de reprise dans le devis ou les CGV"
            value={values.clause}
            options={LABEL_SETS.clause}
            onChange={setValue}
          />
          <SelectField
            id="imposition"
            label="Origine de la demande"
            value={values.imposition}
            options={LABEL_SETS.imposition}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">La marchandise</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="nature"
            label="Nature de la marchandise"
            value={values.nature}
            options={LABEL_SETS.nature}
            onChange={setValue}
          />
          <SelectField
            id="etat"
            label="État des pièces rendues"
            value={values.etat}
            options={LABEL_SETS.etat}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="reglement"
            label="Mode de règlement de l'avoir"
            value={values.reglement}
            options={LABEL_SETS.reglement}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">La facture et les montants</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="quantite" label="Quantité facturée" value={values.quantite} onChange={setValue} />
          <NumberField id="prixUnitaire" label="Prix unitaire (€ HT)" value={values.prixUnitaire} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="quantiteRendue"
            label="Quantité que le client veut rendre"
            hint="Ramenée à la quantité facturée si elle la dépasse."
            value={values.quantiteRendue}
            onChange={setValue}
          />
          <NumberField id="tva" label="Taux de TVA (%)" value={values.tva} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="dejaPaye"
            label="Déjà payé par le client (€ TTC)"
            hint="Mettez 0 si la facture est impayée."
            value={values.dejaPaye}
            onChange={setValue}
          />
          <NumberField
            id="tauxRestockage"
            label="Frais de restockage (% du prix HT repris)"
            hint="Ramené à 0 si vous avez promis un retour gratuit."
            value={values.tauxRestockage}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Ce que la reprise vous coûte</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="coutRevient" label="Coût de revient unitaire (€)" value={values.coutRevient} onChange={setValue} />
          <NumberField
            id="coutReception"
            label="Contrôle et remise en stock (€ par pièce)"
            value={values.coutReception}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="transportRetour"
            label="Transport retour à votre charge (€ HT)"
            value={values.transportRetour}
            onChange={setValue}
          />
          <NumberField
            id="tauxStock"
            label="Coût annuel d'immobilisation du stock (%)"
            hint="Financement, place, assurance. Ordre de grandeur à adapter."
            value={values.tauxStock}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="moisStock" label="Mois avant la revente" value={values.moisStock} onChange={setValue} />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric id="niveauOut" label="Situation" value={view.niveau} />
          <Metric id="brutOut" label="Valeur des pièces rendues (HT)" value={fmtEur(view.brut)} />
          <Metric id="fraisOut" label="Frais de restockage retenus (HT)" value={fmtEur(view.fraisRetenus)} />
          <Metric id="avoirHtOut" label="Avoir (HT)" value={fmtEur(view.avoirHt)} />
          <Metric id="avoirTvaOut" label="TVA de l'avoir" value={fmtEur(view.avoirTva)} />
          <Metric id="avoirTtcOut" label="Avoir (TTC)" value={fmtEur(view.avoirTtc)} />
          <Metric id="soldeOut" label="Solde client après avoir" value={view.soldeLabel} />
          <Metric id="coutsOut" label="Coûts de la reprise pour vous" value={fmtEur(view.coutsTotal)} />
          <Metric id="plancherOut" label="Taux de frais qui couvre vos coûts" value={fmtPct(view.plancherTaux)} />
          <Metric id="netOut" label="Conservé après coûts" value={fmtEur(view.net)} />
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
          {view.actions.map((item, index) => (
            <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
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
