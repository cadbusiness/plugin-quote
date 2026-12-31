import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json, Tables } from "@/lib/db/database.types";
import { classifySource } from "@/lib/stats/attribution";
import { formatDate, formatPrice, formatRelative } from "@/lib/format";
import { displayedQuoteRange, formatLineAmount, readQuotePrice, resolveDisplayCurrency } from "@/lib/quotes/price-range";
import { nodeTitle, RUN_STATUS_LABELS, TRIGGER_LABELS } from "@/lib/workflows/labels";
import { parseDefinition, type WorkflowRunStatus, type WorkflowTriggerType } from "@/lib/workflows/types";
import { scoreReasons } from "@/lib/quotes/score";
import { formatItemOptions, labelAnswers, type LabeledAnswer } from "@/lib/crm/answers";
import { publicBaseUrl } from "@/lib/org/public-identity";
import { publishedMemberSpaceUrl } from "@/lib/members/public";
import type { Answers, QuestionOptions } from "@/lib/wizard/types";

export type QuoteMember = { userId: string; label: string };

export type QuoteFileView = Tables<"quote_files"> & { url: string | null; when: string };

export type QuoteItemView = Tables<"quote_items"> & {
  optionsLabel: string | null;
  productImage: string | null;
  productSku: string | null;
  amountLabel: string;
};

export type QuoteActivityView = Tables<"quote_activities"> & {
  label: string;
  detail: string | null;
  when: string;
};

export type QuoteNoteView = Tables<"quote_notes"> & { when: string };

export type QuoteMessageView = Tables<"prospect_messages"> & { when: string };

export type QuoteSibling = {
  id: string;
  current: boolean;
  contactName: string;
  company: string | null;
  score: number | null;
  scoreLabel: string | null;
  statusLabel: string;
  statusSlug: string;
  when: string;
};

export type QuoteAutomation = {
  id: string;
  workflowId: string;
  title: string;
  triggerLabel: string;
  state: WorkflowRunStatus;
  stateLabel: string;
  when: string | null;
  hint: string;
  steps: QuoteAutomationStep[];
};

export type QuoteAutomationStep = {
  id: string;
  label: string;
  status: string;
  statusLabel: string;
  when: string;
  error: string | null;
};

export type QuoteDetail = {
  quote: Tables<"quotes">;
  funnel: { id: string; name: string; slug: string } | null;
  status: Tables<"quote_statuses"> | undefined;
  statuses: Tables<"quote_statuses">[];
  members: QuoteMember[];
  assignedLabel: string | null;
  assignees: QuoteMember[];
  answers: LabeledAnswer[];
  scoreReasons: string[];
  items: QuoteItemView[];
  files: QuoteFileView[];
  notes: QuoteNoteView[];
  messages: QuoteMessageView[];
  activities: QuoteActivityView[];
  siblings: QuoteSibling[];
  automations: QuoteAutomation[];
  collaborators: Tables<"quote_collaborators">[];
  source: string;
  suiviUrl: string | null;
  memberSpaceUrl: string | null;
  suiviLastAccess: string | null;
  received: { relative: string; exact: string };
  totals: { min: number | null; max: number | null; label: string; count: number; currency: string };
};

function asAnswers(value: Json): Answers {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Answers;
}

function optionMeta(row: Tables<"wizard_questions">) {
  return {
    key: row.key,
    label: row.label,
    type: row.type,
    options: (row.options ?? {}) as QuestionOptions,
  };
}

/** Envoi à un partenaire : enregistré comme e-mail, affiché avec son destinataire. */
function transferActivity(payload: Json) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || payload.kind !== "transfer") return null;
  const to = typeof payload.to === "string" ? payload.to : "";
  const name = typeof payload.name === "string" ? payload.name : "";
  return { label: "Transmise à un partenaire", detail: name ? `${name} · ${to}` : to };
}

