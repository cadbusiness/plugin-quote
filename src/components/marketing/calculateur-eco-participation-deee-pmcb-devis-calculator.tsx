"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  TYPE_DEEE_OPTS,
  compute,
  fmtEur,
  type EcoResult,
} from "@/lib/marketing/calculateur-eco-participation-deee-pmcb-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurEcoParticipationDeeePmcbDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as EcoResult, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const kpis = [
    ["Total produits hors éco-participation", fmtEur(view.produitsHt) + " HT"],
    ["Éco-participation DEEE", fmtEur(view.ecoDeeeHt) + " HT"],
    ["Éco-participation PMCB", fmtEur(view.ecoPmcbHt) + " HT"],
    ["Total HT avant remise", fmtEur(view.totalHt) + " HT, soit " + fmtEur(view.totalTtc) + " TTC"],
    ["Remise sur le prix produit uniquement", fmtEur(view.remiseProduitHt) + " HT"],
    [
      "Total HT après remise sur le prix produit",
      fmtEur(view.totalRemiseHt) + " HT, soit " + fmtEur(view.totalRemiseTtc) + " TTC",
    ],
    [
      "Total HT si la remise touche aussi l'éco-participation",
      fmtEur(view.totalErreurHt) + " HT, soit " + fmtEur(view.totalErreurTtc) + " TTC",
    ],
    ["Écart entre les deux présentations", fmtEur(view.ecartHt) + " HT"],
    ["Éco-participation sur l'année", fmtEur(view.ecoAnHt) + " HT"],
    [
      "Éco-participation oubliée sur l'année (" + view.devisOublies + " devis)",
      fmtEur(view.perteAnHt) + " HT",
    ],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">1. Produits et éco-participation</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="qteDeee"
            label="Nombre d'équipements électriques (luminaires, etc.)"
            min="0"
            step="1"
            value={values.qteDeee}
            onChange={setValue}
          />
          <NumberField
            id="prixDeee"
            label="Prix unitaire produit (€ HT)"
            min="0"
            step="1"
            value={values.prixDeee}
            onChange={setValue}
          />
          <NumberField
            id="ecoDeee"
            label="Éco-participation DEEE par unité (€ HT)"
            min="0"
            step="0.01"
            value={values.ecoDeee}
            onChange={setValue}
          />
          <SelectField
            id="typeDeee"
            label="Type d'équipement"
            value={values.typeDeee}
            options={TYPE_DEEE_OPTS}
            onChange={setValue}
          />
          <NumberField
            id="qtePmcb"
            label="Quantité de produits de construction (m²)"
            min="0"
            step="1"
            value={values.qtePmcb}
            onChange={setValue}
          />
          <NumberField
            id="prixPmcb"
            label="Prix unitaire produit (€ HT / m²)"
            min="0"
            step="0.5"
            value={values.prixPmcb}
            onChange={setValue}
          />
          <NumberField
            id="ecoPmcb"
            label="Éco-participation PMCB par m² (€ HT)"
            min="0"
            step="0.01"
            value={values.ecoPmcb}
            onChange={setValue}
          />
          <NumberField
            id="tauxTva"
            label="Taux de TVA (%)"
            min="0"
            max="100"
            step="0.5"
            value={values.tauxTva}
            onChange={setValue}
          />
        </div>
      </form>

      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">2. Remise et impact annuel</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="remisePct"
            label="Remise demandée (%)"
            min="0"
            max="100"
            step="1"
            value={values.remisePct}
            onChange={setValue}
          />
          <NumberField
            id="devisAn"
            label="Devis de ce type par an"
            min="0"
            step="1"
            value={values.devisAn}
            onChange={setValue}
          />
          <NumberField
            id="partOublieePct"
            label="Part des devis où l'éco-participation est oubliée (%)"
            min="0"
            max="100"
            step="1"
            value={values.partOublieePct}
            onChange={setValue}
          />
        </div>
      </form>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">3. Résultats</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {kpis.map((row) => (
            <Metric key={row[0]} label={row[0]} value={row[1]} />
          ))}
        </dl>
        <p
          className={
            "mt-4 rounded-xl px-4 py-3 text-sm font-semibold " +
            (view.alerteTone === "warn" ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-800")
          }
        >
          {view.alerte}
        </p>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {
            "L'éco-participation facturée entre dans la base de TVA. Pour les EEE ménagers, l'article L. 541-10-20 du Code de l'environnement interdit la réfaction de ce coût. Pour les PMCB, la répercussion sans réfaction dépend du contrat type de l'éco-organisme et des CGV (article R. 543-290-3)."
          }
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">4. Bloc éco-participation à copier dans le devis</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">
          {view.clause}
        </pre>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CopyButton text={view.clause} label="Copier le bloc" />
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Créer un compte Free sur QuoteBuilder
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
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: string;
  max?: string;
  step: string;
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
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums text-mk-accent">{value}</dd>
    </div>
  );
}
