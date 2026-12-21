"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  METHODES,
  METHODE_COURT,
  STATUT_LABELS,
  computeNotation,
  fmtEur,
  fmtEur0,
  fmtPct,
  fmtPts,
  fmtQte,
  rangTexte,
} from "@/lib/marketing/simulateur-notation-offre-marche-public";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE =
  "Code de la commande publique, articles L2152-5 à L2152-7, R2151-8, R2152-3, R2152-7 (version en vigueur depuis le 21 août 2026), R2152-11, R2152-12, R2181-2 et R2181-3 ; fiche de la DAJ sur les méthodes de notation du critère prix (mise à jour au 2 janvier 2024) ; Conseil d'État, 3 novembre 2014, n° 373362 (Belleville-sur-Loire) et 29 mai 2013, n° 366606 (Artéis). Textes lus le 9 décembre 2026. Les montants HT et TTC donnent les mêmes notes quand toutes les offres ont le même taux de TVA.";

type Offre = {
  id: string;
  nom: string;
  prix: number;
  tech: number;
  env: number;
  notePrix: number;
  total: number;
  rang: number;
};
type Vue = {
  x: { poidsPrix: number; poidsTech: number; poidsEnv: number };
  valide: boolean;
  rows: Offre[];
  nous: Offre | null;
  meilleurConc: Offre | null;
  ecart: number | null;
  rangs: Record<string, number | null>;
  seuil: { etat: string; prix: number | null };
  point: number | null;
  alertes: { nom: string; ecart: number }[];
  coutReponse: number;
  coutGagne: number | null;
  partCout: number | null;
  somme: number;
  controles: { id: string; label: string; statut: string; texte: string }[];
  verdict: string;
  verdictClass: string;
  actions: string[];
  plan: string;
  message: string;
  recap: string;
};

