"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  CAT_LABELS,
  CONTRAT,
  DEMANDE,
  DEFAULTS,
  ETAT,
  N,
  compute,
  eur,
  pct,
  type LignePoste,
  type ResultatPrestations,
} from "@/lib/marketing/verificateur-prestations-incluses-exclues-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function VerificateurPrestationsInclusesExcluesDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as ResultatPrestations, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const expose = view.exposeC === undefined ? "" : eur(view.exposeC) + " HT";
  const fort = view.fortC === undefined ? "" : eur(view.fortC) + " HT";
  const part = view.partBp === undefined ? "" : view.partBp === null ? "sans objet (devis à 0)" : pct(view.partBp);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Le devis</h2>
        <div className="mt-4 grid gap-4">
          <NumberField id="montant" label="Montant du devis (€ HT)" min="0" max="100000000" step="any" value={values.montant} onChange={setValue} />
          <SelectField id="contrat" label="Type de contrat" value={values.contrat} options={CONTRAT} onChange={setValue} />
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{"Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}</p>
        <h2 className="mt-6 text-base font-semibold">Les postes</h2>
        <div className="mt-4 space-y-4">
          {Array.from({ length: N }, (_, index) => {
            const i = index + 1;
            return (
              <div key={i} className="rounded-xl bg-[#fffdf9] p-3 ring-1 ring-mk-border">
                <label htmlFor={"nom" + i} className="text-sm font-medium">
                  Poste {i}
                </label>
                <textarea
                  id={"nom" + i}
                  rows={2}
                  aria-label={"Nom du poste " + i}
                  className={fieldClass + " resize-y"}
                  value={values["nom" + i] ?? ""}
                  onChange={(event) => setValue("nom" + i, event.target.value)}
                />
                <div className="mt-3 grid gap-3">
                  <div>
                    <label htmlFor={"dem" + i} className="text-sm font-medium">
                      Le client
                    </label>
                    <select
                      id={"dem" + i}
                      aria-label={"Demande du client, poste " + i}
                      className={fieldClass}
                      value={values["dem" + i]}
                      onChange={(event) => setValue("dem" + i, event.target.value)}
                    >
                      {Object.entries(DEMANDE).map(([optionValue, optionLabel]) => (
                        <option key={optionValue} value={optionValue}>
                          {optionLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={"etat" + i} className="text-sm font-medium">
                      Le devis
                    </label>
                    <select
                      id={"etat" + i}
                      aria-label={"Ce que dit le devis, poste " + i}
                      className={fieldClass}
                      value={values["etat" + i]}
                      onChange={(event) => setValue("etat" + i, event.target.value)}
                    >
                      {Object.entries(ETAT).map(([optionValue, optionLabel]) => (
                        <option key={optionValue} value={optionValue}>
                          {optionLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={"cout" + i} className="text-sm font-medium">
                      Coût estimé (€ HT)
                    </label>
                    <input
                      id={"cout" + i}
                      type="number"
                      min="0"
                      max="100000000"
                      step="any"
                      aria-label={"Coût estimé, poste " + i}
                      className={fieldClass}
                      value={values["cout" + i] ?? ""}
                      onChange={(event) => setValue("cout" + i, event.target.value)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {"Effacez le nom et mettez le coût à 0 sur les lignes dont vous n'avez pas besoin. Le coût estimé est ce que le poste vous coûterait si vous deviez le faire sans l'avoir chiffré."}
        </p>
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
              <Metric label="Montant exposé (risque fort et moyen)" value={expose} tone="bad" />
              <Metric label="Dont postes demandés par le client et pas écrits clairement" value={fort} />
              <Metric label="Part du devis" value={part} />
            </dl>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Calcul local · aucune donnée envoyée. Le classement aide à relire un devis, ce n'est pas un conseil juridique."}
            </p>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Le contrôle poste par poste</h2>
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="text-left text-mk-muted">
                    <th className="py-2 pr-2 font-semibold">Poste</th>
                    <th className="py-2 pr-2 font-semibold">Le client</th>
                    <th className="py-2 pr-2 font-semibold">Le devis</th>
                    <th className="py-2 pr-2 font-semibold">Classement</th>
                    <th className="py-2 pr-2 font-semibold">Coût</th>
                    <th className="py-2 pr-2 font-semibold">Pourquoi</th>
                  </tr>
                </thead>
                <tbody>
                  {(view.lignes ?? []).map((row: LignePoste) => (
                    <tr key={row.i} className={row.cat === "fort" ? "bg-amber-50" : ""}>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.nom}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{DEMANDE[row.dem]}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{ETAT[row.etat]}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{CAT_LABELS[row.cat]}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top whitespace-nowrap">{row.cat === "inclus" || row.cat === "exclu" ? "" : eur(row.coutC)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 space-y-3 md:hidden">
              {(view.lignes ?? []).map((row: LignePoste) => (
                <div key={row.i} className={"rounded-xl p-3 ring-1 ring-mk-border " + (row.cat === "fort" ? "bg-amber-50" : "bg-[#fffdf9]")}>
                  <p className="font-medium">{row.nom}</p>
                  <p className="mt-1 text-sm text-mk-muted">
                    {DEMANDE[row.dem]} · {ETAT[row.etat]} · {CAT_LABELS[row.cat]}
                    {row.cat === "inclus" || row.cat === "exclu" ? "" : " · " + eur(row.coutC)}
                  </p>
                  <p className="mt-2 text-sm leading-6">{row.note}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Récapitulatif</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.resume}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.resume ?? ""} label="Copier le récapitulatif" />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">La clause de limites de fourniture à adapter</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.clause ?? ""} label="Copier la clause" />
            </div>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Modèle à adapter avec votre conseil. Les postes flous ne sont pas rangés d'office parmi les exclusions : c'est à vous de décider, avec le client, où chacun va."}
            </p>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Le message pour clarifier avec le client</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.message}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.message ?? ""} label="Copier le message" />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">{"Comment le doute s'interprète"}</h2>
            <p className="mt-4 text-sm leading-6">{view.interpretation}</p>
            <h2 className="mt-6 text-base font-semibold">Mode de calcul</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
              <li>Un poste écrit comme inclus ou comme exclu est clair.</li>
              <li>{"Un poste pas écrit, ou écrit avec une formule vague, est en risque fort si le client l'avait demandé, en risque moyen si l'on ne sait pas, en risque faible s'il ne l'avait pas demandé."}</li>
              <li>Le montant exposé additionne les coûts estimés des postes en risque fort et moyen. La part du devis est ce montant divisé par le montant du devis.</li>
            </ul>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Textes lus le 17 décembre 2026 : code civil, articles 1103, 1104, 1112-1, 1163, 1166, 1188 à 1192, 1193, 1194 et 1231-1 ; code de commerce, article L441-1."}
            </p>
          </section>
        </>
      )}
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
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <dt className="text-sm text-mk-muted">{label}</dt>
      <dd className={"text-lg font-semibold tabular-nums " + (tone === "bad" ? "text-rose-700" : "text-mk-accent")}>{value}</dd>
    </div>
  );
}

function alertClass(etat: string) {
  if (etat === "ok") return "bg-emerald-50 font-semibold text-emerald-800";
  if (etat === "bad") return "bg-rose-50 font-semibold text-rose-800";
  if (etat === "warn") return "bg-amber-50 font-semibold text-amber-900";
  return "bg-[#fce8dc] font-medium text-mk-ink";
}
