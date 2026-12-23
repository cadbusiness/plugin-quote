"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  CHECK_IDS,
  CLAUSE_MODE_OPTS,
  CLIENT_PRORATA_OPTS,
  DEFAULTS,
  TAUX_ACHAT_OPTS,
  TAUX_TVA_OPTS,
  compute,
  fmtEur,
  fmtPct,
  signedEur,
  type DeboursResult,
} from "@/lib/marketing/calculateur-debours-frais-refactures-tva-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

const CHECK_LABELS: Record<(typeof CHECK_IDS)[number], { title: string; text: string }> = {
  condMandat: {
    title: "1. Mandat exprès préalable :",
    text: " accord écrit du client avant la dépense pour agir en son nom et pour son compte.",
  },
  condFactureClient: {
    title: "2. Facture établie au nom du client :",
    text: " la facture originale du fournisseur tiers porte la raison sociale et l'adresse du client.",
  },
  condEuroPres: {
    title: "3. Reddition à l'euro près, sans marge :",
    text: " remboursement exact au centime près, zéro commission, remise des justificatifs originaux.",
  },
  condCompteTiers: {
    title: "4. Compte de tiers (467) :",
    text: " dépense enregistrée en compte de passage 467 (hors charges, hors produits, aucune TVA déduite par le prestataire).",
  },
};

export function CalculateurDeboursFraisRefacturesTvaDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as DeboursResult, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const rows: [string, string, string, string, boolean?][] = [
    [
      "Base imposable TVA (CA HT déclaré)",
      fmtEur(view.debours.caHt),
      fmtEur(view.reel.caHt),
      fmtEur(view.forfait.caHt),
    ],
    [
      "TVA collectée par le prestataire (" + fmtPct(view.tauxTva) + ")",
      fmtEur(view.debours.tvaPrestataire),
      fmtEur(view.reel.tvaPrestataire),
      fmtEur(view.forfait.tvaPrestataire),
    ],
    ["Débours hors TVA (compte 467)", fmtEur(view.debours.deboursHorsTva), fmtEur(0), fmtEur(0)],
    [
      "Total à payer par le client",
      fmtEur(view.debours.totalClient),
      fmtEur(view.reel.totalClient),
      fmtEur(view.forfait.totalClient),
      true,
    ],
    [
      "Coût net réel client (prorata TVA " + fmtPct(view.clientProrata) + ")",
      fmtEur(view.debours.coutNetClient),
      fmtEur(view.reel.coutNetClient),
      fmtEur(view.forfait.coutNetClient),
      true,
    ],
    ["Marge brute sur les frais", fmtEur(0), fmtEur(0), fmtEur(view.forfait.margeFrais)],
  ];

  const clientNote =
    view.clientProrata === 100
      ? "Client assujetti 100 % : coût net identique en réel, mais avance de trésorerie TVA."
      : "Surcoût définitif de " + fmtEur(view.annuel.surcoutClientReel) + " / an pour ce client.";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">1. Prestation principale et paramètres client</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="prestationHt"
            label="Prestation principale HT (€)"
            min="0"
            step="10"
            value={values.prestationHt}
            onChange={setValue}
          />
          <SelectField
            id="tauxTva"
            label="Taux de TVA de la prestation principale (%)"
            value={values.tauxTva}
            options={TAUX_TVA_OPTS}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField
            id="forfaitHt"
            label="Alternative forfait frais HT (€)"
            min="0"
            step="10"
            value={values.forfaitHt}
            onChange={setValue}
          />
          <SelectField
            id="clientProrata"
            label="Statut TVA du client"
            value={values.clientProrata}
            options={CLIENT_PRORATA_OPTS}
            onChange={setValue}
          />
          <NumberField
            id="missionsAn"
            label="Missions comparables / an"
            min="1"
            max="500"
            step="1"
            value={values.missionsAn}
            onChange={setValue}
          />
        </div>
      </form>

      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">2. Postes de frais ou débours engagés sur la mission</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="fraisTransport"
            label="Transport voyageurs (train, avion) payé TTC (€)"
            min="0"
            step="10"
            hint="TVA non déductible pour le prestataire : base HT refacturée = montant TTC payé."
            value={values.fraisTransport}
            onChange={setValue}
          />
          <NumberField
            id="fraisHebergement"
            label="Hébergement / hôtel payé TTC (€)"
            min="0"
            step="10"
            hint="TVA non déductible pour les salariés du prestataire : base HT refacturée = montant TTC payé."
            value={values.fraisHebergement}
            onChange={setValue}
          />
          <NumberField
            id="fraisExoneres"
            label="Droits / redevances / frais exonérés TVA 0 % (€)"
            min="0"
            step="10"
            hint="Frais sans TVA d'origine (droits administratifs, timbres, frais de dépôt)."
            value={values.fraisExoneres}
            onChange={setValue}
          />
          <NumberField
            id="fraisAchatHt"
            label="Achat tiers avec TVA récupérable, montant HT (€)"
            min="0"
            step="10"
            hint="Ex. consommables ou matériel spécifique acheté chez un fournisseur tiers."
            value={values.fraisAchatHt}
            onChange={setValue}
          />
        </div>
        <div className="mt-4">
          <SelectField
            id="tauxAchat"
            label="Taux de TVA d'origine sur l'achat tiers récupérable (%)"
            value={values.tauxAchat}
            options={TAUX_ACHAT_OPTS}
            onChange={setValue}
          />
        </div>
      </form>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Checklist des 4 conditions cumulatives (CGI art. 267 II 2°)</h2>
        <div className="mt-4 grid gap-2">
          {CHECK_IDS.map((id) => (
            <label
              key={id}
              className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#fffdf9] px-3 py-2.5 text-sm ring-1 ring-mk-border"
            >
              <input
                id={id}
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[#E85D04]"
                checked={values[id] !== "false"}
                onChange={(event) => setValue(id, event.target.checked ? "true" : "false")}
              />
              <span>
                <strong>{CHECK_LABELS[id].title}</strong>
                {CHECK_LABELS[id].text}
              </span>
            </label>
          ))}
        </div>
        <p
          className={
            "mt-4 rounded-xl px-4 py-3 text-sm font-semibold " +
            (view.regimeTone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800")
          }
        >
          {view.regimeBanner}
        </p>
        {view.travelWarning ? (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{view.travelWarning}</p>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">
          4. Comparaison chiffrée : Débours strict vs Refacturation au réel vs Forfait
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm" aria-label="Comparaison des trois régimes">
            <thead>
              <tr className="border-b border-mk-border text-left">
                <th className="py-2 pr-2 font-medium">Indicateur (par mission)</th>
                <th className="whitespace-nowrap py-2 px-2 text-right font-medium">Débours strict (267 II 2°)</th>
                <th className="whitespace-nowrap py-2 px-2 text-right font-medium">Refacturation réel (267 I 2°)</th>
                <th className="whitespace-nowrap py-2 pl-2 text-right font-medium">Forfait frais (267 I 2°)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]} className={"border-b border-mk-border " + (row[4] ? "bg-[#fffaf3] font-semibold" : "")}>
                  <td className="py-2 pr-2 align-top">{row[0]}</td>
                  <td className="whitespace-nowrap py-2 px-2 text-right tabular-nums">{row[1]}</td>
                  <td className="whitespace-nowrap py-2 px-2 text-right tabular-nums">{row[2]}</td>
                  <td className="whitespace-nowrap py-2 pl-2 text-right tabular-nums">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-5 text-mk-muted sm:hidden">Faites défiler le tableau horizontalement pour voir les trois régimes.</p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Metric
            label="Écart de TVA créée (Réel vs Débours)"
            value={signedEur(view.ecarts.tvaReelVsDebours)}
            hint={"Soit " + fmtEur(view.annuel.tvaSupReel) + " / an sur " + view.missionsAn + " missions."}
            tone="warn"
          />
          <Metric
            label="Surplus de CA HT sans marge (Réel vs Débours)"
            value={"+" + fmtEur(view.ecarts.caReelVsDebours)}
            hint={"Soit +" + fmtEur(view.annuel.caSupReel) + " / an de CA HT déclaré en plus."}
          />
          <Metric
            label="Surcoût net client (Réel vs Débours)"
            value={signedEur(view.ecarts.coutNetReelVsDebours)}
            hint={clientNote}
            tone="ok"
          />
          <Metric
            label="Risque de rappel de TVA sur 3 exercices (faux débours)"
            value={fmtEur(view.annuel.risqueRappel3Ans)}
            hint={"Soit " + fmtEur(view.annuel.risqueRappel1An) + " / an hors intérêts et majorations si 267 II 2° échoue."}
            tone="bad"
          />
        </dl>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {
            "Rappel : ce simulateur fournit une estimation pédagogique. QuoteBuilder ne génère pas de facture, ne calcule pas la TVA comptable et ne gère pas de compte de tiers (467) : validez le traitement final avec votre expert-comptable."
          }
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">5. Clause de devis prête à copier</h2>
        <div className="mt-4">
          <SelectField
            id="clauseMode"
            label="Modèle de clause"
            value={values.clauseMode}
            options={CLAUSE_MODE_OPTS}
            onChange={setValue}
          />
        </div>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">
          {view.clause}
        </pre>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CopyButton text={view.clause} label="Copier la clause" />
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Créer un compte QuoteBuilder gratuit
          </Link>
        </div>
      </section>
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)}>
        {Object.entries(options).map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

function NumberField({
  id,
  label,
  min,
  max,
  step,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: string;
  max?: string;
  step: string;
  hint?: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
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
      {hint ? <p className="mt-1 text-[12px] leading-5 text-mk-muted">{hint}</p> : null}
    </div>
  );
}

function Metric({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "ok" | "bad" | "warn";
}) {
  const color =
    tone === "ok" ? "text-emerald-800" : tone === "bad" ? "text-rose-800" : tone === "warn" ? "text-amber-900" : "text-mk-accent";
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className={"text-lg font-semibold tabular-nums " + color}>{value}</dd>
      <p className="mt-1 text-[12px] leading-5 text-mk-muted">{hint}</p>
    </div>
  );
}
