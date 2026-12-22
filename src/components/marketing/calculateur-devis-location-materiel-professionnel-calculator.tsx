"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  UNITE_JOURS_OPTS,
  compute,
  fmtEur,
  type LocationResult,
} from "@/lib/marketing/calculateur-devis-location-materiel-professionnel";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurDevisLocationMaterielProfessionnelCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as LocationResult, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const kpis = [
    ["Loyer net HT (après remise)", fmtEur(view.loyerNetHt)],
    ["Contribution bris de machine HT", fmtEur(view.brisHt) + " (franchise " + fmtEur(view.franchiseHt) + ")"],
    ["Total devis initial HT", fmtEur(view.totalDevisHt)],
    ["Total devis initial TTC (TVA " + fmtEur(view.tvaDevis) + ")", fmtEur(view.totalDevisTtc)],
    ["Dépôt de garantie (à part, hors TVA)", fmtEur(view.depotGarantie)],
    ["Suppléments retour HT / TTC", fmtEur(view.totalSupHt) + " HT (" + fmtEur(view.totalSupTtc) + " TTC)"],
    ["Reste dépôt à restituer après imputation", fmtEur(view.resteDepotARestituer)],
    [
      "Manque à gagner annuel sans clause (" + view.dossiersTouchesAn + " contrats)",
      fmtEur(view.manqueAGagnerAnHt) + " HT",
    ],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">1. Paramètres du devis initial</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="tarifJour" label="Tarif journalier catalogue par unité (€ HT)" min="0" step="10" value={values.tarifJour} onChange={setValue} />
          <NumberField id="quantite" label="Nombre d'unités / lots" min="1" step="1" value={values.quantite} onChange={setValue} />
          <NumberField id="jours" label="Durée de location (jours)" min="1" step="1" value={values.jours} onChange={setValue} />
          <SelectField id="uniteJours" label="Unité de décompte" value={values.uniteJours} options={UNITE_JOURS_OPTS} onChange={setValue} />
          <NumberField id="remisePct" label="Remise durée (%)" min="0" max="100" step="1" value={values.remisePct} onChange={setValue} />
          <NumberField id="forfaitHeuresJour" label="Forfait horaire inclus (h/jour)" min="1" max="24" step="1" value={values.forfaitHeuresJour} onChange={setValue} />
          <NumberField
            id="brisPct"
            label="Contribution bris de machine (% du loyer net HT)"
            min="0"
            max="100"
            step="0.5"
            value={values.brisPct}
            onChange={setValue}
          />
          <NumberField id="franchiseHt" label="Franchise bris de machine (€ HT / sinistre)" min="0" step="50" value={values.franchiseHt} onChange={setValue} />
          <NumberField id="transportAr" label="Transport aller + retour (€ HT)" min="0" step="10" value={values.transportAr} onChange={setValue} />
          <NumberField id="tauxTva" label="Taux de TVA (%)" min="0" max="100" step="0.5" value={values.tauxTva} onChange={setValue} />
          <NumberField id="depotGarantie" label="Dépôt de garantie demandé (€, hors TVA)" min="0" step="100" value={values.depotGarantie} onChange={setValue} />
        </div>
      </form>

      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">2. Scénario de dépassement à la restitution (optionnel)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="joursRetard" label="Jours de retard de restitution" min="0" step="1" value={values.joursRetard} onChange={setValue} />
          <NumberField
            id="majorationRetardPct"
            label="Majoration retard sur tarif plein (%)"
            min="0"
            max="100"
            step="5"
            value={values.majorationRetardPct}
            onChange={setValue}
          />
          <NumberField id="heuresSup" label="Heures supplémentaires à l'horamètre" min="0" step="1" value={values.heuresSup} onChange={setValue} />
          <NumberField id="tarifHeureSup" label="Tarif heure supplémentaire (€ HT/h)" min="0" step="5" value={values.tarifHeureSup} onChange={setValue} />
          <NumberField id="forfaitNettoyage" label="Forfait nettoyage haute pression (€ HT)" min="0" step="5" value={values.forfaitNettoyage} onChange={setValue} />
          <NumberField id="carburantManquantHt" label="Carburant manquant refacturé (€ HT)" min="0" step="5" value={values.carburantManquantHt} onChange={setValue} />
        </div>
      </form>

      <form
        className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-base font-semibold">3. Projection annuelle sur votre parc</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="contratsAn" label="Nombre de contrats de location par an" min="0" step="1" value={values.contratsAn} onChange={setValue} />
          <NumberField
            id="partDepassementPct"
            label="Part de contrats avec dépassement (%)"
            min="0"
            max="100"
            step="5"
            value={values.partDepassementPct}
            onChange={setValue}
          />
        </div>
      </form>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Résultats du devis et du scénario de retour</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {kpis.map((row) => (
            <Metric key={row[0]} label={row[0]} value={row[1]} />
          ))}
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm font-semibold " + (view.couvertureDepot ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800")}>
          {view.alerte}
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">Clause « Conditions de location » prête à copier</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CopyButton text={view.clause} label="Copier la clause" />
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Créer un compte Free QuoteBuilder
          </Link>
          <Link
            href="/c/demo/rayonnage"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Voir la démo rayonnage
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
      {hint ? <p className="mt-1 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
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
