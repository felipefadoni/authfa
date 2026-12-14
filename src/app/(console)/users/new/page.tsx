import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/notice";
import { PageHeader } from "@/components/page-header";
import { UserFormTabs } from "@/components/user-form-tabs";
import { readParams } from "@/lib/query";
import { createUserAction } from "@/server/actions";
import { requireConsoleContext } from "@/server/console";
import { listGroups, listRoles, listUserAttributes } from "@/server/directory";

export const metadata: Metadata = { title: "Novo usuário" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const context = await requireConsoleContext();
  const query = await readParams(searchParams);
  const [roles, groups, attributes] = await Promise.all([
    listRoles(context.realm.id),
    listGroups(context.realm.id),
    listUserAttributes(context.realm.id),
  ]);

  return (
    <>
      <PageHeader title="Novo usuário" description="Cadastre a identidade e configure seus vínculos e permissões." />
      <Notice error={query.error} />
      <form className="panel user-sheet" action={createUserAction}>
        <UserFormTabs
          registration={
            <>
              <div className="user-grid">
                <label className="field">
                  <span>Usuário</span>
                  <input name="username" required autoComplete="off" placeholder="maria.souza" />
                </label>
                <label className="field">
                  <span>E-mail</span>
                  <input name="email" type="email" required placeholder="maria@exemplo.com" />
                </label>
                <label className="field">
                  <span>Nome</span>
                  <input name="firstName" required />
                </label>
                <label className="field">
                  <span>Sobrenome</span>
                  <input name="lastName" required />
                </label>
                <label className="field user-span">
                  <span>Senha</span>
                  <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Mínimo de 8 caracteres" />
                </label>
              </div>
              <div className="user-flags">
                <label className="check">
                  <input type="checkbox" name="enabled" defaultChecked />
                  Conta ativa
                </label>
                <label className="check">
                  <input type="checkbox" name="temporary" />
                  Senha temporária
                </label>
              </div>
              <section className="user-block">
                <header>
                  <h2>Papéis</h2>
                  <span>{roles.length}</span>
                </header>
                <div className="check-grid">
                  {roles.map((role) => (
                    <label className="check" key={role.id}>
                      <input type="checkbox" name="roleIds" value={role.id} defaultChecked={role.name.startsWith("default-roles-")} />
                      {role.name}
                    </label>
                  ))}
                  {roles.length === 0 ? <p className="user-empty">Nenhum papel neste realm.</p> : null}
                </div>
              </section>
              <section className="user-block">
                <header>
                  <h2>Grupos</h2>
                  <span>{groups.length}</span>
                </header>
                <div className="check-grid">
                  {groups.map((group) => (
                    <label className="check" key={group.id}>
                      <input type="checkbox" name="groupIds" value={group.id} />
                      {group.name}
                    </label>
                  ))}
                  {groups.length === 0 ? <p className="user-empty">Nenhum grupo neste realm.</p> : null}
                </div>
              </section>
            </>
          }
          fields={
            attributes.length > 0 ? (
              <div className="user-grid">
                {attributes.map((attribute) => (
                  <label className="field" key={attribute.id}>
                    <input type="hidden" name="attributeId" value={attribute.id} />
                    <span>
                      {attribute.label}
                      {attribute.required ? " *" : ""}
                    </span>
                    <input name={`attribute:${attribute.id}`} required={Boolean(attribute.required)} maxLength={500} />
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
            Criar usuário
          </button>
        </div>
      </form>
    </>
  );
}
