"use client";

import { useActionState, useState } from "react";
import { transferQuote, type TransferState } from "@/app/(app)/crm-actions";

const FIELD = "w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm";

export function QuoteTransferSection({ quoteId }: { quoteId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="border-b border-slate-100 px-4 py-5 lg:px-5">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Partenaire</p>
      {open ? (
        <TransferForm quoteId={quoteId} onClose={() => setOpen(false)} />
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-2 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            Transmettre
          </button>
          <p className="mt-2 text-xs text-slate-500">Envoie la demande et le PDF par e-mail, sans compte.</p>
        </>
      )}
    </section>
  );
}

function TransferForm({ quoteId, onClose }: { quoteId: string; onClose: () => void }) {
  const [state, action, pending] = useActionState<TransferState, FormData>(transferQuote.bind(null, quoteId), null);
  // Champs contrôlés : React vide un formulaire après l'action, on garde la saisie en cas d'erreur.
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  if (state?.sentTo) {
    return (
      <p role="status" className="mt-2 text-sm text-emerald-700">
        Demande envoyée à {state.sentTo}.
      </p>
    );
  }

  return (
    <form action={action} className="mt-2 space-y-2">
      <input
        name="email"
        type="email"
        required
        autoFocus
        aria-label="E-mail du partenaire"
        placeholder="E-mail du partenaire"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className={FIELD}
      />
      <input
        name="name"
        aria-label="Prénom du partenaire"
        placeholder="Prénom (facultatif)"
        value={name}
        onChange={(event) => setName(event.target.value)}
        className={FIELD}
      />
      <textarea
        name="message"
        rows={3}
        aria-label="Message au partenaire"
        placeholder="Message (facultatif)"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        className={FIELD}
      />
      {state?.error ? (
        <p role="alert" className="text-xs text-rose-700">
          {state.error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-[#E85D04] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#d35400] disabled:opacity-60"
        >
          {pending ? "Envoi…" : "Envoyer"}
        </button>
        <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-sm text-slate-600">
          Annuler
        </button>
      </div>
    </form>
  );
}
