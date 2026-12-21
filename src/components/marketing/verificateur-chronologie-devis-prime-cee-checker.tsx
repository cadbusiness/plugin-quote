"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS,
  LABEL_SETS,
  STATUT_LABELS,
  computeCee,
  fmtDate,
  fmtEur,
  fmtInt,
  fmtPct,
  fmtQte,
} from "@/lib/marketing/verificateur-chronologie-devis-prime-cee";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

const INITIAL: Record<string, string> = { ...DEFAULTS };

const NOTE_LIGNES =
  "Fiche IND-UT-102, version A19-2 : 12 400 kWh cumac par kW pour le pompage, 12 200 pour la ventilation, 11 900 pour un compresseur d'air, 7 100 pour un compresseur frigorifique, 5 500 pour les autres applications ; puissance nominale de la plaque ; moteur de 3 MW au plus ; durée de vie conventionnelle 15 ans.";

const NOTE =
  "Code de l'énergie, article R221-22 ; arrêté du 4 septembre 2014, article 4-1 et annexe 5 (points 3.1 à 3.4, 4.2, 6), version consolidée au 1er juillet 2026 ; Conseil d'État, 30 septembre 2019, n° 421090. Textes lus le 10 décembre 2026. La fiche d'opération peut prévoir des règles particulières : vérifiez la version applicable avec l'obligé ou son mandataire.";

type Ligne = {
  i: number;
  app: string;
  label: string;
  nb: number;
  kw: number;
  kwTotal: number;
  coef: number;
  cumac: number;
  horsFiche: boolean;
};
type Vue = {
  x: { dateEngagement: string | null };
  lignes: Ligne[];
  cumac: number;
  prime: number;
  reste: number;
  part: number | null;
  depotMax: string | null;
  preuveLimite: string | null;
  controles: { id: string; label: string; statut: string; texte: string }[];
  niveau: string;
  verdict: string;
  verdictClass: string;
  actions: string[];
  mention: string;
  message: string;
  recap: string;
};