export function activityLabel(type: string) {
  switch (type) {
    case "submitted":
      return "Demande reçue";
    case "status_changed":
      return "Statut modifié";
    case "assigned":
      return "Assignation";
    case "note_added":
      return "Note interne";
    case "email_sent":
      return "Email envoyé";
    case "message_sent":
      return "Email au prospect";
    case "call_logged":
      return "Appel";
    case "campaign_sent":
      return "Campagne email";
    case "collaborator_invited":
      return "Décideur invité";
    case "collaborator_approved":
      return "Validation décideur";
    case "collaborator_changes_requested":
      return "Modifications demandées";
    case "validation_complete":
      return "Dossier validé";
    default:
      return type;
  }
}

function activityDetail(type: string, payload: Json, memberLabel: Map<string, string>) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const data = payload as Record<string, unknown>;
  if (type === "status_changed") {
    if (typeof data.from === "string" && typeof data.label === "string") return `${data.from} → ${data.label}`;
    if (typeof data.label === "string") return data.label;
  }
  if (type === "assigned") {
    if (Array.isArray(data.labels) && data.labels.every((item) => typeof item === "string")) {
      return data.labels.length ? data.labels.join(", ") : "Personne";
    }
    const id = typeof data.assigned_to === "string" ? data.assigned_to : "";
    return id ? (memberLabel.get(id) ?? "Commercial") : "Non assigné";
  }
  if (type === "call_logged" && typeof data.note === "string" && data.note) return data.note;
  if (type === "campaign_sent" && typeof data.subject === "string") return data.subject;
  if (type === "email_sent" && typeof data.template_kind === "string") {
    if (data.template_kind === "prospect_confirm") return "Confirmation prospect";
    if (data.template_kind === "sales_brief") return "Brief commercial";
    return String(data.template_kind);
  }
  if (type === "submitted" && typeof data.label === "string") {
    return `Score ${data.score ?? "-"} ${String(data.label).toUpperCase()}`;
  }
  if (type === "collaborator_invited") {
    const name = typeof data.name === "string" ? data.name : "Décideur";
    const role = typeof data.role_label === "string" ? data.role_label : null;
    return role ? `${name} · ${role}` : name;
  }
  if (type === "collaborator_approved" || type === "collaborator_changes_requested") {
    const name = typeof data.name === "string" ? data.name : "Décideur";
    if (typeof data.comment === "string" && data.comment) return `${name} · ${data.comment}`;
    return name;
  }
  if (type === "validation_complete") {
    const n = typeof data.approved_count === "number" ? data.approved_count : null;
    return n != null ? `Validé par ${n} décideur${n > 1 ? "s" : ""}` : null;
  }
  return null;
}

