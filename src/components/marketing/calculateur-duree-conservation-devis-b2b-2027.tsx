"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/marketing/copy-button";
import {
  DEFAULTS_DOC,
  DEFAULTS_DOSSIER,
  OUI_NON,
  PRESET_EX1,
  PRESET_EX2,
  PRESET_LIMITE,
  PRESET_LOT1,
  PRESET_LOT2,
  PRESET_OLD,
  TYPE_OPTS,
  buildView,
  computeDoc,
  computeDossier,
  formatDateFr,
  isDocOk,
  isDossierOk,
  isToolOk,
  type OuiNonId,
  type TypeId,
} from "@/lib/marketing/calculateur-duree-conservation-devis-b2b-2027";

const fieldClass =
  "mt-2 w-full rounded-xl bg-[#fffdf9] px-3 py-2.5 text-base ring-1 ring-mk-border focus:outline-none focus:ring-2 focus:ring-mk-accent/40";

type DocForm = typeof DEFAULTS_DOC;
type DossierForm = typeof DEFAULTS_DOSSIER;

function toneClass(tone: "ok" | "warn" | "neg") {
  if (tone === "neg") return "bg-rose-50 text-rose-800";
  if (tone === "warn") return "bg-amber-50 text-amber-900";
  return "bg-emerald-50 text-emerald-800";
}

function dateOrNa(value: string) {
  return value ? formatDateFr(value) : "Non applicable";
}

