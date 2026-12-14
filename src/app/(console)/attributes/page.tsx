import type { Metadata } from "next";
import { DirectoryTable } from "@/components/directory-table";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { formatWhen } from "@/lib/format";
import { readParams } from "@/lib/query";
import { toneAt } from "@/lib/tones";
import { deleteAttributeAction } from "@/server/actions";
import { requireConsoleContext } from "@/server/console";
import { listUserAttributes } from "@/server/directory";

export const metadata: Metadata = { title: "Campos" };

export default async function AttributesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireConsoleContext();
  const query = await readParams(searchParams);
  const attributes = await listUserAttributes(context.realm.id);
  const term = query.q.toLowerCase();
  const visible = term
    ? attributes.filter((attribute) => attribute.label.toLowerCase().includes(term) || attribute.name.toLowerCase().includes(term))
    : attributes;

  return (
    <>
      <PageHeader title="Campos" action={{ href: "/attributes/new", label: "Novo campo" }} />
      <Notice error={query.error} />
      <p className="lede">
        Cada campo aparece no cadastro do usuário, no mesmo nível de usuário, e-mail e nome. O valor vai no token e no userinfo com o nome
        técnico.
      </p>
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
    </>
  );
}
