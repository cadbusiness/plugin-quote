"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  PRESET_DEROULANT,
  PRESET_GARAGE,
  PRESET_NUMERIQUE,
  PRESET_VARIANTE,
  REDUCTION_OPTS,
  SCHEME_OPTS,
  SCOPE_OPTS,
  SIGN12_OPTS,
  SIGN20_OPTS,
  SIGN_SMALL_OPTS,
  TAXED_OPTS,
  TYPE_OPTS,
  cloneProject,
  computeProject,
  formatCents,
  fr,
  isProjectOk,
  type GroupInput,
  type ProjectInput,
} from "@/lib/marketing/calculateur-taxe-publicite-exterieure-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

export function CalculateurTaxePubliciteExterieure2027() {
  const [form, setForm] = useState<ProjectInput>(() => cloneProject(PRESET_GARAGE));
  const result = useMemo(() => computeProject(form), [form]);

  function setField<K extends keyof ProjectInput>(id: K, value: ProjectInput[K]) {
    setForm((current) => ({ ...current, [id]: value }));
  }

  function setGroup(index: 0 | 1 | 2, key: keyof GroupInput, value: string) {
    setForm((current) => {
      const groups: ProjectInput["groups"] = [{ ...current.groups[0] }, { ...current.groups[1] }, { ...current.groups[2] }];
      groups[index] = { ...groups[index], [key]: value };
      return { ...current, groups };
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">1. Collectivité et supports</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {"Saisissez des faces identiques dans un même groupe. Regroupez uniquement les enseignes d'une même activité sur un même immeuble, y compris celles que le client conserve. Les exemples proposés sont fictifs."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <PresetButton label="Exemple du garage" onClick={() => setForm(cloneProject(PRESET_GARAGE))} />
          <PresetButton label="Variante du garage" onClick={() => setForm(cloneProject(PRESET_VARIANTE))} />
          <PresetButton label="Exemple de l'écran numérique" onClick={() => setForm(cloneProject(PRESET_NUMERIQUE))} />
          <PresetButton label="Exemple du panneau déroulant" onClick={() => setForm(cloneProject(PRESET_DEROULANT))} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField label="La collectivité a-t-elle instauré la taxe ?" value={form.taxed} options={TAXED_OPTS} onChange={(value) => setField("taxed", value)} />
          <NumberField
            label="Population de la collectivité compétente"
            hint="Population au 1er janvier 2026 de la collectivité qui a instauré la taxe. Les tarifs normaux suivent cette population. Les tarifs majorés ne concernent qu'une commune, selon la taille de cette commune, pas celle de l'intercommunalité."
            value={form.population}
            onChange={(value) => setField("population", value)}
          />
          <SelectField label="Barème appliqué selon la délibération" value={form.scheme} options={SCHEME_OPTS} onChange={(value) => setField("scheme", value)} />
          <SelectField label="Enseignes jusqu'à 7 m²" value={form.signSmall} options={SIGN_SMALL_OPTS} onChange={(value) => setField("signSmall", value)} />
          <SelectField
            label="Réduction locale des enseignes non scellées, jusqu'à 12 m²"
            hint="Ce seuil se calcule sans les enseignes scellées au sol."
            value={form.sign12}
            options={SIGN12_OPTS}
            onChange={(value) => setField("sign12", value)}
          />
          <SelectField
            label="Réduction locale des ensembles d'enseignes de plus de 12 à 20 m²"
            value={form.sign20}
            options={SIGN20_OPTS}
            onChange={(value) => setField("sign20", value)}
          />
          <NumberField
            label="Prix des prestations (€ HT), facultatif"
            hint="La TVA affichée est celle du taux normal de 20 %."
            value={form.price}
            onChange={(value) => setField("price", value)}
          />
        </div>
        {form.groups.map((group, index) => (
          <GroupFields key={index} index={index as 0 | 1 | 2} group={group} onChange={setGroup} />
        ))}
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">2. Estimation pour 2027</h2>
        {!isProjectOk(result) ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            {result.error}
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-mk-muted">{result.summary}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Taxe estimée pour 2027" value={formatCents(result.total)} highlight />
              <Kpi label="Sur douze mois, tarifs 2027" value={formatCents(result.annual)} />
              <Kpi label="Mêmes mois et mêmes réductions, tarifs 2026" value={formatCents(result.previous)} />
              <Kpi label="Écart avec les tarifs 2026" value={formatCents(result.diff)} />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-mk-muted">
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Support</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Surface taxable</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Tarif appliqué par m²</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Mois</th>
                    <th className="border-b border-mk-border px-2 py-2 font-medium">Taxe 2027</th>
                  </tr>
                </thead>
                <tbody>
                  {result.lines.map((line) => (
                    <tr key={line.name}>
                      <td className="border-b border-mk-border px-2 py-2 align-top">
                        {line.name} : {line.note}
                      </td>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{fr(line.surface)} m²</td>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{fr(line.rate)} €</td>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{line.months}</td>
                      <td className="border-b border-mk-border px-2 py-2 align-top">{formatCents(line.due)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm leading-6 text-mk-muted">
              {result.quote
                ? "Prestations : " +
                  formatCents(result.quote.ht) +
                  " HT + " +
                  formatCents(result.quote.vat) +
                  " de TVA = " +
                  formatCents(result.quote.ttc) +
                  " TTC. La taxe estimée n'est pas incluse."
                : "Aucun prix de prestations renseigné."}
            </p>
            {result.warnings.length > 0 ? <p className="mt-2 text-sm leading-6 text-mk-muted">{result.warnings.join(" ")}</p> : null}
            <h3 className="mt-6 text-sm font-semibold">Textes pour votre devis</h3>
            <div className="mt-3 space-y-4">
              <TextBlock title="Détail de la taxe" text={result.texts[0]} />
              <TextBlock title="Mention pour le devis" text={result.texts[1]} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function GroupFields({
  index,
  group,
  onChange,
}: {
  index: 0 | 1 | 2;
  group: GroupInput;
  onChange: (index: 0 | 1 | 2, key: keyof GroupInput, value: string) => void;
}) {
  return (
    <div className="mt-6 border-t border-mk-border pt-4">
      <h3 className="text-sm font-semibold">Groupe {index + 1}</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <SelectField label="Type de support" value={group.type} options={TYPE_OPTS} onChange={(value) => onChange(index, "type", value)} />
        <NumberField label="Surface par face (m²)" value={group.area} onChange={(value) => onChange(index, "area", value)} />
        <NumberField
          label="Nombre de faces identiques"
          hint="Comptez toutes les faces visibles. Pour une publicité ou une préenseigne, chaque face reste un support distinct."
          value={group.faces}
          onChange={(value) => onChange(index, "faces", value)}
        />
        <NumberField
          label="Nombre d'affiches successives"
          hint="Indiquez 1 si le support n'est pas déroulant."
          value={group.posters}
          onChange={(value) => onChange(index, "posters", value)}
        />
        <SelectField label="Situation du support" value={group.scope} options={SCOPE_OPTS} onChange={(value) => onChange(index, "scope", value)} />
        <NumberField
          label="Surface exonérée par face (m²)"
          hint="Après multiplication par le nombre d'affiches. Indiquez 0 sans exonération."
          value={group.exempt}
          onChange={(value) => onChange(index, "exempt", value)}
        />
        <SelectField
          label="Réduction locale pour publicité ou préenseigne"
          hint="Préenseignes, publicités sous concession communale, mobilier urbain ou kiosques à journaux, selon la délibération."
          value={group.reduction}
          options={REDUCTION_OPTS}
          onChange={(value) => onChange(index, "reduction", value)}
        />
        <label className="text-sm font-medium">
          Date de pose
          <input className={fieldClass} type="date" value={group.start} onChange={(event) => onChange(index, "start", event.target.value)} />
        </label>
        <label className="text-sm font-medium">
          Date de dépose (facultative)
          <input className={fieldClass} type="date" value={group.end} onChange={(event) => onChange(index, "end", event.target.value)} />
          <span className="mt-1 block text-xs font-normal text-mk-muted">Le support est considéré comme retiré à partir de cette date.</span>
        </label>
      </div>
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

function SelectField({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select className={fieldClass + " pr-8"} value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(options).map(([id, optionLabel]) => (
          <option key={id} value={id}>
            {optionLabel}
          </option>
        ))}
      </select>
      {hint ? <span className="mt-1 block text-xs font-normal text-mk-muted">{hint}</span> : null}
    </label>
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
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
