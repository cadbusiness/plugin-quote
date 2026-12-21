"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  ETAT_LABELS,
  LABEL_SETS,
  STATUT_LABELS,
  computeEcheancier,
  fmtEur,
  fmtNum,
  fmtPct,
} from "@/lib/marketing/calculateur-echeancier-essais-reception-equipement";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE_JALONS =
  "Un paiement « contesté » est un paiement que le devis relie à un événement mal défini, alors que le client conteste la conformité ou refuse de signer. Un paiement « bloqué » attend un événement prévu par le devis, comme des essais réussis ou la levée des réserves.";

const NOTE =
  "Code civil, articles 1103, 1194, 1217, 1353, 1603, 1604 et 1615 ; Cour de cassation, chambre commerciale, 10 février 2015, n° 13-24.501 (mise au point effective des machines complexes) ; Cour de cassation, première chambre civile, 12 juillet 2005, n° 03-13.851 (réception sans réserve et défauts apparents). Textes lus le 11 décembre 2026.";

type Jalon = { id: string; label: string; pct: number; montant: number; etat: string; texte: string };
type Controle = { id: string; label: string; statut: string; texte: string };
type Vue = {
  jalons: Jalon[];
  du: number;
  bloque: number;
  litige: number;
  attente: number;
  seuil: number;
  tresorerie: number;
  pctSum: number;
  niveau: string;
  verdict: string;
  verdictClass: string;
  controles: Controle[];
  actions: string[];
  clauseTxt: string;
  message: string;
  recap: string;
};

