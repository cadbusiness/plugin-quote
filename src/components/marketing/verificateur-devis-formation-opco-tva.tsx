"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  CONTEXT_OPTS,
  DEFAULT_CHECKS,
  DEFAULTS,
  GUARD_KEYS,
  GUARD_LABELS,
  buildView,
  formatEuro,
  formatPct,
  type ContextId,
  type GuardId,
} from "@/lib/marketing/verificateur-devis-formation-opco-tva";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

type FormState = {
  contexte: ContextId;
  ndaActif: boolean;
  qualiopiActif: boolean;
  attestationTvaDreets: boolean;
  franchiseTva: boolean;
  fraisAnnexesLies: boolean;
  montantPedagoHt: string;
  fraisAnnexesHt: string;
  dureeTotaleH: string;
  heuresDistancielH: string;
  plafondOpcoHt: string;
  heuresNonRealiseesH: string;
  tauxDeditPct: string;
  checks: Record<GuardId, boolean>;
};

const INITIAL: FormState = {
  contexte: DEFAULTS.contexte,
  ndaActif: DEFAULTS.ndaActif,
  qualiopiActif: DEFAULTS.qualiopiActif,
  attestationTvaDreets: DEFAULTS.attestationTvaDreets,
  franchiseTva: DEFAULTS.franchiseTva,
  fraisAnnexesLies: DEFAULTS.fraisAnnexesLies,
  montantPedagoHt: DEFAULTS.montantPedagoHt,
  fraisAnnexesHt: DEFAULTS.fraisAnnexesHt,
  dureeTotaleH: DEFAULTS.dureeTotaleH,
  heuresDistancielH: DEFAULTS.heuresDistancielH,
  plafondOpcoHt: DEFAULTS.plafondOpcoHt,
  heuresNonRealiseesH: DEFAULTS.heuresNonRealiseesH,
  tauxDeditPct: DEFAULTS.tauxDeditPct,
  checks: { ...DEFAULT_CHECKS },
};

const EXEMPLE_2: FormState = {
  ...INITIAL,
  attestationTvaDreets: false,
  montantPedagoHt: "4500",
  fraisAnnexesHt: "420",
  dureeTotaleH: "21",
  heuresDistancielH: "7",
  plafondOpcoHt: "2800",
  heuresNonRealiseesH: "0",
  tauxDeditPct: "50",
};

