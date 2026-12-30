"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  PRESET_AGRICOLE,
  PRESET_BOIS,
  PRESET_COMMUNE,
  PRESET_COMMUNE2,
  PRESET_DOMAINE,
  PRESET_RENOVATION,
  PROJECT_OPTS,
  SITUATION_OPTS,
  VAT_OPTS,
  YES_NO,
  YES_NO_UNKNOWN,
  ZONE_OPTS,
  computeProject,
  displayStatus,
  formatCents,
  isProjectOk,
  type ProjectId,
  type ProjectInput,
  type SegmentInput,
  type SituationId,
  type VatId,
  type YesNoId,
  type YesNoUnknownId,
  type ZoneId,
} from "@/lib/marketing/calculateur-cloture-espaces-naturels-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const SEGMENT_NAMES = ["A", "B", "C"] as const;

function cloneProject(input: ProjectInput): ProjectInput {
  return {
    ...input,
    segments: [{ ...input.segments[0] }, { ...input.segments[1] }, { ...input.segments[2] }],
  };
}

export function CalculateurClotureEspacesNaturels2027() {
  const [form, setForm] = useState<ProjectInput>(() => cloneProject(PRESET_DOMAINE));
  const result = useMemo(() => computeProject(form), [form]);

  function setField<K extends keyof ProjectInput>(id: K, value: ProjectInput[K]) {
    setForm((current) => ({ ...current, [id]: value }));
  }

  function setSegment(index: 0 | 1 | 2, key: keyof SegmentInput, value: string) {
    setForm((current) => {
      const segments: ProjectInput["segments"] = [
        { ...current.segments[0] },
        { ...current.segments[1] },
        { ...current.segments[2] },
      ];
      segments[index] = { ...segments[index], [key]: value };
      return { ...current, segments };
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">1. Analyse des tronçons</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {"Découpez le chantier en trois tronçons au maximum. Indiquez 0 si un tronçon n'est pas utilisé. Les prix des préréglages sont fictifs."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <PresetButton label="Domaine avec logement" onClick={() => setForm(cloneProject(PRESET_DOMAINE))} />
          <PresetButton label="Commune, version conforme" onClick={() => setForm(cloneProject(PRESET_COMMUNE))} />
          <PresetButton label="Commune, modèle initial" onClick={() => setForm(cloneProject(PRESET_COMMUNE2))} />
          <PresetButton label="Clôtures existantes dans un bois" onClick={() => setForm(cloneProject(PRESET_BOIS))} />
          <PresetButton label="Rénovation d'une clôture ancienne" onClick={() => setForm(cloneProject(PRESET_RENOVATION))} />
          <PresetButton label="Parcelle agricole" onClick={() => setForm(cloneProject(PRESET_AGRICOLE))} />
        </div>
        <label className="mt-4 block max-w-xs text-sm font-medium">
          Date prévue des travaux
          <input
            className={fieldClass}
            type="date"
            value={form.date}
            onChange={(event) => setField("date", event.target.value)}
          />
        </label>
        {SEGMENT_NAMES.map((name, index) => (
          <SegmentFields
            key={name}
            name={name}
            segment={form.segments[index]}
            onChange={(key, value) => setSegment(index as 0 | 1 | 2, key, value)}
          />
        ))}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">2. Comparaison des deux chiffrages</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {"Tous les coûts saisis sont comptés. Mettez 0 pour un tronçon sur lequel aucun travail n'est prévu. Les caractéristiques analysées ci-dessus sont celles de la solution principale."}
        </p>
        {SEGMENT_NAMES.map((name, index) => (
          <div key={name} className="mt-5 border-t border-mk-border pt-4">
            <h3 className="text-sm font-semibold">Tronçon {name}</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <NumberField
                label="Solution principale (€ HT / m)"
                value={form.segments[index].price}
                onChange={(value) => setSegment(index as 0 | 1 | 2, "price", value)}
              />
              <NumberField
                label="Dépose et évacuation (€ HT / m)"
                hint="Commun aux deux solutions."
                value={form.segments[index].removal}
                onChange={(value) => setSegment(index as 0 | 1 | 2, "removal", value)}
              />
              <NumberField
                label="Variante (€ HT / m)"
                value={form.segments[index].alt}
                onChange={(value) => setSegment(index as 0 | 1 | 2, "alt", value)}
              />
            </div>
          </div>
        ))}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <NumberField label="Frais fixes, solution principale (€ HT)" value={form.fixed} onChange={(value) => setField("fixed", value)} />
          <NumberField label="Frais fixes, variante (€ HT)" value={form.fixedAlt} onChange={(value) => setField("fixedAlt", value)} />
          <label className="text-sm font-medium">
            TVA
            <select
              className={fieldClass + " pr-8"}
              value={form.vat}
              onChange={(event) => setField("vat", event.target.value as VatId)}
            >
              {Object.entries(VAT_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!isProjectOk(result) ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{result.error}</p>
        ) : (
          <>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead>
                  <tr className="text-mk-muted">
                    <th className="py-2 pr-3 font-medium">Tronçon</th>
                    <th className="py-2 pr-3 font-medium">Analyse</th>
                    <th className="py-2 pr-3 text-right font-medium">Solution principale HT</th>
                    <th className="py-2 text-right font-medium">Variante HT</th>
                  </tr>
                </thead>
                <tbody>
                  {result.segments.map((segment, index) => (
                    <tr key={SEGMENT_NAMES[index]} className="border-t border-mk-border align-top">
                      <td className="py-3 pr-3 font-medium">{SEGMENT_NAMES[index]}</td>
                      <td className="py-3 pr-3">
                        {segment.active ? (
                          <>
                            <span className="font-medium">{displayStatus(segment.status)}</span>
                            <span className="mt-1 block text-mk-muted">{segment.messages.join(" ")}</span>
                          </>
                        ) : (
                          "Non utilisé"
                        )}
                      </td>
                      <td className="py-3 pr-3 text-right whitespace-nowrap">
                        {segment.active ? formatCents(segment.cost) : ""}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">{segment.active ? formatCents(segment.altCost) : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Kpi label="Solution principale HT" value={formatCents(result.total)} highlight />
              <Kpi label="TVA principale" value={formatCents(result.tax)} />
              <Kpi label="Solution principale TTC" value={formatCents(result.ttc)} />
              <Kpi label="Variante HT" value={formatCents(result.altTotal)} />
              <Kpi label="Variante TTC" value={formatCents(result.altTtc)} />
              <Kpi label="Écart HT (principale moins variante)" value={formatCents(result.diff)} />
            </div>
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{result.timing}</p>
          </>
        )}
        <p className="mt-4 text-sm leading-6 text-mk-muted">
          {"Ce calcul aide à préparer le devis. Vérifiez le document d'urbanisme, le document régional sur les matériaux et les déclarations à effectuer."}
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Textes à copier dans le devis</h2>
        {isProjectOk(result) ? (
          <>
            {(
              [
                ["Descriptif des tronçons", result.texts[0]],
                ["Montants", result.texts[1]],
                ["Réserves", result.texts[2]],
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
          </>
        ) : (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
            Corrigez les saisies des blocs 1 et 2 pour générer les textes. {result.error}
          </p>
        )}
      </section>
    </div>
  );
}

function SegmentFields({
  name,
  segment,
  onChange,
}: {
  name: string;
  segment: SegmentInput;
  onChange: (key: keyof SegmentInput, value: string) => void;
}) {
  return (
    <div className="mt-5 border-t border-mk-border pt-4">
      <h3 className="text-sm font-semibold">Tronçon {name}</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NumberField
          label="Longueur (m)"
          hint="Indiquez 0 si ce tronçon n'est pas utilisé."
          value={segment.length}
          onChange={(value) => onChange("length", value)}
        />
        <label className="text-sm font-medium">
          Projet
          <select
            className={fieldClass + " pr-8"}
            value={segment.project}
            onChange={(event) => onChange("project", event.target.value as ProjectId)}
          >
            {Object.entries(PROJECT_OPTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Localisation
          <select
            className={fieldClass + " pr-8"}
            value={segment.zone}
            onChange={(event) => onChange("zone", event.target.value as ZoneId)}
          >
            {Object.entries(ZONE_OPTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Situation du tronçon
          <select
            className={fieldClass + " pr-8"}
            value={segment.situation}
            onChange={(event) => onChange("situation", event.target.value as SituationId)}
          >
            {Object.entries(SITUATION_OPTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <NumberField
          label="Distance depuis les limites du bâtiment (m)"
          hint="Depuis les limites de l'habitation ou du siège d'exploitation jusqu'au point le plus éloigné du tronçon."
          value={segment.distance}
          onChange={(value) => onChange("distance", value)}
        />
        <NumberField
          label="Année de pose"
          hint="Pour une clôture existante. Laissez vide si inconnue."
          value={segment.year}
          onChange={(value) => onChange("year", value)}
        />
        <label className="text-sm font-medium">
          Le propriétaire peut prouver la date de pose
          <select
            className={fieldClass + " pr-8"}
            value={segment.proof}
            onChange={(event) => onChange("proof", event.target.value as YesNoId)}
          >
            {Object.entries(YES_NO).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <NumberField
          label="Hauteur du sommet depuis le sol (cm)"
          value={segment.height}
          onChange={(value) => onChange("height", value)}
        />
        <NumberField
          label="Passage sous la clôture (cm)"
          value={segment.clearance}
          onChange={(value) => onChange("clearance", value)}
        />
        <label className="text-sm font-medium">
          Matériau admis par le document régional
          <select
            className={fieldClass + " pr-8"}
            value={segment.material}
            onChange={(event) => onChange("material", event.target.value as YesNoUnknownId)}
          >
            {Object.entries(YES_NO_UNKNOWN).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          {"Absence d'élément blessant ou piégeant"}
          <select
            className={fieldClass + " pr-8"}
            value={segment.safe}
            onChange={(event) => onChange("safe", event.target.value as YesNoUnknownId)}
          >
            {Object.entries(YES_NO_UNKNOWN).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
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
