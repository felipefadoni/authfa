import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageHeader } from "@/components/page-header";
import { requireConsoleContext } from "@/server/console";

export const metadata: Metadata = { title: "Como integrar" };

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <section className="guide-step">
      <div className="guide-index" aria-hidden="true">
        {number}
      </div>
      <div className="guide-body">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Field({ name, value, hint }: { name: string; value: string; hint: string }) {
  return (
    <div className="guide-row">
      <div>
        <strong>{name}</strong>
        <span>{hint}</span>
      </div>
      <code>{value}</code>
    </div>
  );
}

export default async function IntegratePage() {
  const context = await requireConsoleContext();
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;
  const realm = context.realm.name;
  const issuer = `${origin}/realms/${realm}`;
  const base = `${issuer}/protocol/openid-connect`;

  return (
    <>
      <PageHeader title="Como integrar" description="Configure sua aplicação e implemente a autenticação com OpenID Connect." />
      <div className="guide">
      <p className="lede">
        Ligue outro sistema ao login do realm <strong>{context.realm.displayName}</strong>. Copie os valores como estão.
      </p>

      <Step number="1" title="Crie o acesso do outro sistema">
        <p>No menu, abra Clientes e clique em Novo cliente. Preencha só isto:</p>
        <ul>
          <li>
            <strong>Nome:</strong> o nome do sistema, para você reconhecer depois.
          </li>
          <li>
            <strong>Redirect URI:</strong> o endereço para onde o usuário volta depois do login. Peça esse endereço a quem cuida do outro
            sistema. Tem que ser igual, letra por letra.
          </li>
          <li>
            <strong>URL permitida:</strong> o endereço do outro sistema, como http://localhost:3000. Se essa origem não estiver cadastrada, o login é recusado.
          </li>
          <li>
            <strong>Cliente público:</strong> deixe desmarcado se o outro sistema é um site com servidor. Marque só se for um site que roda
            inteiro no navegador e não tem como guardar senha.
          </li>
        </ul>
        <p>Depois de criar, a tela do cliente mostra o que você vai copiar:</p>
        <ul>
          <li>
            <strong>Client ID:</strong> a identificação. Pode aparecer na configuração do outro sistema.
          </li>
          <li>
            <strong>Segredo:</strong> a senha desse acesso. Só existe se você não marcou cliente público. Cole no outro sistema e não
            compartilhe em chat nem deixe em arquivo público.
          </li>
        </ul>
      </Step>

      <Step number="2" title="Cole estes campos no outro sistema">
        <p>Procure a parte de login, SSO ou OAuth. O nome do campo pode variar. Use a coluna da esquerda para achar e cole o valor da direita.</p>
        <div className="guide-table">
          <Field name="Issuer" hint="Às vezes aparece como URL do provedor." value={issuer} />
          <Field name="Authorization URL" hint="Endereço da tela de login." value={`${base}/auth`} />
          <Field name="Token URL" hint="Onde o sistema troca o código por acesso." value={`${base}/token`} />
          <Field name="Userinfo URL" hint="Onde o sistema busca nome e e-mail." value={`${base}/userinfo`} />
          <Field name="Logout URL" hint="Onde o usuário sai da conta." value={`${base}/logout`} />
          <Field name="JWKS URL" hint="Usado para conferir se o acesso é verdadeiro." value={`${base}/certs`} />
          <Field name="Client ID" hint="O valor que apareceu ao criar o cliente." value="cole o Client ID do cliente" />
          <Field name="Client Secret" hint="Deixe vazio se marcou cliente público." value="cole o Segredo do cliente" />
          <Field name="Redirect URI" hint="O mesmo endereço cadastrado no cliente." value="a mesma Redirect URI do passo 1" />
          <Field name="URL permitida" hint="A origem do outro sistema, cadastrada no cliente." value="a mesma URL permitida do passo 1" />
        </div>
      </Step>

      <Step number="3" title="Marque estas opções">
        <ul>
          <li>
            Tipo de login: <strong>Authorization Code</strong>. Se aparecer uma lista, não escolha implícito nem senha do usuário.
          </li>
          <li>
            Escopos: <strong>openid profile email</strong>. Isso pede a identidade, o nome e o e-mail.
          </li>
          <li>Se o sistema perguntar o método do segredo, escolha enviar no corpo da requisição ou em Basic Auth. Os dois funcionam.</li>
          <li>Cliente público: ligue PKCE, se essa opção existir.</li>
        </ul>
      </Step>

      <Step number="4" title="O que acontece quando alguém entra">
        <ol>
          <li>O outro sistema manda a pessoa para a tela de login do AuthFA.</li>
          <li>A pessoa entra com usuário e senha.</li>
          <li>O AuthFA devolve a pessoa para a Redirect URI com um código temporário. Esse código vale 2 minutos e só serve uma vez.</li>
          <li>O outro sistema usa esse código, o Client ID e o Segredo para receber o acesso.</li>
          <li>Com esse acesso, ele busca o nome, o usuário, o e-mail, os papéis e os campos preenchidos da pessoa.</li>
        </ol>
        <p>O acesso expira no tempo configurado em Ajustes do realm. O outro sistema pode renovar sozinho por até 30 dias. Cada renovação invalida a anterior.</p>
      </Step>

      <Step number="5" title="Cadastre usuários a partir do outro sistema">
        <p>
          O outro sistema pode criar o usuário neste realm sem passar pelo console. Ele se autentica com o Client ID e o Segredo em Basic Auth.
          O header <code>Host</code> da chamada precisa ser uma das URLs permitidas desse cliente. Cliente público não usa esta API.
        </p>
        <div className="guide-table">
          <Field name="Grupos" hint="Lista os perfis que o sistema pode vincular." value={`${issuer}/api/groups`} />
          <Field name="Usuários" hint="Cria o usuário ou atualiza se o nome já existir." value={`${issuer}/api/users`} />
        </div>
        <p>A lista de grupos é um GET. O cadastro é um POST com este JSON:</p>
        <pre className="guide-env">{`{
  "username": "maria",
  "email": "maria@exemplo.com",
  "firstName": "Maria",
  "lastName": "Souza",
  "password": "uma-senha-de-8",
  "groupId": "id-retornado-em-grupos",
  "attributes": {
    "matricula": "1042"
  }
}`}</pre>
        <p>
          <code>enabled</code> e <code>attributes</code> são opcionais. <code>enabled</code> vale verdadeiro se faltar. Em{" "}
          <code>attributes</code>, a chave é o nome técnico do campo criado em Campos. Se o usuário já existir, nome, e-mail, senha, o grupo e os
          campos enviados são atualizados. O grupo anterior é substituído. Administradores do realm não podem ser alterados por esta API.
        </p>
      </Step>

      <Step number="6" title="Se não funcionar, confira nesta ordem">
        <ul>
          <li>A Redirect URI do outro sistema é igual à cadastrada no cliente, inclusive http ou https e a barra no final.</li>
          <li>A origem do outro sistema está em URLs permitidas. Sem isso, o login é recusado.</li>
          <li>O Client ID foi copiado da tela do cliente, sem espaço antes ou depois.</li>
          <li>O Segredo foi copiado inteiro. Se marcou cliente público, o campo de segredo fica vazio.</li>
          <li>O cliente está ativo e a opção Authorization code flow está ligada, na tela do cliente.</li>
          <li>O usuário que está testando existe neste realm e está ativo.</li>
        </ul>
      </Step>

      <Step number="7" title="Cole este .env no outro sistema">
        <p>Copie o bloco, cole no arquivo .env e troque só o Client ID e o Segredo pelos valores da tela do cliente.</p>
        <pre className="guide-env">{`AUTH_ISSUER=${issuer}
AUTH_AUTHORIZATION_URL=${base}/auth
AUTH_TOKEN_URL=${base}/token
AUTH_USERINFO_URL=${base}/userinfo
AUTH_LOGOUT_URL=${base}/logout
AUTH_JWKS_URL=${base}/certs
AUTH_CLIENT_ID=COLE_O_CLIENT_ID
AUTH_CLIENT_SECRET=COLE_O_SEGREDO
AUTH_REDIRECT_URI=COLE_A_MESMA_REDIRECT_URI
AUTH_ALLOWED_URL=COLE_A_MESMA_URL_PERMITIDA
AUTH_SCOPES=openid profile email
AUTH_GROUPS_URL=${issuer}/api/groups
AUTH_USERS_URL=${issuer}/api/users`}</pre>
      </Step>
      </div>
    </>
  );
}
