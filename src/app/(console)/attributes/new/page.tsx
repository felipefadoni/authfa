import type { Metadata } from "next";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { readParams } from "@/lib/query";
import { createAttributeAction } from "@/server/actions";

export const metadata: Metadata = { title: "Novo campo" };

export default async function NewAttributePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await readParams(searchParams);

  return (
    <>
      <PageHeader title="Novo campo" description="Adicione uma informação personalizada ao cadastro dos usuários." />
      <Notice error={query.error} />
      <form className="panel" action={createAttributeAction}>
        <label className="field">
          <span>Rótulo</span>
          <input name="label" required maxLength={80} placeholder="Matrícula" />
        </label>
        <label className="field">
          <span>Nome no login</span>
          <input name="name" required maxLength={64} placeholder="matricula" autoComplete="off" />
        </label>
        <p className="lede">
          O nome vai junto de e-mail e nome quando a pessoa entra. Use letra no começo e só letras, números e _. Não use sub, email, name nem
          preferred_username.
        </p>
        <label className="check">
          <input type="checkbox" name="required" />
          Obrigatório no cadastro
        </label>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit">
            Criar campo
          </button>
        </div>
      </form>
    </>
  );
}
