import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { SecretValue } from "@/components/secret-value";
import { readParams } from "@/lib/query";
import { deleteClientAction, regenerateSecretAction, updateClientAction } from "@/server/actions";
import { requireConsoleContext } from "@/server/console";
import { getClient, parseJsonList } from "@/server/directory";

export const metadata: Metadata = { title: "Cliente" };

export default async function ClientPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireConsoleContext();
  const { id } = await params;
  const query = await readParams(searchParams);
  const client = await getClient(context.realm.id, id);
  if (!client) notFound();

  const redirects = parseJsonList(client.redirect_uris);
  const allowedUrls = parseJsonList(client.web_origins);
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;
  const authUrl = new URL(`/realms/${context.realm.name}/protocol/openid-connect/auth`, origin);
  authUrl.searchParams.set("client_id", client.client_id);
  authUrl.searchParams.set("redirect_uri", redirects[0] ?? "");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid profile email");
  authUrl.searchParams.set("state", "demo");

  return (
    <>
      <PageHeader title={client.name} description="Credenciais, endereços e fluxos de autenticação da aplicação." />
      <Notice error={query.error} saved={query.saved} />
      <form className="sheet" action={updateClientAction}>
        <input type="hidden" name="id" value={client.id} />
        <div className="sheet-row">
          <div>
            <strong>Client ID</strong>
            <span>Cole no outro sistema. Não muda.</span>
          </div>
          <SecretValue value={client.client_id} />
        </div>
        <div className="sheet-row">
          <div>
            <strong>Segredo</strong>
            <span>{client.public_client || !client.secret ? "Cliente público, sem segredo." : "Guarde só no servidor do outro sistema."}</span>
          </div>
          {client.public_client || !client.secret ? <code>—</code> : <SecretValue value={client.secret} />}
        </div>
        <div className="sheet-row">
          <div>
            <strong>Nome</strong>
            <span>Como este acesso aparece na lista.</span>
          </div>
          <input name="name" required defaultValue={client.name} />
        </div>
        <div className="sheet-row">
          <div>
            <strong>Descrição</strong>
            <span>Opcional.</span>
          </div>
          <input name="description" defaultValue={client.description} />
        </div>
        <div className="sheet-row">
          <div>
            <strong>Redirect URI</strong>
            <span>Tem que ser igual à do outro sistema.</span>
          </div>
          <input name="redirectUris" required defaultValue={redirects[0] ?? ""} spellCheck={false} />
        </div>
        <div className="sheet-row">
          <div>
            <strong>URL permitida</strong>
            <span>Se a origem da chamada não for esta, o login é recusado.</span>
          </div>
          <input name="allowedUrls" required defaultValue={allowedUrls[0] ?? ""} spellCheck={false} />
        </div>
        <label className="sheet-row sheet-check">
          <div>
            <strong>Cliente ativo</strong>
            <span>Desligado, o login deste acesso para.</span>
          </div>
          <input type="checkbox" name="enabled" defaultChecked={Boolean(client.enabled)} />
        </label>
        <label className="sheet-row sheet-check">
          <div>
            <strong>Authorization code</strong>
            <span>Fluxo usado pelo outro sistema para entrar.</span>
          </div>
          <input type="checkbox" name="standardFlow" defaultChecked={Boolean(client.standard_flow)} />
        </label>
        <div className="sheet-row">
          <div>
            <strong>Discovery</strong>
            <span>Endereço que descreve o login deste realm.</span>
          </div>
          <code>{origin}/realms/{context.realm.name}/.well-known/openid-configuration</code>
        </div>
        <div className="sheet-actions">
          <button className="btn btn-primary" type="submit">
            Salvar
          </button>
          {redirects[0] ? (
            <a className="btn btn-ghost" href={authUrl.pathname + authUrl.search}>
              Testar login
            </a>
          ) : null}
          {client.public_client ? null : (
            <button className="btn btn-ghost" type="submit" formAction={regenerateSecretAction}>
              Gerar outro segredo
            </button>
          )}
          <button className="btn btn-danger" type="submit" formAction={deleteClientAction}>
            Remover
          </button>
        </div>
      </form>
    </>
  );
}