export function VerificateurChronologieDevisPrimeCeeChecker() {
  const [values, setValues] = useState<Record<string, string>>(INITIAL);
  const view = useMemo(() => computeCee(values) as unknown as Vue, [values]);

  function setValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <form className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <h2 className="text-base font-semibold">Le client et la preuve de la contribution</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="typeBeneficiaire"
            label="Type de client (bénéficiaire)"
            hint="La tolérance de quatorze jours ne vaut que pour les particuliers et les copropriétés."
            value={values.typeBeneficiaire}
            options={LABEL_SETS.typeBeneficiaire}
            onChange={setValue}
          />
          <SelectField
            id="preuve"
            label="Preuve du rôle actif et incitatif"
            value={values.preuve}
            options={LABEL_SETS.preuve}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="formeMention"
            label="Forme de la mention sur le devis"
            hint="Utilisé seulement si la preuve est la mention dans le devis."
            value={values.formeMention}
            options={LABEL_SETS.formeMention}
            onChange={setValue}
          />
          <SelectField
            id="signataire"
            label="Signature du client"
            value={values.signataire}
            options={LABEL_SETS.signataire}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les dates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField
            id="datePartenariat"
            label="Signature du contrat de partenariat avec le demandeur"
            hint="Laissez vide si vous n'avez pas de contrat de partenariat."
            value={values.datePartenariat}
            onChange={setValue}
          />
          <DateField
            id="dateFinPartenariat"
            label="Fin du contrat de partenariat"
            value={values.dateFinPartenariat}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField
            id="datePreuve"
            label="Date de la preuve de la contribution"
            hint="Mention : date de signature du devis qui la porte. Engagement ou contrat : date d'envoi horodatée ou de signature."
            value={values.datePreuve}
            onChange={setValue}
          />
          <DateField
            id="dateEngagement"
            label="Premier document signé par le client (devis, bon de commande, ordre de service)"
            hint="C'est la date d'engagement de l'opération."
            value={values.dateEngagement}
            onChange={setValue}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DateField id="dateDebutTravaux" label="Début des travaux" value={values.dateDebutTravaux} onChange={setValue} />
          <DateField id="dateAchevement" label="Date de la facture (achèvement)" value={values.dateAchevement} onChange={setValue} />
        </div>
        <div className="mt-4">
          <DateField
            id="dateDepot"
            label="Dépôt prévu de la demande par le demandeur"
            hint="La demande est déposée moins de douze mois après la date d'achèvement."
            value={values.dateDepot}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">{"L'équipement"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="age"
            label="Âge de l'équipement ou du local à la date d'engagement"
            value={values.age}
            options={LABEL_SETS.age}
            onChange={setValue}
          />
          <SelectField
            id="ie2"
            label="Moteur IE2 acheté pendant la période d'exclusion de la fiche ?"
            value={values.ie2}
            options={LABEL_SETS.ie2}
            onChange={setValue}
          />
        </div>
        <div className="mt-4">
          <SelectField
            id="qualification"
            label="Qualification ou certification exigée par la fiche"
            value={values.qualification}
            options={LABEL_SETS.qualification}
            onChange={setValue}
          />
        </div>
        <h2 className="mt-6 text-base font-semibold">Les moteurs (fiche IND-UT-102)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <SelectField id="app1" label="Ligne 1, application" value={values.app1} options={LABEL_SETS.app1} onChange={setValue} />
          <NumberField id="nb1" label="Nombre de moteurs" min="0" max="100" step="1" value={values.nb1} onChange={setValue} />
          <NumberField id="kw1" label="Puissance unitaire (kW)" min="0" max="5000" step="0.1" value={values.kw1} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <SelectField id="app2" label="Ligne 2, application" value={values.app2} options={LABEL_SETS.app2} onChange={setValue} />
          <NumberField id="nb2" label="Nombre de moteurs" min="0" max="100" step="1" value={values.nb2} onChange={setValue} />
          <NumberField id="kw2" label="Puissance unitaire (kW)" min="0" max="5000" step="0.1" value={values.kw2} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <SelectField id="app3" label="Ligne 3, application" value={values.app3} options={LABEL_SETS.app3} onChange={setValue} />
          <NumberField id="nb3" label="Nombre de moteurs" min="0" max="100" step="1" value={values.nb3} onChange={setValue} />
          <NumberField id="kw3" label="Puissance unitaire (kW)" min="0" max="5000" step="0.1" value={values.kw3} onChange={setValue} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="prixMWh"
            label="Prime proposée (€ par MWh cumac)"
            hint="Prix fixé par l'obligé ou son mandataire. Il varie : c'est une hypothèse."
            min="0"
            max="100"
            step="0.01"
            value={values.prixMWh}
            onChange={setValue}
          />
          <NumberField
            id="montantHT"
            label="Montant du devis (€ HT)"
            min="0"
            max="100000000"
            step="0.01"
            value={values.montantHT}
            onChange={setValue}
          />
        </div>
      </form>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le résultat</h2>
        <dl className="mt-4 space-y-3">
          <Metric label="Montant de certificats" value={fmtInt(view.cumac) + " kWh cumac"} />
          <Metric label="Prime estimée" value={fmtEur(view.prime)} />
          <Metric label="Reste à charge du client (HT)" value={fmtEur(view.reste)} />
          <Metric label="Part de la prime dans le devis HT" value={view.part === null ? "non calculée" : fmtPct(view.part)} />
          <Metric
            label="Date d'engagement retenue"
            value={view.x.dateEngagement ? fmtDate(view.x.dateEngagement) : "non saisie"}
          />
          <Metric
            label="Limite pour la preuve de la contribution"
            value={view.preuveLimite ? fmtDate(view.preuveLimite) : "non calculée"}
          />
          <Metric
            label="Dernier jour pour déposer la demande (lecture prudente)"
            value={view.depotMax ? fmtDate(view.depotMax) : "non calculé"}
          />
          <Metric label="Niveau" value={view.niveau} />
        </dl>
        <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + alertClass(view.verdictClass)}>{view.verdict}</p>
      </section>
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6" aria-live="polite">
        <h2 className="text-base font-semibold">Le calcul par ligne</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="text-left text-mk-muted">
                <th className="py-2 pr-2 font-semibold">Application</th>
                <th className="py-2 pr-2 font-semibold">Moteurs</th>
                <th className="py-2 pr-2 font-semibold">kW total</th>
                <th className="py-2 pr-2 font-semibold">kWh cumac par kW</th>
                <th className="py-2 pr-2 font-semibold">kWh cumac</th>
              </tr>
            </thead>
            <tbody>
              {view.lignes.map((row) => (
                <tr key={row.i}>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.label}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{row.nb}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtQte(row.kwTotal)}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtInt(row.coef)}</td>
                  <td className="border-t border-mk-border py-2 pr-2 align-top">{fmtInt(row.cumac)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-mk-faint">{NOTE_LIGNES}</p>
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
        <h2 className="text-base font-semibold">Le texte de la mention à reprendre dans le devis</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#fffdf9] p-3 text-sm leading-6 ring-1 ring-mk-border">{view.mention}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={view.mention} />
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
        <h2 className="text-base font-semibold">{"Le courriel à l'acheteur avec le devis"}</h2>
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
