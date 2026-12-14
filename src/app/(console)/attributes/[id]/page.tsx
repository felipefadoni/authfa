import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { readParams } from "@/lib/query";
import { deleteAttributeAction, updateAttributeAction } from "@/server/actions";
import { requireConsoleContext } from "@/server/console";
import { getUserAttribute } from "@/server/directory";

export const metadata: Metadata = { title: "Campo" };

export default async function AttributePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireConsoleContext();
  const { id } = await params;
  const query = await readParams(searchParams);
  const attribute = await getUserAttribute(context.realm.id, id);
  if (!attribute) notFound();

  return (
    <>
      <PageHeader title={attribute.label} description="Configure o rótulo e a obrigatoriedade deste campo no cadastro." />
      <Notice error={query.error} saved={query.saved} />
      <form className="panel" action={updateAttributeAction}>
        <input type="hidden" name="id" value={attribute.id} />
        <p className="lede">
          No login este campo sai como <strong>{attribute.name}</strong>, no mesmo nível de e-mail e nome. O nome não muda depois de criado.
        </p>
        <label className="field">
          <span>Rótulo</span>
          <input name="label" required maxLength={80} defaultValue={attribute.label} />
        </label>
        <label className="check">
          <input type="checkbox" name="required" defaultChecked={Boolean(attribute.required)} />
          Obrigatório no cadastro
        </label>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit">
            Salvar
          </button>
        </div>
      </form>
      <form action={deleteAttributeAction}>
        <input type="hidden" name="id" value={attribute.id} />
        <button className="btn btn-danger" type="submit">
          Remover campo
        </button>
      </form>
    </>
  );
}
