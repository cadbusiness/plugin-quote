"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  BASE_OPTS,
  DEFAULTS_ACOMPTE,
  DEFAULTS_UNPAID,
  EVENEMENT_OPTS,
  NATURE_OPTS,
  TAUX_TVA_OPTS,
  buildAcompteView,
  buildUnpaidView,
  formatEuro,
  formatPct,
  isAcompteOk,
  isUnpaidOk,
  type BaseMontant,
  type EvenementId,
  type NatureId,
  type TauxTva,
} from "@/lib/marketing/calculateur-tva-recuperable-facture-impayee";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

type UnpaidForm = {
  ht: string;
  taux: TauxTva;
  encaisse: string;
  encaisseBase: BaseMontant;
  nature: NatureId;
  evenement: EvenementId;
  dividendeTtc: string;
};

type AcompteForm = {
  ht: string;
  taux: TauxTva;
  pct: string;
  base: BaseMontant;
  nature: NatureId;
};

const INITIAL_UNPAID: UnpaidForm = { ...DEFAULTS_UNPAID };
const INITIAL_ACOMPTE: AcompteForm = { ...DEFAULTS_ACOMPTE };

const PRESET_EX2: UnpaidForm = {
  ht: "5000",
  taux: "20",
  encaisse: "1800",
  encaisseBase: "ttc",
  nature: "services-encaissements",
  evenement: "liquidation",
  dividendeTtc: "0",
};

function toneClass(tone: "ok" | "warn" | "neg") {
  if (tone === "neg") return "bg-rose-50 text-rose-800";
  if (tone === "warn") return "bg-amber-50 text-amber-900";
  return "bg-emerald-50 text-emerald-800";
}

