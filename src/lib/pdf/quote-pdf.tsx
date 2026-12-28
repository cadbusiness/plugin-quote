import { Document, Image, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { labelAnswers, type QuestionMeta } from "@/lib/crm/answers";
import { formatPrice } from "@/lib/format";
import { formatLineAmount } from "@/lib/quotes/price-range";
import type { Answers } from "@/lib/wizard/types";

const styles = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 70, paddingHorizontal: 44, fontSize: 10.5, fontFamily: "Helvetica", color: "#0f172a", lineHeight: 1.45 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 18, borderBottomWidth: 2, borderBottomColor: "#0f172a" },
  logo: { maxWidth: 170, maxHeight: 48, objectFit: "contain", objectPositionX: 0 },
  brand: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  contactBlock: { alignItems: "flex-end", fontSize: 9, color: "#475569" },
  title: { fontSize: 22, fontFamily: "Helvetica-Bold", lineHeight: 1.2, marginTop: 26, marginBottom: 6 },
  intro: { color: "#475569" },
  section: { marginTop: 24 },
  heading: { fontSize: 12, fontFamily: "Helvetica-Bold", paddingBottom: 6, marginBottom: 4, borderBottomWidth: 1, borderBottomColor: "#cbd5e1" },
  row: { flexDirection: "row", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  label: { color: "#64748b", width: "32%", paddingRight: 8 },
  value: { width: "68%" },
  itemName: { width: "72%", paddingRight: 8 },
  itemAmount: { width: "28%", textAlign: "right" },
  muted: { color: "#64748b" },
  range: { marginTop: 8, fontFamily: "Helvetica-Bold" },
  footer: { position: "absolute", bottom: 30, left: 44, right: 44, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#e2e8f0", fontSize: 8.5, color: "#94a3b8" },
});

/** Helvetica n'a pas l'espace fine des montants français : elle s'imprimait « / ». */
function printable(text: string) {
  return text.replace(/\u202f/g, "\u00a0");
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row} wrap={false}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{printable(value)}</Text>
    </View>
  );
}

export function QuotePdf(props: {
  organizationName: string;
  salesName: string | null;
  salesEmail: string | null;
  salesPhone: string | null;
  configuratorName: string;
  contactName: string;
  contactEmail: string;
  contactCompany: string | null;
  answers: Answers;
  items: {
    name: string;
    quantity: number;
    options: Record<string, string>;
    priceMin: number | null;
    priceMax: number | null;
    currency?: string | null;
  }[];
  suggestionName: string;
  priceMin: number | null;
  priceMax: number | null;
  currency?: string | null;
  questions?: QuestionMeta[];
  logo?: string | null;
  date?: string | null;
}) {
  const labeled = labelAnswers(props.answers, props.questions ?? []);
  const hasNeeds = labeled.some((row) => row.key === "needs");
  // Le mode de devis est une donnée interne. Le texte libre répète parfois la ligne « Besoin : ».
  const answers = labeled
    .filter((row) => row.key !== "quote_mode")
    .map((row) => {
      if (row.key !== "besoin" && row.key !== "need") return row;
      const value = hasNeeds ? row.value.replace(/(^|\n)Besoin\s*:[^\n]*/g, "").trim() : row.value;
      return { ...row, label: "Votre message", value };
    })
    .filter((row) => row.value);
  // Demande libre sans article : une fourchette générique n'a pas de sens pour le client.
  const showSelection = props.items.length > 0 || props.answers.quote_mode !== "rfq";
  return (
    <Document title={`${props.organizationName} - Votre demande de devis`} author={props.organizationName}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {props.logo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={props.logo} style={styles.logo} />
          ) : (
            <Text style={styles.brand}>{props.organizationName}</Text>
          )}
          <View style={styles.contactBlock}>
            {props.salesEmail ? <Text>{props.salesEmail}</Text> : null}
            {props.salesPhone ? <Text>{props.salesPhone}</Text> : null}
          </View>
        </View>

        <Text style={styles.title}>Votre demande de devis</Text>
        <Text style={styles.intro}>
          {props.date ? `Envoyée le ${props.date}. ` : ""}Merci, nous l&apos;avons bien reçue. En voici le récapitulatif.
        </Text>

        <View style={styles.section}>
          <Text style={styles.heading}>Vos coordonnées</Text>
          <Row label="Nom" value={props.contactName} />
          {props.contactCompany ? <Row label="Société" value={props.contactCompany} /> : null}
          {props.contactEmail ? <Row label="E-mail" value={props.contactEmail} /> : null}
        </View>

        {answers.length ? (
          <View style={styles.section}>
            <Text style={styles.heading}>Votre projet</Text>
            {answers.map((row) => (
              <Row key={row.key} label={row.label} value={row.value} />
            ))}
          </View>
        ) : null}

        {showSelection ? (
          <View style={styles.section}>
            <Text style={styles.heading}>{props.items.length ? "Votre sélection" : props.suggestionName}</Text>
            {props.items.map((item, index) => (
              <View key={`${item.name}-${index}`} style={styles.row} wrap={false}>
                <Text style={styles.itemName}>
                  {item.quantity} × {item.name}
                </Text>
                <Text style={styles.itemAmount}>
                  {printable(formatLineAmount(item, item.currency ?? props.currency))}
                </Text>
              </View>
            ))}
            <Text style={styles.range}>
              Fourchette indicative : {printable(formatPrice(props.priceMin, props.priceMax, props.currency))}
            </Text>
          </View>
        ) : null}

        <View style={styles.section} wrap={false}>
          <Text style={styles.heading}>Votre contact</Text>
          {props.salesName ? <Text>{props.salesName}</Text> : null}
          {props.salesEmail ? <Text>{props.salesEmail}</Text> : null}
          {props.salesPhone ? <Text>{props.salesPhone}</Text> : null}
        </View>

        <Text style={styles.footer} fixed>
          Ce document récapitule votre demande. Il n&apos;est pas contractuel. {props.organizationName}
        </Text>
      </Page>
    </Document>
  );
}
