import type { Metadata } from "next";
import { DirectoryTable } from "@/components/directory-table";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { formatWhen } from "@/lib/format";
import { readParams } from "@/lib/query";
import { toneAt } from "@/lib/tones";
import { deleteAttributeAction } from "@/server/actions";
import { requireConsoleContext } from "@/server/console";
import { listAttributesPage } from "@/server/listings";
import { ListFilters, ListPagination } from "@/components/list-controls";

export const metadata: Metadata = { title: "Campos" };

export default async function AttributesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireConsoleContext();
  const query = await readParams(searchParams);
  const result = await listAttributesPage(context.realm.id, query);
  const visible = result.rows;

  return (
    <>
      <PageHeader title="Campos" description="Campos personalizados do cadastro. Os valores são incluídos no token e no userinfo com o nome técnico." action={{ href: "/attributes/new", label: "Novo campo" }} />
      <Notice error={query.error} />
      <ListFilters path="/attributes" query={query} placeholder="Rótulo ou nome técnico" filter={{ label: "Obrigatoriedade", options: [{ value: "required", label: "Obrigatórios" }, { value: "optional", label: "Opcionais" }] }} />
      <DirectoryTable
        columns={{ name: "Rótulo", middle: "Nome no login", modified: "Criado em", meta: "Obrigatório" }}
        empty="Nenhum campo neste realm."
        rows={visible.map((attribute, index) => ({
          id: attribute.id,
          href: `/attributes/${attribute.id}`,
          tone: toneAt(index),
          title: attribute.label,
          middle: attribute.name,
          modified: formatWhen(attribute.created_at),
          meta: attribute.required ? "Sim" : "Não",
          menu: [
            { type: "link", href: `/attributes/${attribute.id}`, label: "Abrir" },
            { type: "action", label: "Remover", action: deleteAttributeAction, fields: { id: attribute.id }, danger: true },
          ],
        }))}
      />
      <ListPagination path="/attributes" query={query} pagination={result} />
    </>
  );
}
