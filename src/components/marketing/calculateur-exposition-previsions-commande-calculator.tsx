"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  MOIS,
  STATUT_LABELS,
  computeExpo,
  fmtEur,
  fmtInt,
  fmtPct,
  pieces,
} from "@/lib/marketing/calculateur-exposition-previsions-commande";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE_MOIS =
  "La matière et les pièces finies servent d'abord les besoins de la zone ferme et de la zone matière. Ce qui dépasse les quantités annoncées par le client sur cette période est traité comme votre choix : la clause de reprise ne le couvre pas.";

const NOTE =
  "Code civil, articles 1103, 1104 et 1231-3 ; code de commerce, article L442-1 II, dans sa rédaction issue de la loi n° 2026-796 du 18 août 2026 (en vigueur depuis le 20 août 2026) ; Cass. com., 4 novembre 2014, n° 13-22.202 ; CA Paris, 27 janvier 2021, n° 19/03380 ; Cass. com., 19 octobre 2022, n° 21-17.653. Textes lus le 10 décembre 2026.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Vue = {
  x: { horizonFerme: number };
  f: number[];
  r: number[];
  N: number;
  W: number;
  excesFinis: number;
  excesMatiere: number;
  expoMat: number;
  expoFin: number;
  exposition: number;
  couvert: number;
  nonCouvert: number;
  montantFerme: number;
  baisse6: number;
  pct6: number | null;
  controles: Controle[];
  niveau: string;
  verdict: string;
  verdictClass: string;
  actions: string[];
  clauseTxt: string;
  message: string;
  recap: string;
};

export function CalculateurExpositionPrevisionsCommandeCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeExpo(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Ce qui est écrit</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="clause"
            label="Ce que dit votre devis ou votre contrat sur les prévisions"
            hint="Une prévision « indicative » n'engage pas le client à acheter."
            value={values.clause}
            options={LABEL_SETS.clause}
            onChange={setValue}
          />
          <DateField id="dateBaisse" label="Date de la nouvelle prévision" value={values.dateBaisse} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="horizonFerme"
            label="Zone ferme (mois)"
            hint="Mois où les quantités valent commande."
            min="0"
            max="6"
            step="1"
            value={values.horizonFerme}
            onChange={setValue}
          />
          <NumberField
            id="horizonMatiere"
            label="Zone matière (mois après la zone ferme)"
            hint="Mois pour lesquels le client autorise l'achat de matière."
            min="0"
            max="6"
            step="1"
            value={values.horizonMatiere}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le prix et les coûts par pièce</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="prix" label="Prix de vente unitaire (€ HT)" min="0" max="100000" step="0.0001" value={values.prix} onChange={setValue} />
          <NumberField id="coutMatiere" label="Coût matière par pièce (€)" min="0" max="100000" step="0.0001" value={values.coutMatiere} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="coutTransfo"
            label="Coût de transformation par pièce (€)"
            hint="Main-d'œuvre, machine, traitements : ce que coûte une pièce finie en plus de la matière."
            min="0"
            max="100000"
            step="0.0001"
            value={values.coutTransfo}
            onChange={setValue}
          />
          <NumberField
            id="reemploi"
            label="Part de la matière réutilisable ailleurs (%)"
            hint="Matière standard revendable ou utilisable pour d'autres clients."
            min="0"
            max="100"
            step="1"
            value={values.reemploi}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les prévisions sur six mois</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="f1" label="Mois 1, ancienne prévision (pièces)" min="0" max="10000000" step="1" value={values.f1} onChange={setValue} />
          <NumberField id="r1" label="Mois 1, nouvelle prévision (pièces)" min="0" max="10000000" step="1" value={values.r1} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="f2" label="Mois 2, ancienne prévision (pièces)" min="0" max="10000000" step="1" value={values.f2} onChange={setValue} />
          <NumberField id="r2" label="Mois 2, nouvelle prévision (pièces)" min="0" max="10000000" step="1" value={values.r2} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="f3" label="Mois 3, ancienne prévision (pièces)" min="0" max="10000000" step="1" value={values.f3} onChange={setValue} />
          <NumberField id="r3" label="Mois 3, nouvelle prévision (pièces)" min="0" max="10000000" step="1" value={values.r3} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="f4" label="Mois 4, ancienne prévision (pièces)" min="0" max="10000000" step="1" value={values.f4} onChange={setValue} />
          <NumberField id="r4" label="Mois 4, nouvelle prévision (pièces)" min="0" max="10000000" step="1" value={values.r4} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="f5" label="Mois 5, ancienne prévision (pièces)" min="0" max="10000000" step="1" value={values.f5} onChange={setValue} />
          <NumberField id="r5" label="Mois 5, nouvelle prévision (pièces)" min="0" max="10000000" step="1" value={values.r5} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="f6" label="Mois 6, ancienne prévision (pièces)" min="0" max="10000000" step="1" value={values.f6} onChange={setValue} />
          <NumberField id="r6" label="Mois 6, nouvelle prévision (pièces)" min="0" max="10000000" step="1" value={values.r6} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Votre stock le jour de la nouvelle prévision</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="stockFinis"
            label="Pièces finies sans livraison faite"
            min="0"
            max="100000000"
            step="1"
            value={values.stockFinis}
            onChange={setValue}
          />
          <NumberField
            id="stockMatiere"
            label="Matière en stock ou commandée non annulable (en pièces)"
            hint="Exprimez la matière en nombre de pièces qu'elle permet de faire."
            min="0"
            max="100000000"
            step="1"
            value={values.stockMatiere}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="stockAccepte"
            label="Pièces finies que le client a accepté par écrit de reprendre"
            hint="Stock de sécurité ou fabrication d'avance demandés par écrit."
            min="0"
            max="100000000"
            step="1"
            value={values.stockAccepte}
            onChange={setValue}
          />
          <NumberField
            id="anciennete"
            label="Ancienneté de la relation (années)"
            min="0"
            max="100"
            step="1"
            value={values.anciennete}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le contexte de la baisse</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="negociation"
            label="La baisse arrive-t-elle pendant une renégociation ?"
            value={values.negociation}
            options={LABEL_SETS.negociation}
            onChange={setValue}
          />
          <SelectField id="cause" label="Cause de la baisse" value={values.cause} options={LABEL_SETS.cause} onChange={setValue} />
        </div>
        <div className="mt-4">
          <SelectField
            id="incitation"
            label="Le client vous a-t-il demandé d'augmenter vos capacités ou votre stock ?"
            value={values.incitation}
            options={LABEL_SETS.incitation}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Besoin sur la zone ferme et la zone matière" value={pieces(view.N)} />
          <Metric label="Matière sans emploi" value={fmtInt(view.excesMatiere) + " pièces, " + fmtEur(view.expoMat)} />
          <Metric label="Pièces finies sans commande" value={fmtInt(view.excesFinis) + " pièces, " + fmtEur(view.expoFin)} />
          <Metric label="Stock sans emploi (exposition)" value={fmtEur(view.exposition)} />
          <Metric label="Couvert par ce qui est écrit" value={fmtEur(view.couvert)} />
          <Metric label="Reste à votre charge" value={fmtEur(view.nonCouvert)} />
          <Metric label="Commandes fermes réduites" value={fmtEur(view.montantFerme) + " HT"} />
          <Metric label="Baisse sur six mois" value={view.pct6 === null ? "non calculée" : view.baisse6 > 0 ? fmtPct(view.pct6) : "aucune"} />
          <Metric label="Niveau" value={view.niveau} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdictClass)}>{view.verdict}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Mois par mois</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="text-left text-mk-muted">
                <th className="py-2 pr-2 font-semibold">Mois</th>
                <th className="py-2 pr-2 font-semibold">Zone</th>
                <th className="py-2 pr-2 font-semibold">Ancienne</th>
                <th className="py-2 pr-2 font-semibold">Nouvelle</th>
                <th className="py-2 pr-2 font-semibold">Écart</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: MOIS }, (_, i) => {
                const zone = i < view.x.horizonFerme ? "Ferme" : i < view.W ? "Matière" : "Indicative";
                return (
                  <tr key={i}>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{"Mois " + (i + 1)}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{zone}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtInt(view.f[i])}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtInt(view.r[i])}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtInt(view.r[i] - view.f[i])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{NOTE_MOIS}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le contrôle point par point</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="text-left text-mk-muted">
                <th className="py-2 pr-2 font-semibold">Point</th>
                <th className="py-2 pr-2 font-semibold">Statut</th>
                <th className="py-2 pr-2 font-semibold">Ce que cela veut dire</th>
              </tr>
            </thead>
            <tbody>
              {view.controles.map((row) => (
                <tr key={row.id} className={rowClass(row.statut)}>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.label}</td>
                  <td className={"border-t border-mk-border py-2 pr-2 align-top font-medium " + statusClass(row.statut)}>
                    {STATUT_LABELS[row.statut as keyof typeof STATUT_LABELS]}
                  </td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.texte}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{NOTE}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">La clause à reprendre dans votre devis</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clauseTxt}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.clauseTxt} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">{"Ce qu'il faut faire"}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-mk-ink">
          {view.actions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le courriel au client</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.message}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.message} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Récapitulatif</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.recap}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.recap} />
        </div>
      </section>
    </div>
  );
}

function SelectField({
  id,
  label,
  hint,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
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
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function NumberField({
  id,
  label,
  hint,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  min: string;
  max: string;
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
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
    </div>
  );
}

function DateField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (id: string, value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input id={id} type="date" className={fieldClass} value={value} onChange={(event) => onChange(id, event.target.value)} />
      {hint ? <p className="mt-1.5 text-[13px] leading-5 text-mk-faint">{hint}</p> : null}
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

function alertClass(etat: string) {
  if (etat === "ok") return "bg-emerald-50 font-semibold text-emerald-800";
  if (etat === "bad") return "bg-rose-50 font-semibold text-rose-800";
  if (etat === "warn") return "bg-amber-50 font-semibold text-amber-900";
  return "bg-[#fce8dc] font-medium text-mk-ink";
}

function rowClass(statut: string) {
  if (statut === "bad" || statut === "warn") return "bg-amber-50";
  return "";
}

function statusClass(statut: string) {
  if (statut === "ok") return "text-emerald-700";
  if (statut === "bad") return "text-rose-700";
  if (statut === "warn") return "text-amber-800";
  return "text-mk-muted";
}
