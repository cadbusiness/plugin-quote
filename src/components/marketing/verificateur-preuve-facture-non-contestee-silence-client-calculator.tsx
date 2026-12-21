"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  NIVEAU_LABELS,
  STATUT_LABELS,
  computeProof,
  fmtC,
  fmtDate,
  fmtNb,
} from "@/lib/marketing/verificateur-preuve-facture-non-contestee-silence-client";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code civil, articles 1119, 1120, 1353, 1359 à 1363, 1366 et 1367 ; code de commerce, articles L110-3, L441-9 et L441-10 ; Cass. 1re civ., 16 avril 1996, n° 94-16.528 ; Cass. com., 8 octobre 1996, n° 95-10.477 ; Cass. com., 7 avril 1987, n° 84-17.663 ; Cass. com., 16 mars 2022, n° 20-22.269. Textes lus le 16 décembre 2026. Mode de calcul : les niveaux suivent une grille simple fondée sur les pièces saisies (un paiement partiel ne vaut pas accord sur le supplément, le silence n'ajoute aucun point), les pénalités valent montant × taux annuel × jours de retard ÷ 365, arrondies au centime, et le délai de la clause se compte en jours calendaires à partir de la date d'envoi. La grille est un outil de tri, pas la prévision d'une décision : le juge apprécie les pièces.";

type Controle = { label: string; statut: string; texte: string };
type Ligne = { label: string; c: number; niveau: string; texte: string };
type Vue = {
  ok: boolean;
  totalC?: number;
  nivA?: string;
  nivB?: string;
  sum?: { solide: number; moyen: number; fragile: number };
  contesteC?: number;
  incontesteC?: number;
  joursFacture?: number;
  echeance?: number;
  joursRetard?: number;
  penIncontesteC?: number;
  penTotalC?: number;
  limite?: number | null;
  verdict: { niveau: string; texte: string };
  controles?: Controle[];
  lignes?: Ligne[];
  reponse?: string;
  clause?: string;
  recap?: string;
};

export function VerificateurPreuveFactureNonContesteeSilenceClientCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeProof(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const total = view.totalC === undefined ? "" : fmtC(view.totalC) + " TTC";
  const solide = view.sum === undefined ? "" : fmtC(view.sum.solide);
  const moyen = view.sum === undefined ? "" : fmtC(view.sum.moyen);
  const fragile = view.sum === undefined ? "" : fmtC(view.sum.fragile);
  const conteste =
    view.contesteC === undefined || view.incontesteC === undefined
      ? ""
      : fmtC(view.contesteC) + " contestés, " + fmtC(view.incontesteC) + " non contestés";
  const jours =
    view.joursFacture === undefined || view.echeance === undefined || view.joursRetard === undefined
      ? ""
      : fmtNb(view.joursFacture) +
        " jours depuis la facture, échéance le " +
        fmtDate(view.echeance) +
        ", " +
        fmtNb(view.joursRetard) +
        " jours de retard";
  const limite = view.limite === undefined ? "" : view.limite === null ? "Aucune clause acceptée avec un délai" : fmtDate(view.limite);
  const pen =
    view.penIncontesteC === undefined || view.penTotalC === undefined
      ? ""
      : fmtC(view.penIncontesteC) + " sur la partie non contestée, " + fmtC(view.penTotalC) + " sur le total";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La facture</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="dateFacture" label="Date d'envoi de la facture" value={values.dateFacture} onChange={setValue} />
          <DateField
            id="dateRef"
            label="Date de la contestation, ou date du jour s'il n'y en a pas"
            value={values.dateRef}
            onChange={setValue}
          />
          <NumberField id="montantDevis" label="Partie couverte par un devis, TTC (€)" min="0" max="10000000" step="any" value={values.montantDevis} onChange={setValue} />
          <NumberField id="montantSupp" label="Partie hors devis (supplément), TTC (€)" min="0" max="10000000" step="any" value={values.montantSupp} onChange={setValue} />
          <NumberField id="delaiPaiement" label="Délai de paiement convenu (jours après la facture)" min="0" max="120" step="any" value={values.delaiPaiement} onChange={setValue} />
          <NumberField id="tauxPen" label="Taux annuel des pénalités de retard (%)" min="0" max="30" step="any" value={values.tauxPen} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les pièces</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="client" label="Le client" value={values.client} options={LABEL_SETS.client} onChange={setValue} />
          <SelectField id="devis" label="Accord sur la partie sous devis" value={values.devis} options={LABEL_SETS.devis} onChange={setValue} />
          <SelectField id="supplement" label="Accord sur la partie hors devis" value={values.supplement} options={LABEL_SETS.supplement} onChange={setValue} />
          <SelectField id="livraison" label="Preuve de livraison ou d'exécution" value={values.livraison} options={LABEL_SETS.livraison} onChange={setValue} />
          <SelectField id="envoi" label="Envoi de la facture" value={values.envoi} options={LABEL_SETS.envoi} onChange={setValue} />
          <SelectField id="cgv" label="Clause de contestation des factures" value={values.cgv} options={LABEL_SETS.cgv} onChange={setValue} />
          <NumberField
            id="delaiClause"
            label="Délai de contestation de la clause (jours, 0 s'il n'y en a pas)"
            min="0"
            max="365"
            step="any"
            value={values.delaiClause}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Le client</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id="admission" label="Ce que le client a fait" value={values.admission} options={LABEL_SETS.admission} onChange={setValue} />
          <SelectField id="relances" label="Relances envoyées" value={values.relances} options={LABEL_SETS.relances} onChange={setValue} />
          <NumberField id="nbCommandes" label="Commandes antérieures payées sans contestation" min="0" max="1000" step="any" value={values.nbCommandes} onChange={setValue} />
          <SelectField id="contestation" label="Contestation" value={values.contestation} options={LABEL_SETS.contestation} onChange={setValue} />
        </div>
      </form>
      {!view.ok ? (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
          <h2 className="text-base font-semibold">Le résultat</h2>
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
        </section>
      ) : (
        <>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Le résultat</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Metric label="Total de la facture" value={total} />
              <Metric label="Bien prouvé" value={solide} />
              <Metric label="À l'appréciation du juge" value={moyen} />
              <Metric label="À prouver autrement" value={fragile} />
              <Metric label="Contesté" value={conteste} />
              <Metric label="Délais" value={jours} />
              <Metric label="Limite de contestation de la clause" value={limite} />
              <Metric label="Pénalités au jour retenu" value={pen} />
            </dl>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Les deux parties de la facture</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="text-left text-mk-muted">
                    <th className="py-2 pr-2 font-semibold">Partie</th>
                    <th className="py-2 pr-2 font-semibold">Montant TTC</th>
                    <th className="py-2 pr-2 font-semibold">Niveau</th>
                    <th className="py-2 pr-2 font-semibold">Pourquoi</th>
                  </tr>
                </thead>
                <tbody>
                  {(view.lignes ?? []).map((row) => (
                    <tr key={row.label}>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.label}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtC(row.c)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">
                        {NIVEAU_LABELS[row.niveau as keyof typeof NIVEAU_LABELS]}
                      </td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.texte}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
                  {(view.controles ?? []).map((row) => (
                    <tr key={row.label} className={rowClass(row.statut)}>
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
            <h2 className="text-base font-semibold">La réponse à une contestation</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.reponse}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.reponse ?? ""} />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">La clause à reprendre dans vos conditions</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.clause ?? ""} />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Récapitulatif pour la note interne</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.recap}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.recap ?? ""} />
            </div>
          </section>
        </>
      )}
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