export function CalculateurEcheancierEssaisReceptionEquipementCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeEcheancier(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Ce que dit le devis</h2>
        <div className="mt-4">
          <SelectField
            id="ecrit"
            label="Ce que dit votre devis sur les essais et les jalons"
            hint="Un devis qui ne parle pas des essais laisse « livraison » et « mise en service » sans définition."
            value={values.ecrit}
            options={LABEL_SETS.ecrit}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="prix" label="Prix de l'équipement (€ HT)" min="0" max="100000000" step="0.01" value={values.prix} onChange={setValue} />
          <NumberField id="cout" label="Coût de revient estimé (€)" min="0" max="100000000" step="0.01" value={values.cout} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="pCommande" label="Jalon à la commande (%)" min="0" max="100" step="0.01" value={values.pCommande} onChange={setValue} />
          <NumberField
            id="pFat"
            label="Jalon après les essais en usine, ou à la livraison (%)"
            min="0"
            max="100"
            step="0.01"
            value={values.pFat}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="pSat"
            label="Jalon après les essais sur site, ou à la mise en service (%)"
            hint="Dans l'exemple avec essais écrits : 20."
            min="0"
            max="100"
            step="0.01"
            value={values.pSat}
            onChange={setValue}
          />
          <NumberField
            id="pSolde"
            label="Solde après levée des réserves (%)"
            hint="Dans l'exemple avec essais écrits : 10."
            min="0"
            max="100"
            step="0.01"
            value={values.pSolde}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">La commande et les essais en usine</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="commande" label="La commande est-elle passée ?" value={values.commande} options={LABEL_SETS.commande} onChange={setValue} />
          <SelectField
            id="fat"
            label="Résultat des essais de réception en usine"
            value={values.fat}
            options={LABEL_SETS.fat}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="convocation"
            label="Si le client n'est pas venu : convocation écrite envoyée ?"
            value={values.convocation}
            options={LABEL_SETS.convocation}
            onChange={setValue}
          />
          <SelectField
            id="observations"
            label="Observations du client après le compte rendu"
            value={values.observations}
            options={LABEL_SETS.observations}
            onChange={setValue}
          />
        </div>
        <div className="mt-4">
          <DateField id="dateFat" label="Date des essais en usine" value={values.dateFat} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">La livraison et les essais sur site</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="livre" label="La machine est-elle livrée ?" value={values.livre} options={LABEL_SETS.livre} onChange={setValue} />
          <SelectField
            id="sat"
            label="Résultat des essais sur site, ou de la mise en service"
            hint="Dans un devis sans essais écrits, « réussis » veut dire mise en service signée."
            value={values.sat}
            options={LABEL_SETS.sat}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="cadencePromise"
            label="Performance promise (cadence, précision...)"
            min="0"
            max="1000000"
            step="0.01"
            value={values.cadencePromise}
            onChange={setValue}
          />
          <NumberField
            id="cadenceMesuree"
            label="Performance mesurée (0 si pas encore mesurée)"
            min="0"
            max="1000000"
            step="0.01"
            value={values.cadenceMesuree}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="tolerance" label="Tolérance admise (%)" min="0" max="100" step="0.01" value={values.tolerance} onChange={setValue} />
          <NumberField
            id="joursProduction"
            label="Si le client produit sans signer : depuis combien de jours"
            hint="La réception réputée est comptée à partir de 15 jours, sans réserve écrite."
            min="0"
            max="3650"
            step="1"
            value={values.joursProduction}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="reserveEcrite"
            label="Le client a-t-il écrit une réserve ?"
            value={values.reserveEcrite}
            options={LABEL_SETS.reserveEcrite}
            onChange={setValue}
          />
          <SelectField id="reserves" label="État des réserves" value={values.reserves} options={LABEL_SETS.reserves} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="site"
            label="Les conditions du site étaient-elles réunies ?"
            value={values.site}
            options={LABEL_SETS.site}
            onChange={setValue}
          />
          <NumberField
            id="joursLimite"
            label="Délai après lequel le jalon devient dû si le site n'est pas prêt (jours, 0 si non prévu)"
            min="0"
            max="3650"
            step="1"
            value={values.joursLimite}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="dateLivraison" label="Date de livraison" value={values.dateLivraison} onChange={setValue} />
          <DateField id="dateSat" label="Date des essais sur site ou du refus" value={values.dateSat} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">La garantie</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="garantie"
            label="Départ de la garantie contractuelle"
            value={values.garantie}
            options={LABEL_SETS.garantie}
            onChange={setValue}
          />
          <NumberField
            id="garantieMois"
            label="Durée de la garantie (mois)"
            min="0"
            max="240"
            step="1"
            value={values.garantieMois}
            onChange={setValue}
          />
        </div>
        <div className="mt-4">
          <NumberField
            id="garantieLimiteMois"
            label="Date limite après la livraison (mois, 0 si aucune)"
            min="0"
            max="240"
            step="1"
            value={values.garantieLimiteMois}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Paiements dus" value={fmtEur(view.du) + " HT"} />
          <Metric label="Paiements bloqués" value={fmtEur(view.bloque) + " HT"} />
          <Metric label="Paiements contestés" value={fmtEur(view.litige) + " HT"} />
          <Metric label="Pas encore dus" value={fmtEur(view.attente) + " HT"} />
          <Metric label="Seuil de performance avec tolérance" value={fmtNum(view.seuil)} />
          <Metric label="Dû moins coût de revient" value={fmtEur(view.tresorerie)} />
          <Metric label="Total des pourcentages" value={fmtPct(view.pctSum)} />
          <Metric label="Niveau" value={view.niveau} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdictClass)}>{view.verdict}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Jalon par jalon</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="text-left text-mk-muted">
                <th className="py-2 pr-2 font-semibold">Jalon</th>
                <th className="py-2 pr-2 font-semibold">Part</th>
                <th className="py-2 pr-2 font-semibold">Montant</th>
                <th className="py-2 pr-2 font-semibold">État</th>
                <th className="py-2 pr-2 font-semibold">Pourquoi</th>
              </tr>
            </thead>
            <tbody>
              {view.jalons.map((row) => (
                <tr key={row.id} className={row.etat === "bloque" || row.etat === "litige" ? "bg-amber-50" : ""}>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.label}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtNum(row.pct) + " %"}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtEur(row.montant) + " HT"}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{ETAT_LABELS[row.etat as keyof typeof ETAT_LABELS]}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.texte}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{NOTE_JALONS}</p>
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
