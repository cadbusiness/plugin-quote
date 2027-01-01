"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  KIND_OPTS,
  PRESET_AVANT,
  PRESET_EXEMPLE1,
  PRESET_EXEMPLE2,
  PRESET_MULTICLOUD,
  PRESET_PENALITE,
  PRESET_SURMESURE,
  SERVICE_OPTS,
  cloneTool,
  compute,
  formatCents,
  isToolOk,
  type LineInput,
  type ToolInput,
} from "@/lib/marketing/verificateur-frais-changement-fournisseur-cloud-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const PRESETS = [
  ["exemple1", "Exemple 1 : fournisseur quitté", PRESET_EXEMPLE1],
  ["exemple2", "Exemple 2 : nouveau prestataire", PRESET_EXEMPLE2],
  ["avant2027", "Demande avant le 12 janvier 2027", PRESET_AVANT],
  ["surmesure", "Service sur mesure", PRESET_SURMESURE],
  ["multicloud", "Multi-cloud", PRESET_MULTICLOUD],
  ["penalite", "Pénalité non annoncée", PRESET_PENALITE],
] as const;

export function VerificateurFraisChangementFournisseurCloud2027() {
  const [form, setForm] = useState<ToolInput>(() => cloneTool(PRESET_EXEMPLE1));
  const result = useMemo(() => compute(form), [form]);

  function setField<K extends keyof ToolInput>(key: K, value: ToolInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setLine(index: 0 | 1 | 2 | 3 | 4, key: keyof LineInput, value: string | boolean) {
    setForm((current) => {
      const lines: ToolInput["lines"] = [
        { ...current.lines[0] },
        { ...current.lines[1] },
        { ...current.lines[2] },
        { ...current.lines[3] },
        { ...current.lines[4] },
      ];
      lines[index] = { ...lines[index], [key]: value };
      return { ...current, lines };
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">1. La demande et les lignes du devis</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {"Indiquez la date de la demande, le type de service et jusqu'à cinq lignes. Les exemples proposés sont fictifs. Le résultat est indicatif."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map(([id, label, input]) => (
            <button
              key={id}
              type="button"
              className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
              onClick={() => setForm(cloneTool(input))}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Date de la demande de changement
            <input className={fieldClass} type="date" value={form.requestDate} onChange={(event) => setField("requestDate", event.target.value)} />
            <span className="mt-1 block text-xs font-normal text-mk-muted">{"Date à laquelle le client notifie sa demande au fournisseur d'origine."}</span>
          </label>
          <label className="text-sm font-medium">
            Type de service
            <select className={fieldClass + " pr-8"} value={form.service} onChange={(event) => setField("service", event.target.value)}>
              {Object.entries(SERVICE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <NumberField label="Préavis prévu au contrat (mois)" hint="Deux mois au maximum." value={form.noticeMonths} onChange={(value) => setField("noticeMonths", value)} />
          <NumberField
            label="Période transitoire (jours)"
            hint="Trente jours calendaires au plus, sauf impossibilité technique."
            value={form.transitionDays}
            onChange={(value) => setField("transitionDays", value)}
          />
          <NumberField
            label="Récupération des données (jours)"
            hint="Trente jours calendaires au moins."
            value={form.retrievalDays}
            onChange={(value) => setField("retrievalDays", value)}
          />
          <label className="flex items-start gap-2 text-sm font-medium">
            <input
              className="mt-1"
              type="checkbox"
              checked={form.technical}
              onChange={(event) => setField("technical", event.target.checked)}
            />
            <span>
              Impossibilité technique justifiée
              <span className="mt-1 block text-xs font-normal text-mk-muted">Période transitoire de sept mois au plus.</span>
            </span>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            {"Formats d'export proposés"}
            <input className={fieldClass} value={form.formats} onChange={(event) => setField("formats", event.target.value)} />
          </label>
        </div>
        {form.lines.map((line, index) => (
          <div key={index} className="mt-6 border-t border-mk-border pt-4">
            <h3 className="text-sm font-semibold">Ligne {index + 1}</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Type
                <select
                  className={fieldClass + " pr-8"}
                  value={line.kind}
                  onChange={(event) => setLine(index as 0 | 1 | 2 | 3 | 4, "kind", event.target.value)}
                >
                  {Object.entries(KIND_OPTS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <NumberField
                label="Montant HT en euros"
                value={line.amount}
                onChange={(value) => setLine(index as 0 | 1 | 2 | 3 | 4, "amount", value)}
              />
              <label className="flex items-start gap-2 text-sm font-medium">
                <input
                  className="mt-1"
                  type="checkbox"
                  checked={line.announced}
                  onChange={(event) => setLine(index as 0 | 1 | 2 | 3 | 4, "announced", event.target.checked)}
                />
                <span>
                  Pénalité annoncée avant le contrat
                  <span className="mt-1 block text-xs font-normal text-mk-muted">Ne sert que pour une pénalité de résiliation anticipée.</span>
                </span>
              </label>
            </div>
          </div>
        ))}
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">2. Résultat</h2>
        {!isToolOk(result) ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            {result.error}
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-mk-muted">{result.summary}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Kpi label="Total des lignes" value={formatCents(result.all)} />
              <Kpi label="Ne peut plus être imposé" value={formatCents(result.removed)} highlight />
              <Kpi label="Reste facturable ou plafonné" value={formatCents(result.keep)} />
              <Kpi label="Nouveau prestataire" value={formatCents(result.totals.autre)} />
              <Kpi label="À vérifier" value={formatCents(result.totals.averifier)} />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-mk-muted">
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Ligne</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Montant HT</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Résultat</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Pourquoi</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, index) => (
                    <tr key={index}>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{row.label}</td>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{formatCents(row.amount)}</td>
                      <td className="border-b border-mk-border px-2 py-2 align-top font-semibold">{row.statusLabel}</td>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3 className="mt-6 text-sm font-semibold">Calendrier indicatif</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody>
                  <tr>
                    <td className="border-b border-mk-border px-2 py-2">Demande de changement</td>
                    <td className="border-b border-mk-border px-2 py-2">{result.timeline.labels.request}</td>
                  </tr>
                  <tr>
                    <td className="border-b border-mk-border px-2 py-2">Fin du préavis</td>
                    <td className="border-b border-mk-border px-2 py-2">{result.timeline.labels.noticeEnd}</td>
                  </tr>
                  <tr>
                    <td className="border-b border-mk-border px-2 py-2">Fin de la période transitoire</td>
                    <td className="border-b border-mk-border px-2 py-2">{result.timeline.labels.transitionEnd}</td>
                  </tr>
                  <tr>
                    <td className="border-b border-mk-border px-2 py-2">Fin de la récupération des données (au plus tôt)</td>
                    <td className="border-b border-mk-border px-2 py-2">{result.timeline.labels.retrievalEnd}</td>
                  </tr>
                  <tr>
                    <td className="border-b border-mk-border px-2 py-2">Limite pour signaler une impossibilité technique (14 jours ouvrables)</td>
                    <td className="border-b border-mk-border px-2 py-2">{result.timeline.labels.technicalDeadline}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {result.timeline.warnings.map((warning) => (
              <p key={warning} className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {warning}
              </p>
            ))}
            <p className="mt-4 text-sm leading-6 text-mk-muted">
              {
                "Les délais sont comptés en jours calendaires, et les jours ouvrables du lundi au vendredi hors jours fériés français, à partir du lendemain de la demande. Un changement demandé avant le 12 janvier 2027 et encore en cours après cette date n'est pas tranché par le règlement : l'outil se base sur la date de la demande."
              }
            </p>
            <h3 className="mt-6 text-sm font-semibold">3. Textes à copier et à adapter</h3>
            <div className="mt-3 space-y-4">
              <TextBlock title="Clause de changement de fournisseur" text={result.texts[0]} />
              <TextBlock title="Restitution des données" text={result.texts[1]} />
              <TextBlock title="Mention pour le devis" text={result.texts[2]} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function TextBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl bg-[#f6f0e8] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">{title}</p>
        <CopyButton text={text} label="Copier" />
      </div>
      <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6">{text}</pre>
    </div>
  );
}

function NumberField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input className={fieldClass} inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} />
      {hint ? <span className="mt-1 block text-xs font-normal text-mk-muted">{hint}</span> : null}
    </label>
  );
}

function Kpi({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={"rounded-xl px-3 py-2 ring-1 ring-mk-border " + (highlight ? "bg-[#fff7f0]" : "bg-[#f6f0e8]")}>
      <p className="text-[12px] text-mk-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