export async function loadQuoteDetail(
  supabase: SupabaseClient<Database>,
  orgId: string,
  quoteId: string,
): Promise<QuoteDetail | null> {
  const { data: quote } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", quoteId)
    .eq("organization_id", orgId)
    .maybeSingle();
  if (!quote) return null;

  const [
    { data: items },
    { data: files },
    { data: statuses },
    { data: members },
    { data: notes },
    { data: activities },
    { data: messages },
    { data: funnel },
    { data: steps },
    { data: access },
    { data: siblingRows },
    { data: runs },
    { data: assigneeRows },
    { data: collaborators },
  ] = await Promise.all([
    supabase.from("quote_items").select("*").eq("quote_id", quote.id),
    supabase.from("quote_files").select("*").eq("quote_id", quote.id).order("created_at", { ascending: false }),
    supabase.from("quote_statuses").select("*").eq("organization_id", orgId).order("position"),
    supabase.from("memberships").select("*").eq("organization_id", orgId).eq("status", "active"),
    supabase.from("quote_notes").select("*").eq("quote_id", quote.id).order("created_at", { ascending: false }),
    supabase.from("quote_activities").select("*").eq("quote_id", quote.id).order("created_at", { ascending: false }),
    supabase.from("prospect_messages").select("*").eq("quote_id", quote.id).order("sent_at"),
    supabase.from("configurators").select("id, name, slug").eq("id", quote.configurator_id).maybeSingle(),
    supabase.from("wizard_steps").select("id").eq("configurator_id", quote.configurator_id),
    supabase.from("prospect_access").select("token, expires_at, last_accessed").eq("quote_id", quote.id).maybeSingle(),
    supabase
      .from("quotes")
      .select("id, contact_name, contact_company, score, score_label, status_id, status, created_at")
      .eq("organization_id", orgId)
      .eq("contact_email", quote.contact_email ?? "")
      .order("created_at", { ascending: false }),
    supabase
      .from("workflow_runs")
      .select("*")
      .eq("organization_id", orgId)
      .eq("subject_type", "quote")
      .eq("subject_id", quote.id)
      .order("started_at", { ascending: false })
      .then((result) => (result.error ? { data: [] } : result)),
    supabase.from("quote_assignees").select("user_id, created_at").eq("quote_id", quote.id).order("created_at", {
      ascending: true,
    }),
    supabase
      .from("quote_collaborators")
      .select("*")
      .eq("quote_id", quote.id)
      .order("created_at", { ascending: true })
      .then((result) => (result.error ? { data: [] } : result)),
  ]);

  const runIds = (runs ?? []).map((run) => run.id);
  const workflowIds = [...new Set((runs ?? []).map((run) => run.workflow_id))];
  const stepIdList = (steps ?? []).map((s) => s.id);
  const productIds = [...new Set((items ?? []).map((item) => item.product_id).filter(Boolean))] as string[];
  const filePaths = (files ?? []).map((file) => file.storage_path);

  const [{ data: runSteps }, { data: runWorkflows }, { data: questions }, { data: products }, signed] = await Promise.all([
    runIds.length
      ? supabase.from("workflow_run_steps").select("*").in("run_id", runIds).order("started_at")
      : Promise.resolve({ data: [] }),
    workflowIds.length
      ? supabase.from("workflows").select("id, name, trigger_type, definition").in("id", workflowIds)
      : Promise.resolve({ data: [] }),
    stepIdList.length
      ? supabase.from("wizard_questions").select("*").in("step_id", stepIdList).order("sort_order")
      : Promise.resolve({ data: [] }),
    productIds.length
      ? supabase.from("products").select("id, image_url, sku, currency").in("id", productIds)
      : Promise.resolve({ data: [] }),
    filePaths.length
      ? supabase.storage.from("quote-uploads").createSignedUrls(filePaths, 3600)
      : Promise.resolve({ data: [] as { signedUrl: string; path: string }[] }),
  ]);
  const stepsByRun = new Map<string, Tables<"workflow_run_steps">[]>();
  for (const step of runSteps ?? []) {
    const list = stepsByRun.get(step.run_id) ?? [];
    list.push(step);
    stepsByRun.set(step.run_id, list);
  }
  const workflowById = new Map((runWorkflows ?? []).map((row) => [row.id, row]));
  const productById = new Map((products ?? []).map((p) => [p.id, p]));
  const signedRows = signed.data ?? [];
  const signedByPath = new Map(signedRows.map((row) => [row.path, row.signedUrl]));
  const filesWithUrls: QuoteFileView[] = (files ?? []).map((file, index) => ({
    ...file,
    url: signedByPath.get(file.storage_path) ?? signedRows[index]?.signedUrl ?? null,
    when: formatRelative(file.created_at),
  }));

  const memberList: QuoteMember[] = (members ?? [])
    .filter((m) => m.user_id)
    .map((m) => ({
      userId: m.user_id!,
      label: m.invited_email || (m.role === "owner" ? "Propriétaire" : m.role === "admin" ? "Admin" : "Commercial"),
    }));
  const memberLabel = new Map(memberList.map((m) => [m.userId, m.label]));

  const answers = asAnswers(quote.answers);
  const storedPrice = readQuotePrice(quote.extracted_params);
  const headline = displayedQuoteRange({ stored: storedPrice, lines: items ?? [] });
  const currency =
    storedPrice?.currency || resolveDisplayCurrency((products ?? []).map((product) => product.currency));
  const status = (statuses ?? []).find((s) => s.id === quote.status_id);
  const suiviAlive = access && new Date(access.expires_at).getTime() > Date.now();
  const assigneeIds = (assigneeRows ?? []).map((row) => row.user_id);
  if (quote.assigned_to && !assigneeIds.includes(quote.assigned_to)) assigneeIds.unshift(quote.assigned_to);
  const assignees: QuoteMember[] = assigneeIds.map((userId) => ({
    userId,
    label: memberLabel.get(userId) ?? "Commercial",
  }));

  return {
    quote,
    funnel: funnel ?? null,
    status,
    statuses: statuses ?? [],
    members: memberList,
    assignedLabel: assignees.length ? assignees.map((row) => row.label).join(", ") : null,
    assignees,
    answers: labelAnswers(
      answers,
      (questions ?? []).map(optionMeta),
    ),
    scoreReasons: scoreReasons(answers),
    items: (items ?? []).map((item) => {
      const product = item.product_id ? productById.get(item.product_id) : undefined;
      return {
        ...item,
        optionsLabel: formatItemOptions(item.options),
        productImage: product?.image_url ?? null,
        productSku: product?.sku ?? null,
        amountLabel: formatLineAmount(item, product?.currency || currency),
      };
    }),
    files: filesWithUrls,
    notes: (notes ?? []).map((note) => ({ ...note, when: formatRelative(note.created_at) })),
    messages: (messages ?? []).map((message) => ({ ...message, when: formatRelative(message.sent_at) })),
    activities: (activities ?? []).map((act) => ({
      ...act,
      ...transferActivity(act.payload) ?? {
        label: activityLabel(act.type),
        detail: activityDetail(act.type, act.payload, memberLabel),
      },
      when: formatRelative(act.created_at),
    })),
    received: { relative: formatRelative(quote.created_at), exact: formatDate(quote.created_at) },
    source: classifySource({
      utmSource: quote.utm_source,
      utmMedium: quote.utm_medium,
      referrer: quote.referrer,
    }),
    siblings: (siblingRows ?? []).map((row) => {
      const rowStatus = row.status_id ? (statuses ?? []).find((s) => s.id === row.status_id) : undefined;
      return {
        id: row.id,
        current: row.id === quote.id,
        contactName: row.contact_name,
        company: row.contact_company,
        score: row.score,
        scoreLabel: row.score_label,
        statusLabel: rowStatus?.label ?? row.status,
        statusSlug: rowStatus?.slug ?? row.status,
        when: formatRelative(row.created_at),
      };
    }),
    automations: (runs ?? []).map((run) => {
      const workflow = workflowById.get(run.workflow_id);
      const definition = parseDefinition(workflow?.definition ?? null);
      const nodes = new Map(definition.nodes.map((node) => [node.id, node]));
      const state = run.status as WorkflowRunStatus;
      const lastStep = (stepsByRun.get(run.id) ?? []).at(-1);
      const currentNode = lastStep ? nodes.get(lastStep.node_id) : undefined;
      return {
        id: run.id,
        workflowId: run.workflow_id,
        title: workflow?.name ?? "Parcours",
        triggerLabel: TRIGGER_LABELS[(workflow?.trigger_type ?? "quote.submitted") as WorkflowTriggerType] ?? workflow?.trigger_type ?? "",
        state,
        stateLabel: RUN_STATUS_LABELS[state] ?? run.status,
        when: formatRelative(run.updated_at),
        hint: run.error
          ? run.error
          : currentNode
            ? `${nodeTitle(currentNode)}${lastStep?.status === "waiting" ? ", en attente" : ""}`
            : "Démarré",
        steps: (stepsByRun.get(run.id) ?? []).map((step) => ({
          id: step.id,
          label: nodes.get(step.node_id) ? nodeTitle(nodes.get(step.node_id)!) : step.node_id,
          status: step.status,
          statusLabel:
            step.status === "ok"
              ? "Fait"
              : step.status === "waiting"
                ? "En attente"
                : step.status === "failed"
                  ? "Échec"
                  : "Ignoré",
          when: formatRelative(step.started_at),
          error: step.error,
        })),
      };
    }),
    collaborators: collaborators ?? [],
    suiviUrl: suiviAlive ? `${publicBaseUrl(orgId)}/suivi/${access.token}` : null,
    memberSpaceUrl: await publishedMemberSpaceUrl(supabase, orgId),
    suiviLastAccess: access?.last_accessed ? formatRelative(access.last_accessed) : null,
    totals: {
      min: headline.min,
      max: headline.max,
      label: formatPrice(headline.min, headline.max, currency),
      count: (items ?? []).length,
      currency,
    },
  };
}