export function CalculateurTvaRecuperableFactureImpayee() {
  const [unpaid, setUnpaid] = useState<UnpaidForm>(INITIAL_UNPAID);
  const [acompte, setAcompte] = useState<AcompteForm>(INITIAL_ACOMPTE);
  const unpaidView = useMemo(() => buildUnpaidView(unpaid), [unpaid]);
  const acompteView = useMemo(() => buildAcompteView(acompte), [acompte]);

  function setUnpaidValue<K extends keyof UnpaidForm>(id: K, value: UnpaidForm[K]) {
    setUnpaid((current) => ({ ...current, [id]: value }));
  }

  function setAcompteValue<K extends keyof AcompteForm>(id: K, value: AcompteForm[K]) {
    setAcompte((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">1. TVA récupérable sur une facture impayée</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
            onClick={() => setUnpaid(INITIAL_UNPAID)}
          >
            Exemple 1 : biens, 12 000,00 € HT, acompte 4 320,00 € TTC, liquidation
          </button>
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
            onClick={() => setUnpaid(PRESET_EX2)}
          >
            Exemple 2 : services sur encaissements, 5 000,00 € HT, payé 1 800,00 € TTC
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Montant de la facture HT (€)
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={unpaid.ht}
              onChange={(event) => setUnpaidValue("ht", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Taux de TVA
            <select
              className={fieldClass + " pr-8"}
              value={unpaid.taux}
              onChange={(event) => setUnpaidValue("taux", event.target.value as TauxTva)}
            >
              {Object.entries(TAUX_TVA_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Montant déjà encaissé (€)
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={unpaid.encaisse}
              onChange={(event) => setUnpaidValue("encaisse", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Base du montant encaissé
            <select
              className={fieldClass + " pr-8"}
              value={unpaid.encaisseBase}
              onChange={(event) => setUnpaidValue("encaisseBase", event.target.value as BaseMontant)}
            >
              {Object.entries(BASE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            {"Nature de l'opération"}
            <select
              className={fieldClass + " pr-8"}
              value={unpaid.nature}
              onChange={(event) => setUnpaidValue("nature", event.target.value as NatureId)}
            >
              {Object.entries(NATURE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Situation du client
            <select
              className={fieldClass + " pr-8"}
              value={unpaid.evenement}
              onChange={(event) => setUnpaidValue("evenement", event.target.value as EvenementId)}
            >
              {Object.entries(EVENEMENT_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Dividende reçu TTC (€)
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={unpaid.dividendeTtc}
              onChange={(event) => setUnpaidValue("dividendeTtc", event.target.value)}
            />
          </label>
        </div>

        {!isUnpaidOk(unpaidView) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{unpaidView.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Reste dû TTC" value={formatEuro(unpaidView.resteTtc)} />
              <Kpi label="dont HT" value={formatEuro(unpaidView.resteHt)} />
              <Kpi label="dont TVA" value={formatEuro(unpaidView.resteTva)} />
              <Kpi label="TVA récupérable maintenant" value={formatEuro(unpaidView.recuperable)} highlight />
              {unpaidView.tvaAReverser > 0 ? (
                <Kpi label="TVA à reverser sur dividende" value={formatEuro(unpaidView.tvaAReverser)} highlight />
              ) : null}
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(unpaidView.alertTone)}>{unpaidView.verdict}</p>
            {unpaidView.alertes.map((alerte) => (
              <p key={alerte} className="mt-2 rounded-xl bg-mk-band px-4 py-3 text-sm text-mk-ink">
                {alerte}
              </p>
            ))}
            <div className="mt-4 rounded-xl bg-[#fffdf9] p-4 ring-1 ring-mk-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Mention à porter sur le duplicata de la facture</p>
                <CopyButton text={unpaidView.mention} />
              </div>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-white p-3 text-sm ring-1 ring-mk-border">
                {unpaidView.mention}
              </pre>
            </div>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">2. TVA sur un acompte et sur le solde</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Prix total HT (€)
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={acompte.ht}
              onChange={(event) => setAcompteValue("ht", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Taux de TVA
            <select
              className={fieldClass + " pr-8"}
              value={acompte.taux}
              onChange={(event) => setAcompteValue("taux", event.target.value as TauxTva)}
            >
              {Object.entries(TAUX_TVA_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Acompte (%)
            <input
              className={fieldClass}
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={acompte.pct}
              onChange={(event) => setAcompteValue("pct", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Base de l'acompte"}
            <select
              className={fieldClass + " pr-8"}
              value={acompte.base}
              onChange={(event) => setAcompteValue("base", event.target.value as BaseMontant)}
            >
              {Object.entries(BASE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            {"Nature de l'opération"}
            <select
              className={fieldClass + " pr-8"}
              value={acompte.nature}
              onChange={(event) => setAcompteValue("nature", event.target.value as NatureId)}
            >
              {Object.entries(NATURE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!isAcompteOk(acompteView) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{acompteView.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi
                label={"Acompte " + formatPct(acompteView.pct) + " " + acompteView.base.toUpperCase()}
                value={formatEuro(acompteView.acompteTtc)}
                sub={"dont HT " + formatEuro(acompteView.acompteHt)}
              />
              <Kpi label="TVA exigible à l'encaissement de l'acompte" value={formatEuro(acompteView.acompteTva)} highlight />
              <Kpi
                label="Solde TTC"
                value={formatEuro(acompteView.soldeTtc)}
                sub={"dont HT " + formatEuro(acompteView.soldeHt)}
              />
              <Kpi label="TVA du solde" value={formatEuro(acompteView.soldeTva)} sub={acompteView.soldeQuand} />
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(acompteView.alertTone)}>{acompteView.verdict}</p>
            {acompteView.alertes.map((alerte) => (
              <p key={alerte} className="mt-2 rounded-xl bg-mk-band px-4 py-3 text-sm text-mk-ink">
                {alerte}
              </p>
            ))}
          </>
        )}
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div className={"rounded-xl p-3 ring-1 " + (highlight ? "bg-[#fff7f0] ring-[#f4c4a4]" : "bg-[#fffdf9] ring-mk-border")}>
      <p className="text-xs text-mk-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold tracking-tight">{value}</p>
      {sub ? <p className="mt-1 text-xs text-mk-muted">{sub}</p> : null}
    </div>
  );
}
