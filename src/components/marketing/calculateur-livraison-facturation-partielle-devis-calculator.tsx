"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  CLAUSE,
  DEFAULTS,
  FONCTIONNEL,
  IMPUTATION,
  N,
  ORIGINE,
  compute,
  eur,
  type ResultatLivraison,
} from "@/lib/marketing/calculateur-livraison-facturation-partielle-devis";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";
const INITIAL: Record<string, string> = { ...DEFAULTS };

export function CalculateurLivraisonFacturationPartielleDevisCalculator() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => compute(values) as ResultatLivraison, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  const bloque = view.bloqueC === undefined ? "" : eur(view.bloqueC) + " HT";
  const decal = view.decalMoyen === undefined ? "" : view.decalMoyen.toFixed(2).replace(".", ",") + " jours";
  const port = view.surcoutPortC === undefined ? "" : eur(view.surcoutPortC) + " HT";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Paramètres du devis</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField id="acomptePct" label="Acompte à la commande (% HT)" min="0" max="100" step="any" value={values.acomptePct} onChange={setValue} />
          <SelectField id="imputation" label="Imputation de l'acompte" value={values.imputation} options={IMPUTATION} onChange={setValue} />
          <NumberField
            id="delaiJours"
            label="Délai de paiement (jours date de facture, max 60)"
            min="0"
            max="60"
            step="1"
            value={values.delaiJours}
            onChange={setValue}
          />
          <SelectField id="clause" label="Ce que dit le devis" value={values.clause} options={CLAUSE} onChange={setValue} />
          <SelectField id="origine" label="Origine du découpage" value={values.origine} options={ORIGINE} onChange={setValue} />
          <NumberField
            id="portUnique"
            label="Transport pour 1 livraison groupée (€ HT)"
            min="0"
            max="1000000"
            step="any"
            value={values.portUnique}
            onChange={setValue}
          />
          <NumberField
            id="portParLot"
            label="Transport par livraison partielle (€ HT)"
            min="0"
            max="1000000"
            step="any"
            value={values.portParLot}
            onChange={setValue}
          />
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {"Valeurs par défaut : hypothèses d'exemple (devis de 36 000 € HT en 3 lots), pas un dossier réel."}
        </p>
        <h2 className="mt-6 text-base font-semibold">Les lots de livraison</h2>
        <div className="mt-4 space-y-4">
          {Array.from({ length: N }, (_, index) => {
            const i = index + 1;
            return (
              <div key={i} className="rounded-xl bg-[#fffdf9] p-3 ring-1 ring-mk-border">
                <label htmlFor={"nom" + i} className="text-sm font-medium">
                  Lot {i}
                </label>
                <input
                  id={"nom" + i}
                  type="text"
                  aria-label={"Nom du lot " + i}
                  className={fieldClass}
                  value={values["nom" + i] ?? ""}
                  onChange={(event) => setValue("nom" + i, event.target.value)}
                />
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor={"ht" + i} className="text-sm font-medium">
                      Montant (€ HT)
                    </label>
                    <input
                      id={"ht" + i}
                      type="number"
                      min="0"
                      max="100000000"
                      step="any"
                      aria-label={"Montant HT du lot " + i}
                      className={fieldClass}
                      value={values["ht" + i] ?? ""}
                      onChange={(event) => setValue("ht" + i, event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor={"date" + i} className="text-sm font-medium">
                      Date de livraison
                    </label>
                    <input
                      id={"date" + i}
                      type="date"
                      aria-label={"Date de livraison du lot " + i}
                      className={fieldClass}
                      value={values["date" + i] ?? ""}
                      onChange={(event) => setValue("date" + i, event.target.value)}
                    />
                  </div>
                  <SelectField
                    id={"fonc" + i}
                    label="Lot utilisable seul ?"
                    value={values["fonc" + i] ?? "oui"}
                    options={FONCTIONNEL}
                    onChange={setValue}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">
          {"Laissez le nom vide, le montant à 0 et la date vide sur les lignes inutilisées."}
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
              <Metric label="Trésorerie exposée si facturation bloquée" value={bloque} tone="bad" />
              <Metric label="Décalage moyen pondéré" value={decal} />
              <Metric label="Surcoût de transport estimé" value={port} />
            </dl>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdict.niveau)}>{view.verdict.texte}</p>
            <p className="mt-3 text-sm leading-6 text-mk-muted">{view.portQui}</p>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Calcul local · aucune donnée envoyée. Outil indicatif d'aide au chiffrage, ce n'est pas un conseil juridique ni comptable."}
            </p>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Échéancier lot par lot</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="text-left text-mk-muted">
                    <th className="py-2 pr-2 font-semibold">Lot</th>
                    <th className="py-2 pr-2 font-semibold">Livraison</th>
                    <th className="py-2 pr-2 font-semibold">Brut HT</th>
                    <th className="py-2 pr-2 font-semibold">Acompte imputé</th>
                    <th className="py-2 pr-2 font-semibold">Net HT à facturer</th>
                    <th className="py-2 pr-2 font-semibold">Échéance partielle</th>
                    <th className="py-2 pr-2 font-semibold">Décalage si bloqué</th>
                  </tr>
                </thead>
                <tbody>
                  {(view.lignes ?? []).map((row) => (
                    <tr key={row.iso + row.nom}>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.nom}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.dateTxt}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top whitespace-nowrap">{eur(row.htC)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top whitespace-nowrap">{eur(row.impC)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top whitespace-nowrap font-semibold">{eur(row.netC)}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.echTxt}</td>
                      <td className="border-t border-mk-border py-2 pr-2 align-top">{row.decalJ > 0 ? "+" + row.decalJ + " j" : "0 j"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
            <h2 className="text-base font-semibold">Clause de livraison et facturation partielles à adapter</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.clause}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.clause ?? ""} label="Copier la clause" />
            </div>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Modèle à adapter avec votre conseil et à aligner avec vos conditions générales de vente."}
            </p>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Message au client pour proposer la livraison partielle</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.message}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={view.message ?? ""} label="Copier le message" />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
            <h2 className="text-base font-semibold">Mode de calcul et textes lus</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
              <li>
                {"L'acompte global est calculé sur le total HT des lots actifs, puis imputé selon le mode choisi (au prorata, sur la première facture ou sur la dernière)."}
              </li>
              <li>
                {"Chaque facture partielle a pour échéance sa date de livraison plus le délai de paiement convenu (dans le plafond de 60 jours date de facture de l'article L. 441-10 du code de commerce)."}
              </li>
              <li>
                {"Si la facturation est bloquée jusqu'au dernier lot, chaque lot antérieur subit un décalage égal au nombre de jours entre sa livraison et la dernière livraison."}
              </li>
            </ul>
            <p className="mt-3 text-[13px] leading-5 text-mk-faint">
              {"Textes lus le 17 décembre 2026 : code civil, articles 1103, 1104, 1112-1, 1163, 1188 à 1190, 1193, 1217, 1219, 1342, 1342-4, 1342-10, 1604, 1610, 1650 et 1651 ; code de commerce, articles L. 441-1, L. 441-9, L. 441-10 et L. 441-16 ; CGI, article 289, I, 3."}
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
