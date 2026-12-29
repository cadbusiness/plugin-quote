"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  DESTRUCTION_OPTS,
  INEXECUTION_OPTS,
  MED_OPTS,
  RECEPTION_OPTS,
  URGENCE_OPTS,
  buildView,
  formatEuro,
  formatPct,
  isToolOk,
  type DestructionId,
  type InexecutionId,
  type MedId,
  type ReceptionId,
  type UrgenceId,
} from "@/lib/marketing/verificateur-faculte-remplacement-article-1222";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

type FormState = {
  inexecution: InexecutionId;
  med: MedId;
  delaiMed: string;
  jours: string;
  urgence: UrgenceId;
  destruction: DestructionId;
  reception: ReceptionId;
  prix: string;
  paye: string;
  tiers: string;
  frais: string;
};

const INITIAL: FormState = { ...DEFAULTS };

const PRESET_EX1: FormState = { ...INITIAL };

const PRESET_EX2: FormState = {
  ...INITIAL,
  inexecution: "partielle",
  delaiMed: "15",
  jours: "20",
  prix: "4000",
  paye: "4000",
  tiers: "5200",
  frais: "350",
};

const PRESET_EX2B: FormState = {
  ...PRESET_EX2,
  tiers: "9800",
};

function toneClass(tone: "ok" | "warn" | "neg") {
  if (tone === "neg") return "bg-rose-50 text-rose-800";
  if (tone === "warn") return "bg-amber-50 text-amber-900";
  return "bg-emerald-50 text-emerald-800";
}

export function VerificateurFaculteRemplacementArticle1222() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const view = useMemo(() => buildView(form), [form]);

  function setValue<K extends keyof FormState>(id: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">{"1. Les conditions de l'article 1222"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {"Y a-t-il une inexécution de votre part ?"}
            <select
              className={fieldClass + " pr-8"}
              value={form.inexecution}
              onChange={(event) => setValue("inexecution", event.target.value as InexecutionId)}
            >
              {Object.entries(INEXECUTION_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            {"Le client vous a-t-il mis en demeure par écrit ?"}
            <select
              className={fieldClass + " pr-8"}
              value={form.med}
              onChange={(event) => setValue("med", event.target.value as MedId)}
            >
              {Object.entries(MED_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            {"Délai laissé dans la mise en demeure (jours)"}
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="1"
              value={form.delaiMed}
              onChange={(event) => setValue("delaiMed", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Jours entre la réception de la mise en demeure et le recours au tiers"}
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="1"
              value={form.jours}
              onChange={(event) => setValue("jours", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Y avait-il une urgence réelle (sécurité, arrêt d'activité) ?"}
            <select
              className={fieldClass + " pr-8"}
              value={form.urgence}
              onChange={(event) => setValue("urgence", event.target.value as UrgenceId)}
            >
              {Object.entries(URGENCE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            {"Le client a-t-il fait détruire ce qui avait été fait ?"}
            <select
              className={fieldClass + " pr-8"}
              value={form.destruction}
              onChange={(event) => setValue("destruction", event.target.value as DestructionId)}
            >
              {Object.entries(DESTRUCTION_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            {"S'agit-il de travaux déjà réceptionnés ?"}
            <select
              className={fieldClass + " pr-8"}
              value={form.reception}
              onChange={(event) => setValue("reception", event.target.value as ReceptionId)}
            >
              {Object.entries(RECEPTION_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {isToolOk(view) ? (
          <>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(view.conditions.niveau)}>{view.conditions.verdict}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-mk-muted">
              {view.conditions.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{view.error}</p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">2. Le surcoût du remplacement</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
            onClick={() => setForm(PRESET_EX1)}
          >
            Exemple 1 : absence totale, 10 000,00 € HT, acompte 3 000,00 € HT, tiers 12 500,00 € HT
          </button>
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
            onClick={() => setForm(PRESET_EX2)}
          >
            Exemple 2 : exécution partielle, 4 000,00 € HT déjà payés, tiers 5 200,00 € HT, constat 350,00 € HT
          </button>
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
            onClick={() => setForm(PRESET_EX2B)}
          >
            Variante exemple 2 : tiers à 9 800,00 € HT
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {"Prix HT de la partie remplacée, selon votre devis (€)"}
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={form.prix}
              onChange={(event) => setValue("prix", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Montant HT déjà payé par le client sur cette partie (€)"}
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={form.paye}
              onChange={(event) => setValue("paye", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Prix HT facturé par l'entreprise de remplacement (€)"}
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={form.tiers}
              onChange={(event) => setValue("tiers", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Frais annexes HT liés au remplacement (constat, transport) (€)"}
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={form.frais}
              onChange={(event) => setValue("frais", event.target.value)}
            />
          </label>
        </div>
        {!isToolOk(view) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{view.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label={view.cost.kpiEngageLabel} value={formatEuro(view.cost.engage)} />
              <Kpi label={view.cost.kpiResteLabel} value={formatEuro(view.cost.reste)} />
              <Kpi label={view.cost.kpiSurcoutLabel} value={formatEuro(view.cost.surcout)} highlight />
              <Kpi label="Coût du tiers / prix de la partie" value={formatPct(view.cost.ratio)} />
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(view.cost.coutNiveau)}>{view.cost.verdict}</p>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Clauses à adapter dans le devis</h2>
        {isToolOk(view) ? <p className="mt-3 text-sm leading-6 text-mk-muted">{view.clauseNote}</p> : null}
        {(isToolOk(view) ? view.clauses : []).map((clause) => (
          <div key={clause.title} className="mt-4">
            <p className="text-sm font-semibold">{clause.title}</p>
            <textarea
              className="mt-2 min-h-[96px] w-full rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm leading-6 ring-1 ring-mk-border"
              readOnly
              value={clause.text}
            />
            <div className="mt-2">
              <CopyButton text={clause.text} label={"Copier : " + clause.title} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function Kpi({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={"rounded-xl px-3 py-2 ring-1 ring-mk-border " + (highlight ? "bg-[#fff7f0]" : "bg-[#f6f0e8]")}>
      <p className="text-[12px] text-mk-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}