export function CalculateurDureeConservationDevisB2b2027() {
  const [docForm, setDocForm] = useState<DocForm>({ ...DEFAULTS_DOC });
  const [dossierForm, setDossierForm] = useState<DossierForm>({ ...DEFAULTS_DOSSIER });
  const doc = useMemo(() => computeDoc(docForm), [docForm]);
  const dossier = useMemo(() => computeDossier(dossierForm), [dossierForm]);
  const view = useMemo(() => buildView(docForm, dossierForm), [docForm, dossierForm]);

  function setDoc<K extends keyof DocForm>(id: K, value: DocForm[K]) {
    setDocForm((current) => ({ ...current, [id]: value }));
  }

  function setDossier<K extends keyof DossierForm>(id: K, value: DossierForm[K]) {
    setDossierForm((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">1. Un devis ou une pièce du dossier</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <PresetButton label="Exemple 1 : devis accepté en janvier 2021" onClick={() => setDocForm({ ...PRESET_EX1 })} />
          <PresetButton label="Devis de novembre 2020" onClick={() => setDocForm({ ...PRESET_OLD })} />
          <PresetButton label="Document du 2 janvier 2021" onClick={() => setDocForm({ ...PRESET_LIMITE })} />
          <PresetButton
            label="Exemple 2 : devis refusé, prospect sans commande"
            onClick={() => setDocForm({ ...PRESET_EX2 })}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Type de document
            <select
              className={fieldClass + " pr-8"}
              value={docForm.type}
              onChange={(event) => setDoc("type", event.target.value as TypeId)}
            >
              {Object.entries(TYPE_OPTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            {"Date d'établissement du document"}
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={docForm.date}
              onChange={(event) => setDoc("date", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Date à laquelle vous faites le tri"}
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={docForm.review}
              onChange={(event) => setDoc("review", event.target.value)}
            />
          </label>
          {docForm.type === "justificatif" ? (
            <>
              <label className="text-sm font-medium">
                {"Le document est-il aussi une pièce justificative comptable ?"}
                <select
                  className={fieldClass + " pr-8"}
                  value={docForm.accounting}
                  onChange={(event) => setDoc("accounting", event.target.value as OuiNonId)}
                >
                  {Object.entries(OUI_NON).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {docForm.accounting === "oui" ? (
                <label className="text-sm font-medium">
                  {"Date de clôture de l'exercice auquel la pièce se rattache"}
                  <input
                    className={fieldClass}
                    type="date"
                    min="1990-01-01"
                    max="2100-12-31"
                    value={docForm.close}
                    onChange={(event) => setDoc("close", event.target.value)}
                  />
                </label>
              ) : null}
            </>
          ) : (
            <label className="text-sm font-medium">
              {"Date de collecte des données ou du dernier contact venant du prospect"}
              <input
                className={fieldClass}
                type="date"
                min="1990-01-01"
                max="2100-12-31"
                value={docForm.contact}
                onChange={(event) => setDoc("contact", event.target.value)}
              />
            </label>
          )}
          <label className="text-sm font-medium">
            {"Contrôle, réclamation ou litige en cours sur ce dossier ?"}
            <select
              className={fieldClass + " pr-8"}
              value={docForm.hold}
              onChange={(event) => setDoc("hold", event.target.value as OuiNonId)}
            >
              {Object.entries(OUI_NON).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!isDocOk(doc) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{doc.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Ancienne échéance fiscale (6 ans)" value={dateOrNa(doc.old)} />
              <Kpi label="Échéance fiscale retenue" value={dateOrNa(doc.fiscal)} />
              <Kpi label="Échéance comptable (10 ans après clôture)" value={dateOrNa(doc.accounting)} />
              <Kpi label="Date de réexamen" value={dateOrNa(doc.final)} highlight />
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(doc.niveau)}>{doc.verdict}</p>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">{"2. Ranger ensemble les pièces d'une même vente"}</h2>
        <p className="mt-2 text-sm leading-6 text-mk-muted">
          {
            "Ce bloc traite les pièces justificatives d'une vente rattachées à un même exercice. Laissez vides les lignes inutiles."
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <PresetButton label="Exemple 1 : rayonnage avec avenant" onClick={() => setDossierForm({ ...PRESET_LOT1 })} />
          <PresetButton label="Vente de 2026, exercice décalé" onClick={() => setDossierForm({ ...PRESET_LOT2 })} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Devis accepté
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={dossierForm.d1}
              onChange={(event) => setDossier("d1", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Avenant
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={dossierForm.d2}
              onChange={(event) => setDossier("d2", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Bon de livraison ou preuve de réalisation
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={dossierForm.d3}
              onChange={(event) => setDossier("d3", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Facture
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={dossierForm.d4}
              onChange={(event) => setDossier("d4", event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {"Clôture de l'exercice de la vente"}
            <input
              className={fieldClass}
              type="date"
              min="1990-01-01"
              max="2100-12-31"
              value={dossierForm.close}
              onChange={(event) => setDossier("close", event.target.value)}
            />
          </label>
        </div>
        {!isDossierOk(dossier) ? (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>{dossier.error}</p>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Kpi label="Fin fiscale : devis accepté" value={dossier.ends[0] ? formatDateFr(dossier.ends[0]) : "Non renseigné"} />
              <Kpi label="Fin fiscale : avenant" value={dossier.ends[1] ? formatDateFr(dossier.ends[1]) : "Non renseigné"} />
              <Kpi label="Fin fiscale : livraison" value={dossier.ends[2] ? formatDateFr(dossier.ends[2]) : "Non renseigné"} />
              <Kpi label="Fin fiscale : facture" value={dossier.ends[3] ? formatDateFr(dossier.ends[3]) : "Non renseigné"} />
              <Kpi label="Fin du délai comptable" value={formatDateFr(dossier.accounting)} />
              <Kpi label="Réexamen du dossier complet" value={formatDateFr(dossier.final)} highlight />
            </div>
            <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass(dossier.niveau)}>{dossier.verdict}</p>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-mk-border sm:p-6">
        <h2 className="text-base font-semibold">3. Textes à adapter pour vos archives</h2>
        {isToolOk(view) ? (
          <>
            {view.alertes.map((alerte) => (
              <p key={alerte} className={"mt-3 rounded-xl px-4 py-3 text-sm " + toneClass(view.doc.held ? "neg" : "warn")}>
                {alerte}
              </p>
            ))}
            {view.textes.map((clause) => (
              <div key={clause.title} className="mt-4">
                <p className="text-sm font-semibold">{clause.title}</p>
                <textarea
                  className="mt-2 min-h-[96px] w-full rounded-xl bg-[#fcf9f5] px-3 py-2.5 text-sm leading-6 ring-1 ring-mk-border"
                  readOnly
                  value={clause.text}
                />
                <div className="mt-2">
                  <CopyButton text={clause.text} label={"Copier : " + clause.title} />
                </div>
              </div>
            ))}
          </>
        ) : (
          <p className={"mt-4 rounded-xl px-4 py-3 text-sm " + toneClass("neg")}>
            Corrigez les saisies des blocs 1 et 2 pour générer les textes. {view.error}
          </p>
        )}
      </section>
    </div>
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