export function VerificateurDevisFormationOpcoTva() {
  const [values, setValues] = useState<FormState>(INITIAL);
  const view = useMemo(() => buildView(values), [values]);

  function setValue<K extends keyof FormState>(id: K, value: FormState[K]) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  function setGuard(id: GuardId, checked: boolean) {
    setValues((current) => ({ ...current, checks: { ...current.checks, [id]: checked } }));
  }

  const badgeClass =
    view.diag.statut === "bad"
      ? "bg-rose-50 text-rose-800"
      : view.diag.statut === "warn"
        ? "bg-amber-50 text-amber-900"
        : "bg-emerald-50 text-emerald-800";
  const scoreClass =
    view.score.statut === "bad"
      ? "bg-rose-50 text-rose-800"
      : view.score.statut === "warn"
        ? "bg-amber-50 text-amber-900"
        : "bg-emerald-50 text-emerald-800";

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          onClick={() => setValues(INITIAL)}
        >
          Exemple 1 : intra exonéré, 0 % à distance
        </button>
        <button
          type="button"
          className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          onClick={() => setValues({ ...EXEMPLE_2, checks: { ...DEFAULT_CHECKS } })}
        >
          Exemple 2 : mixte 33,3 % et TVA 20 %
        </button>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(320px,1fr)_1.25fr]">
        <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">{"1. Contexte et statut de l'organisme"}</h2>
            <div className="mt-4 grid gap-4">
              <div>
                <label htmlFor="contexte" className="text-sm font-medium">
                  Circuit de financement prévu
                </label>
                <select
                  id="contexte"
                  className={fieldClass + " pr-8"}
                  value={values.contexte}
                  onChange={(event) => setValue("contexte", event.target.value as ContextId)}
                >
                  {Object.entries(CONTEXT_OPTS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <CheckRow
                id="ndaActif"
                checked={values.ndaActif}
                label="Numéro de déclaration d'activité (NDA, art. L. 6351-1) actif"
                onChange={(checked) => setValue("ndaActif", checked)}
              />
              <CheckRow
                id="qualiopiActif"
                checked={values.qualiopiActif}
                label="Certification Qualiopi active (catégorie Actions de formation, art. L. 6316-1)"
                onChange={(checked) => setValue("qualiopiActif", checked)}
              />
              <CheckRow
                id="attestationTvaDreets"
                checked={values.attestationTvaDreets}
                label="Attestation fiscale DREETS d'exonération de TVA (CGI art. 261, 4, 4° a)"
                onChange={(checked) => setValue("attestationTvaDreets", checked)}
              />
              <CheckRow
                id="franchiseTva"
                checked={values.franchiseTva}
                label="Franchise en base de TVA (CGI art. 293 B, si pas d'attestation DREETS)"
                onChange={(checked) => setValue("franchiseTva", checked)}
              />
              <CheckRow
                id="fraisAnnexesLies"
                checked={values.fraisAnnexesLies}
                label="Frais annexes étroitement liés et intégrés au forfait pédagogique"
                onChange={(checked) => setValue("fraisAnnexesLies", checked)}
              />
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">2. Chiffrage, distanciel et inexécution (L. 6354-1)</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <NumberField
                id="montantPedagoHt"
                label="Prix pédagogique HT (€)"
                min="0"
                step="10"
                value={values.montantPedagoHt}
                onChange={(value) => setValue("montantPedagoHt", value)}
              />
              <NumberField
                id="fraisAnnexesHt"
                label="Frais annexes HT (€)"
                min="0"
                step="10"
                value={values.fraisAnnexesHt}
                onChange={(value) => setValue("fraisAnnexesHt", value)}
              />
              <NumberField
                id="dureeTotaleH"
                label="Durée totale (heures)"
                min="0"
                step="0.5"
                value={values.dureeTotaleH}
                onChange={(value) => setValue("dureeTotaleH", value)}
              />
              <NumberField
                id="heuresDistancielH"
                label="Dont à distance (heures)"
                min="0"
                step="0.5"
                value={values.heuresDistancielH}
                onChange={(value) => setValue("heuresDistancielH", value)}
              />
              <NumberField
                id="plafondOpcoHt"
                label="Plafond accord OPCO HT (€)"
                min="0"
                step="10"
                value={values.plafondOpcoHt}
                onChange={(value) => setValue("plafondOpcoHt", value)}
              />
              <NumberField
                id="heuresNonRealiseesH"
                label="Heures non réalisées (L. 6354-1)"
                min="0"
                step="0.5"
                value={values.heuresNonRealiseesH}
                onChange={(value) => setValue("heuresNonRealiseesH", value)}
              />
            </div>
            <div className="mt-4">
              <NumberField
                id="tauxDeditPct"
                label="Indemnité de dédit prévue en cas d'annulation tardive client (%)"
                min="0"
                max="100"
                step="5"
                hint="Facturée séparément à l'entreprise cliente uniquement, jamais à l'OPCO."
                value={values.tauxDeditPct}
                onChange={(value) => setValue("tauxDeditPct", value)}
              />
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">3. Checklist devis valant convention (art. D. 6353-1)</h2>
            <div className="mt-4 grid gap-3">
              {GUARD_KEYS.map((key) => (
                <CheckRow
                  key={key}
                  id={"guard-" + key}
                  checked={values.checks[key]}
                  label={checklistLabel(key)}
                  onChange={(checked) => setGuard(key, checked)}
                />
              ))}
            </div>
          </section>
        </form>

        <div className="space-y-4">
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Diagnostic juridique et fiscal</h2>
            <span className={"mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + badgeClass}>{view.badge}</span>
            <p className="mt-3 text-base font-semibold">{view.diag.titre}</p>
            <p className="mt-1 text-sm leading-6 text-mk-muted">{view.diag.resume}</p>
            {view.diag.alertes.length ? (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-rose-800">
                {view.diag.alertes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {view.diag.notes.length ? (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-amber-900">
                {view.diag.notes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            <p className={"mt-4 rounded-xl px-3 py-2 text-sm font-semibold " + scoreClass}>{view.scoreLine}</p>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Synthèse financière et taux FOAD</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <Metric label="Taux à distance (D. 6353-1)" value={formatPct(view.sim.tauxFoadPct)} />
              <Metric
                label={view.sim.nonRealH > 0 ? "Total facturable TTC" : "Total devis TTC"}
                value={formatEuro(view.sim.totalTtcFacturable)}
              />
              <Metric label={view.money.partLabel} value={formatEuro(view.money.partOpcoHt)} />
              <Metric label={view.money.aReglerLabel} value={formatEuro(view.money.aReglerTtc)} />
              <Metric
                label={view.sim.nonRealH > 0 ? "TVA sur les montants facturables" : "TVA totale sur le devis"}
                value={formatEuro(view.sim.tvaFacturable)}
              />
              <Metric label="Coût net entreprise HT" value={formatEuro(view.money.resteHt)} />
              {view.money.showNet ? <Metric label={view.money.netLabel} value={formatEuro(view.money.coutNetTtc)} /> : null}
            </dl>
            {view.inexecText ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">{view.inexecText}</p>
            ) : null}
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
            <h2 className="text-base font-semibold">Mentions et clauses prêtes à copier</h2>
            <p className="mt-2 text-sm text-mk-muted">Textes générés selon vos chiffres et votre régime fiscal. À coller sur le devis, pas une convention signée.</p>
            <ClauseBlock title="1. Encadré devis valant convention (D. 6353-1)" text={view.clauses.convention} label="Copier l'encadré convention" />
            <ClauseBlock title="2. Clause financement OPCO et mention TVA" text={view.clauses.opcoTva} label="Copier la clause OPCO et TVA" />
            <ClauseBlock title="3. Clause inexécution L. 6354-1 et dédit séparé" text={view.clauses.dedit} label="Copier la clause L. 6354-1" />
          </section>
        </div>
      </div>
    </div>
  );
}

function checklistLabel(key: GuardId): string {
  if (key === "nda") return "Numéro NDA et mention « cet enregistrement ne vaut pas agrément de l'Etat »";
  if (key === "qualiopi") return "Mention Qualiopi (ou mention explicite de non-éligibilité OPCO)";
  if (key === "programme") return "Intitulé, objectifs, contenu détaillé et moyens prévus (ou programme annexé)";
  if (key === "dureeTauxFoad") return "Durée en heures, période de réalisation et taux d'enseignements à distance (%)";
  if (key === "suiviSanction") return "Modalités de déroulement, de suivi (émargements) et de sanction (évaluation)";
  if (key === "prixReglement") return "Prix détaillé, régime de TVA exact, modalités de règlement et reste à charge";
  return GUARD_LABELS[key] === GUARD_LABELS.clauseL6354
    ? "Clause d'inexécution (L. 6354-1) et séparation d'une éventuelle indemnité de dédit"
    : GUARD_LABELS[key];
}

function ClauseBlock({ title, text, label }: { title: string; text: string; label: string }) {
  return (
    <div className="mt-4">
      <p className="text-sm font-semibold">{title}</p>
      <textarea
        className="mt-2 min-h-[120px] w-full rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm leading-6 ring-1 ring-mk-border"
        readOnly
        value={text}
      />
      <div className="mt-2">
        <CopyButton text={text} label={label} />
      </div>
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
  onChange: (value: string) => void;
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
        onChange={(event) => onChange(event.target.value)}
      />
      {hint ? <p className="mt-1 text-[12px] leading-5 text-mk-muted">{hint}</p> : null}
    </div>
  );
}

function CheckRow({
  id,
  checked,
  label,
  onChange,
}: {
  id: string;
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm ring-1 ring-mk-border">
      <input id={id} type="checkbox" className="mt-1" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#f6f0e8] px-3 py-2 ring-1 ring-mk-border">
      <dt className="text-[12px] text-mk-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