export function SimulateurNotationOffreMarchePublicSimulator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeNotation(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const notePrix = view.nous ? fmtPts(view.nous.notePrix) + " sur " + fmtQte(view.x.poidsPrix) : "Prix à indiquer";
  const total = view.nous ? fmtPts(view.nous.total) + " sur " + fmtQte(view.somme) : "Prix à indiquer";
  const rang = view.nous && view.meilleurConc ? rangTexte(view.nous.rang) + " sur " + view.rows.length : "Non calculé";
  const ecart =
    view.ecart === null
      ? "Non calculé"
      : (view.ecart >= 0 ? "+" : "") +
        fmtPts(view.ecart) +
        " point" +
        (Math.abs(view.ecart) >= 2 ? "s" : "") +
        " (" +
        (view.meilleurConc?.nom ?? "") +
        ")";
  const seuil =
    view.seuil.etat === "seuil"
      ? fmtEur0(view.seuil.prix ?? 0)
      : view.seuil.etat === "toujours"
        ? "Premier quel que soit le prix"
        : view.seuil.etat === "jamais"
          ? "Le prix seul ne suffit pas"
          : "Non calculé";
  const point = view.point === null ? "Non calculable" : fmtEur0(view.point);
  const methodes =
    view.valide && view.meilleurConc
      ? METHODES.map((m: string) => (METHODE_COURT as Record<string, string>)[m] + " " + rangTexte(view.rangs[m] ?? 0)).join(" · ")
      : "Non calculé";
  const alerte = view.alertes.length
    ? view.alertes.map((a: { nom: string; ecart: number }) => a.nom + " (" + fmtPct(a.ecart) + ")").join(", ")
    : "Aucune";
  const coutGagne =
    view.coutGagne === null
      ? "Taux de réussite à indiquer"
      : fmtEur(view.coutGagne) + (view.partCout === null ? "" : " (" + fmtPct(view.partCout) + " du marché)");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">La consultation</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField
            id="dateConsultation"
            label="Date de lancement de la consultation"
            hint="Depuis le 21 août 2026, au moins un critère environnemental est exigé."
            value={values.dateConsultation}
            onChange={setValue}
          />
          <SelectField id="procedure" label="Procédure" value={values.procedure} options={LABEL_SETS.procedure} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">La pondération (en points)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField id="poidsPrix" label="Prix" min="0" max="100" step="1" value={values.poidsPrix} onChange={setValue} />
          <NumberField id="poidsTech" label="Valeur technique" min="0" max="100" step="1" value={values.poidsTech} onChange={setValue} />
          <NumberField id="poidsEnv" label="Environnement" min="0" max="100" step="1" value={values.poidsEnv} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="methode"
            label="Méthode de notation du prix"
            value={values.methode}
            options={LABEL_SETS.methode}
            onChange={setValue}
          />
          <SelectField
            id="methodePubliee"
            label="La méthode est-elle publiée ?"
            value={values.methodePubliee}
            options={LABEL_SETS.methodePubliee}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Votre offre</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField
            id="prixNous"
            label="Prix noté (€ HT)"
            min="0"
            max="100000000"
            step="0.01"
            value={values.prixNous}
            onChange={setValue}
          />
          <NumberField
            id="techNous"
            label="Note technique estimée"
            min="0"
            max="100"
            step="0.01"
            value={values.techNous}
            onChange={setValue}
          />
          <NumberField
            id="envNous"
            label="Note environnement estimée"
            min="0"
            max="100"
            step="0.01"
            value={values.envNous}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les offres concurrentes (hypothèses)</h2>
        <p className="mt-2 text-[13px] leading-5 text-mk-faint">Prix à 0 : offre absente. Notes sur le même barème que la pondération.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField id="prix1" label="Concurrent 1, prix (€ HT)" min="0" max="100000000" step="0.01" value={values.prix1} onChange={setValue} />
          <NumberField id="tech1" label="Concurrent 1, technique" min="0" max="100" step="0.01" value={values.tech1} onChange={setValue} />
          <NumberField id="env1" label="Concurrent 1, environnement" min="0" max="100" step="0.01" value={values.env1} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField id="prix2" label="Concurrent 2, prix (€ HT)" min="0" max="100000000" step="0.01" value={values.prix2} onChange={setValue} />
          <NumberField id="tech2" label="Concurrent 2, technique" min="0" max="100" step="0.01" value={values.tech2} onChange={setValue} />
          <NumberField id="env2" label="Concurrent 2, environnement" min="0" max="100" step="0.01" value={values.env2} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField id="prix3" label="Concurrent 3, prix (€ HT)" min="0" max="100000000" step="0.01" value={values.prix3} onChange={setValue} />
          <NumberField id="tech3" label="Concurrent 3, technique" min="0" max="100" step="0.01" value={values.tech3} onChange={setValue} />
          <NumberField id="env3" label="Concurrent 3, environnement" min="0" max="100" step="0.01" value={values.env3} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField id="prix4" label="Concurrent 4, prix (€ HT)" min="0" max="100000000" step="0.01" value={values.prix4} onChange={setValue} />
          <NumberField id="tech4" label="Concurrent 4, technique" min="0" max="100" step="0.01" value={values.tech4} onChange={setValue} />
          <NumberField id="env4" label="Concurrent 4, environnement" min="0" max="100" step="0.01" value={values.env4} onChange={setValue} />
        </div>
        <h2 className="mt-6 text-base font-semibold">Offre basse et coût de la réponse</h2>
        <div className="mt-4">
          <NumberField
            id="seuilAlerte"
            label="Seuil d'alerte personnel : écart sous la moyenne des autres offres (%)"
            hint="Ce n'est pas un seuil légal : un écart de prix ne suffit pas à rendre une offre anormalement basse. 0 désactive l'alerte."
            min="0"
            max="90"
            step="0.5"
            value={values.seuilAlerte}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="dureeAns" label="Durée du marché (années)" min="0" max="20" step="0.5" value={values.dureeAns} onChange={setValue} />
          <NumberField
            id="heuresReponse"
            label="Heures passées sur la réponse"
            min="0"
            max="1000"
            step="0.5"
            value={values.heuresReponse}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="tauxHoraire"
            label="Coût horaire interne (€)"
            min="0"
            max="1000"
            step="0.5"
            value={values.tauxHoraire}
            onChange={setValue}
          />
          <NumberField
            id="tauxReussite"
            label="Taux de réussite sur ce type de consultation (%)"
            min="0"
            max="100"
            step="1"
            value={values.tauxReussite}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Votre note de prix" value={notePrix} />
          <Metric label="Votre note totale" value={total} />
          <Metric label="Votre rang" value={rang} />
          <Metric label="Écart avec la meilleure offre concurrente" value={ecart} />
          <Metric label="Prix au-dessus duquel vous perdez la première place (HT)" value={seuil} />
          <Metric label="Valeur d'un point de note de prix (HT)" value={point} />
          <Metric label="Votre rang selon la méthode" value={methodes} />
          <Metric label="Offres sous votre seuil d'alerte" value={alerte} />
          <Metric label="Coût de la réponse" value={fmtEur(view.coutReponse)} />
          <Metric label="Coût des réponses par marché gagné" value={coutGagne} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdictClass)}>{view.verdict}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le classement simulé</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="text-left text-mk-muted">
                <th className="py-2 pr-2 font-semibold">Offre</th>
                <th className="py-2 pr-2 font-semibold">Prix HT</th>
                <th className="py-2 pr-2 font-semibold">Note prix</th>
                <th className="py-2 pr-2 font-semibold">Technique</th>
                <th className="py-2 pr-2 font-semibold">Environnement</th>
                <th className="py-2 pr-2 font-semibold">Total</th>
                <th className="py-2 pr-2 font-semibold">Rang</th>
              </tr>
            </thead>
            <tbody>
              {view.rows.map(
                (row: {
                  id: string;
                  nom: string;
                  prix: number;
                  notePrix: number;
                  tech: number;
                  env: number;
                  total: number;
                  rang: number;
                }) => (
                  <tr key={row.id} className={row.id === "nous" ? "bg-[#fce8dc] font-semibold" : ""}>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{row.nom}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtEur(row.prix)}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtPts(row.notePrix)}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtQte(row.tech)}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtQte(row.env)}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtPts(row.total)}</td>
                    <td className="border-t border-mk-border py-2 pr-2 align-top">{rangTexte(row.rang)}</td>
                  </tr>
                ),
              )}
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
              {view.controles.map((row: { id: string; label: string; statut: string; texte: string }) => (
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
        <h2 className="text-base font-semibold">Le plan du mémoire technique</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.plan}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.plan} />
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">{"Ce qu'il faut faire"}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-mk-ink">
          {view.actions.map((item: string) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">{"Le courriel pour demander les motifs d'un rejet"}</h2>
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
