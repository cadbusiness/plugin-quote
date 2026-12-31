"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  INFO_OPTS,
  PRESET_CAFE,
  PRESET_FORET,
  PRESET_IMPORT,
  PRESET_INCOMPLET,
  PRESET_MENUISIER,
  PRESET_PALETTES,
  PRODUCTS,
  ROLES,
  SIZES,
  STATES,
  VAT_OPTS,
  analyseQuote,
  cloneQuote,
  computeCost,
  formatCents,
  isAnalysisOk,
  isCostOk,
  lineDetails,
  makeTexts,
  type CostInput,
  type LineInput,
  type QuoteInput,
} from "@/lib/marketing/verificateur-rdue-devis-produits-bois-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const PRESETS = [
  ["import", "Armoires importées", PRESET_IMPORT],
  ["menuisier", "Bureaux fabriqués en France", PRESET_MENUISIER],
  ["palettes", "Palettes vendues et emballages", PRESET_PALETTES],
  ["cafe", "Café importé par une petite entreprise", PRESET_CAFE],
  ["foret", "Exploitant forestier et ancien stock", PRESET_FORET],
  ["incomplet", "Demande incomplète", PRESET_INCOMPLET],
] as const;

function alertClass(level: string) {
  if (level === "neg") return "mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800";
  if (level === "warn") return "mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900";
  return "mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900";
}

