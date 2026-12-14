import type { Metadata } from "next";
import { headers } from "next/headers";
import { ApiDocs } from "@/components/api-docs";
import { PageHeader } from "@/components/page-header";
import { requireConsoleContext } from "@/server/console";

export const metadata: Metadata = { title: "API Docs" };

export default async function ApiDocsPage() {
  const context = await requireConsoleContext();
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;
  const issuer = `${origin}/realms/${context.realm.name}`;

  return (
    <>
      <PageHeader title="API Docs" description="Referência dos endpoints, formatos de dados e respostas da API." />
      <ApiDocs realmName={context.realm.displayName} groupsUrl={`${issuer}/api/groups`} usersUrl={`${issuer}/api/users`} />
    </>
  );
}
