import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { UserFormTabs } from "@/components/user-form-tabs";
import { readParams } from "@/lib/query";
import { deleteUserAction, updateUserAction } from "@/server/actions";
import { requireConsoleContext } from "@/server/console";
import { getUser } from "@/server/directory";

export const metadata: Metadata = { title: "Usuário" };

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await requireConsoleContext();
  const { id } = await params;
  const query = await readParams(searchParams);
  const detail = await getUser(context.realm.id, id);
  if (!detail) notFound();
  const { user } = detail;

  return (
    <>
      <PageHeader title={`${user.first_name} ${user.last_name}`} description="Dados da conta, credenciais e permissões de acesso." />
      <Notice error={query.error} saved={query.saved} />
      <form className="panel user-sheet" action={updateUserAction}>
        <input type="hidden" name="id" value={user.id} />
        <p className="lede">
          @{user.username} · criado em {new Date(user.created_at).toLocaleDateString("pt-BR")}
        </p>
        <UserFormTabs
          registration={
            <>
              <div className="user-grid">
                <label className="field">
                  <span>E-mail</span>
                  <input name="email" type="email" required defaultValue={user.email} />
                </label>
                <label className="field">
                  <span>Nova senha</span>
                  <input name="password" type="password" autoComplete="new-password" placeholder="Em branco mantém a atual" />
                </label>
                <label className="field">
                  <span>Nome</span>
                  <input name="firstName" required defaultValue={user.first_name} />
                </label>
                <label className="field">
                  <span>Sobrenome</span>
                  <input name="lastName" required defaultValue={user.last_name} />
                </label>
              </div>
              <label className="check">
                <input type="checkbox" name="enabled" defaultChecked={Boolean(user.enabled)} />
                Conta ativa
              </label>
              <section className="user-block">
                <header>
                  <h2>Papéis</h2>
                  <span>{detail.roleIds.length}</span>
                </header>
                <div className="check-grid">
                  {detail.roles.map((role) => (
                    <label className="check" key={role.id}>
                      <input type="checkbox" name="roleIds" value={role.id} defaultChecked={detail.roleIds.includes(role.id)} />
                      {role.name}
                    </label>
                  ))}
                  {detail.roles.length === 0 ? <p className="user-empty">Nenhum papel neste realm.</p> : null}
                </div>
              </section>
              <section className="user-block">
                <header>
                  <h2>Grupos</h2>
                  <span>{detail.groupIds.length}</span>
                </header>
                <div className="check-grid">
                  {detail.groups.map((group) => (
                    <label className="check" key={group.id}>
                      <input type="checkbox" name="groupIds" value={group.id} defaultChecked={detail.groupIds.includes(group.id)} />
                      {group.name}
                    </label>
                  ))}
                  {detail.groups.length === 0 ? <p className="user-empty">Nenhum grupo neste realm.</p> : null}
                </div>
              </section>
            </>
          }
          fields={
            detail.attributes.length > 0 ? (
              <div className="user-grid">
                {detail.attributes.map((attribute) => (
                  <label className="field" key={attribute.id}>
                    <input type="hidden" name="attributeId" value={attribute.id} />
                    <span>
                      {attribute.label}
                      {attribute.required ? " *" : ""}
                    </span>
                    <input
                      name={`attribute:${attribute.id}`}
                      required={Boolean(attribute.required)}
                      maxLength={500}
                      defaultValue={attribute.value}
                    />
                    <small>{attribute.name}</small>
                  </label>
                ))}
              </div>
            ) : (
              <p className="user-empty">
                Nenhum campo neste realm. <Link href="/attributes/new">Criar campo</Link>
              </p>
            )
          }
        />
        <div className="sheet-actions">
          <button className="btn btn-primary" type="submit">
            Salvar
          </button>
          <button className="btn btn-danger" type="submit" formAction={deleteUserAction}>
            Remover
          </button>
        </div>
      </form>
    </>
  );
}
