import type { Metadata } from "next";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { readParams } from "@/lib/query";
import { createClientAction } from "@/server/actions";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function NewClientPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readParams(searchParams);

  return (
    <>
      <PageHeader title="Novo cliente" description="Conecte uma aplicação ao realm e defina seus endereços de acesso." />
      <Notice error={query.error} />
      <form className="sheet" action={createClientAction}>
        <p className="lede">O Client ID é gerado ao salvar. O segredo só aparece se o cliente não for público.</p>
        <div className="sheet-row">
          <div>
            <strong>Nome</strong>
            <span>Como você reconhece este acesso na lista.</span>
          </div>
          <input name="name" required placeholder="Site de tarefas" />
        </div>
        <div className="sheet-row">
          <div>
            <strong>Descrição</strong>
            <span>Opcional.</span>
          </div>
          <input name="description" />
        </div>
        <div className="sheet-row">
          <div>
            <strong>Redirect URI</strong>
            <span>O outro sistema volta para este endereço depois do login.</span>
          </div>
          <input name="redirectUris" required defaultValue="http://localhost:3000/callback" spellCheck={false} />
        </div>
        <div className="sheet-row">
          <div>
            <strong>URL permitida</strong>
            <span>Se a origem da chamada não for esta, o login é recusado.</span>
          </div>
          <input name="allowedUrls" required defaultValue="http://localhost:3000" spellCheck={false} />
        </div>
        <label className="sheet-row sheet-check">
          <div>
            <strong>Cliente público</strong>
            <span>Marque só se o sistema roda no navegador e não consegue guardar senha. Nesse caso não há segredo.</span>
          </div>
          <input type="checkbox" name="publicClient" />
        </label>
        <div className="sheet-actions">
          <button className="btn btn-primary" type="submit">
            Criar cliente
          </button>
        </div>
      </form>
    </>
  );
}
