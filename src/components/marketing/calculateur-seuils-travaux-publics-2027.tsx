"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS_GLOBAL,
  DEFAULTS_LOTS,
  NATURE_OPTS,
  PRESET_EX1,
  PRESET_EX1B,
  PRESET_EX2,
  PRESET_FOURN,
  PRESET_LOT1,
  PRESET_LOT2,
  buildView,
  computeGlobal,
  computeLots,
  formatEuroFromCents,
  isGlobalOk,
  isLotsOk,
  isToolOk,
  type NatureId,
} from "@/lib/marketing/calculateur-seuils-travaux-publics-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

type GlobalForm = typeof DEFAULTS_GLOBAL;
type LotsForm = typeof DEFAULTS_LOTS;

function toneClass(tone: "ok" | "warn" | "neg") {
  if (tone === "neg") return "bg-rose-50 text-rose-800";
  if (tone === "warn") return "bg-amber-50 text-amber-900";
  return "bg-emerald-50 text-emerald-800";
}

export function CalculateurSeuilsTravauxPublics2027() {
  const [globalForm, setGlobalForm] = useState<GlobalForm>({ ...DEFAULTS_GLOBAL });
  const [lotsForm, setLotsForm] = useState<LotsForm>({ ...DEFAULTS_LOTS });
  const global = useMemo(() => computeGlobal(globalForm), [globalForm]);
  const lots = useMemo(() => computeLots(lotsForm), [lotsForm]);
  const view = useMemo(() => buildView(globalForm, lotsForm), [globalForm, lotsForm]);

  function setGlobal<K extends keyof GlobalForm>(id: K, value: GlobalForm[K]) {
    setGlobalForm((current) => ({ ...current, [id]: value }));
  }

  function setLots<K extends keyof LotsForm>(id: K, value: LotsForm[K]) {
    setLotsForm((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">{"1. Valeur estimée de l'ensemble du besoin"}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <PresetButton label="Exemple 1 : toiture, consultation en janvier 2027" onClick={() => setGlobalForm({ ...PRESET_EX1 })} />
          <PresetButton label="Même toiture, consultation en décembre 2026" onClick={() => setGlobalForm({ ...PRESET_EX1B })} />
          <PresetButton label="Fourniture seule avec pose accessoire" onClick={() => setGlobalForm({ ...PRESET_FOURN })} />
          <PresetButton
            label="Exemple 2 : opération répartie entre plusieurs entreprises"
            onClick={() => setGlobalForm({ ...PRESET_EX2 })}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {"Date de lancement de la consultation ou d'envoi de l'avis"}
            <input
              className={fieldClass}
              type="date"
              min="2026-04-01"
              value={globalForm.date}
              onChange={(event) => setGlobal("date", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Nature du marché
            <select
              className={fieldClass + " pr-8"}
              value={globalForm.nature}
              onChange={(event) => setGlobal("nature", event.target.value as NatureId)}
            >
              {Object.entries(NATURE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            {"Votre partie, hors options (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={globalForm.votre}
              onChange={(event) => setGlobal("votre", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Autres marchés ou lots de la même opération (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={globalForm.autres}
              onChange={(event) => setGlobal("autres", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Options et reconductions (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={globalForm.options}
              onChange={(event) => setGlobal("options", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Fournitures et services nécessaires mis à disposition par l'acheteur (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={globalForm.disposition}
              onChange={(event) => setGlobal("disposition", event.target.value)}
            />
            <span className="mt-1 block text-xs font-normal text-mk-muted">
              Comptés pour les marchés de travaux (article R2121-5).
            </span>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            {"Primes prévues pour les candidats ou soumissionnaires (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={globalForm.primes}
              onChange={(event) => setGlobal("primes", event.target.value)}
            />
          </label>
        </div>
        {!isGlobalOk(global) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{global.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Valeur estimée HT" value={formatEuroFromCents(global.totalCents)} highlight />
              <Kpi label="Seuil de dispense applicable" value={formatEuroFromCents(global.seuilCents)} />
              <Kpi label="Écart avec le seuil" value={formatEuroFromCents(global.ecartCents)} />
              <Kpi label="Équivalent TTC à 20 %, pour information" value={formatEuroFromCents(global.ttcCents)} />
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(global.niveau)}>{global.verdict}</p>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">2. Petits lots de travaux dans un marché alloti</h2>
        <p className="mt-3 text-sm leading-6 text-mk-muted">
          {
            "Indiquez seulement les lots de travaux que l'acheteur envisage de passer sans publicité ni mise en concurrence au titre de la règle des petits lots. Laissez à zéro les lignes inutiles."
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <PresetButton label="Exemple 3 : trois lots dans la limite de 20 %" onClick={() => setLotsForm({ ...PRESET_LOT1 })} />
          <PresetButton label="Variante : un lot plus élevé" onClick={() => setLotsForm({ ...PRESET_LOT2 })} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {"Date de lancement de la consultation ou d'envoi de l'avis"}
            <input
              className={fieldClass}
              type="date"
              min="2026-04-01"
              value={lotsForm.date}
              onChange={(event) => setLots("date", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Valeur totale estimée de tous les lots (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={lotsForm.total}
              onChange={(event) => setLots("total", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Lot de travaux 1 (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={lotsForm.lot1}
              onChange={(event) => setLots("lot1", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Lot de travaux 2 (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={lotsForm.lot2}
              onChange={(event) => setLots("lot2", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Lot de travaux 3 (€ HT)"}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={lotsForm.lot3}
              onChange={(event) => setLots("lot3", event.target.value)}
            />
          </label>
        </div>
        {!isLotsOk(lots) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{lots.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Cumul des lots concernés" value={formatEuroFromCents(lots.cumulCents)} highlight />
              <Kpi label="Plafond de 20 % (au centime inférieur)" value={formatEuroFromCents(lots.plafondCents)} />
              <Kpi label="Reste disponible sous le plafond" value={formatEuroFromCents(lots.resteCents)} />
              <Kpi label="Seuil par lot" value={formatEuroFromCents(lots.seuilCents)} />
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(lots.niveau)}>{lots.verdict}</p>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Messages et mentions à adapter</h2>
        {isToolOk(view) ? (
          <>
            {view.alertes.map((alerte) => (
              <p key={alerte} className={"mt-3 rounded-xl px-4 py-3 text-sm " + toneClass("warn")}>
                {alerte}
              </p>
            ))}
            {view.textes.map((clause) => (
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
          </>
        ) : (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>
            Corrigez les saisies des blocs 1 et 2 pour générer les textes. {view.error}
          </p>
        )}
      </section>
    </div>
  );
}

function PresetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
      onClick={onClick}
    >
      {label}
    </button>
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