export function VerificateurRdueDevisProduitsBois2027() {
  const [form, setForm] = useState<QuoteInput>(() => cloneQuote(PRESET_IMPORT));
  const [activePreset, setActivePreset] = useState("import");
  const analysis = useMemo(() => analyseQuote(form), [form]);
  const cost = useMemo(() => computeCost(form.cost), [form.cost]);
  const texts = useMemo(() => makeTexts(analysis, cost, form), [analysis, cost, form]);

  function applyPreset(name: string, input: QuoteInput) {
    setForm(cloneQuote(input));
    setActivePreset(name);
  }

  function setField<K extends "date" | "size">(key: K, value: QuoteInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setActivePreset("");
  }

  function setLine(index: 0 | 1 | 2, key: keyof LineInput, value: string) {
    setForm((current) => {
      const lines: QuoteInput["lines"] = [{ ...current.lines[0] }, { ...current.lines[1] }, { ...current.lines[2] }];
      lines[index] = { ...lines[index], [key]: value };
      return { ...current, lines };
    });
    setActivePreset("");
  }

  function setCost(key: keyof CostInput, value: string) {
    setForm((current) => ({ ...current, cost: { ...current.cost, [key]: value } }));
    setActivePreset("");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">1. Examiner les lignes du devis</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {"Pour trois lignes au maximum, retrouvez les démarches de traçabilité selon le produit, votre rôle et la date de vente. Les exemples proposés sont fictifs. Le résultat est indicatif."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map(([id, label, input]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id, input)}
              className={
                "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 " +
                (activePreset === id ? "bg-[#FFF7F0] text-mk-ink ring-mk-accent" : "bg-white text-mk-ink ring-mk-border hover:bg-mk-band")
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            {"Date prévue de vente, de mise à disposition ou d'exportation"}
            <input className={fieldClass} type="date" value={form.date} onChange={(event) => setField("date", event.target.value)} />
          </label>
          <label className="text-sm font-medium">
            Taille de votre entreprise selon les seuils européens
            <select className={fieldClass + " pr-8"} value={form.size} onChange={(event) => setField("size", event.target.value)}>
              {Object.entries(SIZES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm leading-6 text-mk-muted">
          {"Une micro ou petite entreprise remplit au moins deux critères : total du bilan inférieur à 5 millions d'euros, chiffre d'affaires net inférieur à 10 millions d'euros, nombre moyen de salariés inférieur à 50. Le RBUE est l'ancien règlement européen sur le bois, le règlement (UE) n° 995/2010."}
        </p>
        {([0, 1, 2] as const).map((index) => (
          <LineFields key={index} index={index} line={form.lines[index]} onChange={(key, value) => setLine(index, key, value)} />
        ))}
        {!isAnalysisOk(analysis) ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{analysis.error}</p>
        ) : (
          <>
            <p className={alertClass(analysis.level)}>{analysis.summary}</p>
            {analysis.lines.map((line, index) =>
              line.active ? (
                <div key={index} className={alertClass(line.level)}>
                  <p className="font-semibold">
                    Ligne {index + 1} : {line.status}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {lineDetails(line).map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">2. Chiffrer une fourniture et sa traçabilité</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {"Saisissez vos propres montants. Si vous ne préparez pas de variante, indiquez le même prix unitaire dans les deux champs."}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NumberField label="Quantité" value={form.cost.qty} onChange={(value) => setCost("qty", value)} />
          <NumberField label="Prix unitaire (€ HT)" value={form.cost.price} onChange={(value) => setCost("price", value)} />
          <NumberField label="Prix unitaire de la variante (€ HT)" value={form.cost.alt} onChange={(value) => setCost("alt", value)} />
          <NumberField label="Livraison (€ HT)" value={form.cost.delivery} onChange={(value) => setCost("delivery", value)} />
          <NumberField label="Temps consacré à la traçabilité (h)" value={form.cost.hours} onChange={(value) => setCost("hours", value)} />
          <NumberField label="Taux horaire (€ HT)" value={form.cost.rate} onChange={(value) => setCost("rate", value)} />
          <label className="text-sm font-medium">
            Taux de TVA
            <select className={fieldClass + " pr-8"} value={form.cost.vat} onChange={(event) => setCost("vat", event.target.value)}>
              {Object.entries(VAT_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!isCostOk(cost) ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{cost.error}</p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Coût de la traçabilité HT" value={formatCents(cost.trace)} />
            <Kpi label="Total HT" value={formatCents(cost.main.ht)} highlight />
            <Kpi label="Total TTC" value={formatCents(cost.main.ttc)} />
            <Kpi label="Variante HT" value={formatCents(cost.alt.ht)} />
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Textes à adapter</h2>
        {(
          [
            ["Texte interne à reprendre pour préparer le devis", texts[0]],
            ["Demande d'informations au fournisseur", texts[1]],
            ["Récapitulatif du chiffrage", texts[2]],
          ] as const
        ).map(([title, text]) => (
          <div key={title} className="mt-4">
            <p className="text-sm font-semibold">{title}</p>
            <textarea
              className="mt-2 min-h-[96px] w-full rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm leading-6 ring-1 ring-mk-border"
              readOnly
              value={text}
            />
            <div className="mt-2">
              <CopyButton text={text} label={"Copier : " + title} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function LineFields({
  index,
  line,
  onChange,
}: {
  index: number;
  line: LineInput;
  onChange: (key: keyof LineInput, value: string) => void;
}) {
  return (
    <div className="mt-5 border-t border-mk-border pt-4">
      <h3 className="text-sm font-semibold">Ligne {index + 1}</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <SelectField label="Produit ou prestation" value={line.product} options={PRODUCTS} onChange={(value) => onChange("product", value)} />
        <SelectField label="État du produit" value={line.state} options={STATES} onChange={(value) => onChange("state", value)} />
        <SelectField label="Rôle de votre entreprise" value={line.role} options={ROLES} onChange={(value) => onChange("role", value)} />
        <SelectField
          label="Informations de traçabilité disponibles"
          value={line.info}
          options={INFO_OPTS}
          onChange={(value) => onChange("info", value)}
        />
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select className={fieldClass + " pr-8"} value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(options).map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input className={fieldClass} inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Kpi({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={"rounded-xl px-4 py-3 ring-1 " + (highlight ? "bg-[#FFF7F0] ring-[#F4C4A4]" : "bg-[#fcf9f5] ring-mk-border")}>
      <p className="text-xs text-mk-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
