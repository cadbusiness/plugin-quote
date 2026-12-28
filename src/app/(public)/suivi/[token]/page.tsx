import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PUBLIC_IDENTITIES } from "@/lib/org/public-identity";
import { loadProspectByToken } from "@/lib/prospect/access";
import { publishedMemberSpaceUrl } from "@/lib/members/public";
import { createServiceClient } from "@/lib/supabase/service";
import { ProspectSpace } from "./prospect-space";

/** Boutique avec sa propre identité : l'onglet du navigateur porte son nom. */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const bundle = await loadProspectByToken(token);
  const identity = bundle && PUBLIC_IDENTITIES[bundle.quote.organization_id];
  if (!identity) return { robots: { index: false, follow: false } };
  const name = identity.from.split(" <")[0];
  return {
    title: { absolute: `Votre demande | ${name}` },
    description: `Suivez votre demande auprès de ${name}.`,
    applicationName: name,
    authors: [{ name }],
    creator: name,
    publisher: name,
    keywords: null,
    alternates: null,
    openGraph: null,
    twitter: null,
    icons: { icon: `${identity.site}/favicon.ico` },
    robots: { index: false, follow: false },
  };
}

export default async function SuiviPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const bundle = await loadProspectByToken(token);
  if (!bundle) notFound();
  const memberSpaceUrl = await publishedMemberSpaceUrl(createServiceClient(), bundle.quote.organization_id);
  const allowSharing = PUBLIC_IDENTITIES[bundle.quote.organization_id]?.sharing !== false;
  return (
    <ProspectSpace token={token} bundle={bundle} memberSpaceUrl={memberSpaceUrl} allowSharing={allowSharing} />
  );
}
