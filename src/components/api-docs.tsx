"use client";

import { useState } from "react";

export type ApiDocEndpoint = {
  id: string;
  method: "GET" | "POST";
  path: string;
  title: string;
  summary: string;
  body?: string;
  response: string;
  notes: string[];
  errors: { status: string; meaning: string }[];
};

export function ApiDocs({
  realmName,
  groupsUrl,
  usersUrl,
}: {
  realmName: string;
  groupsUrl: string;
  usersUrl: string;
}) {
  const endpoints: ApiDocEndpoint[] = [
    {
      id: "groups",
      method: "GET",
      path: groupsUrl,
      title: "Listar grupos",
      summary: "Devolve os grupos deste realm. O outro sistema usa o id como perfil do usuário.",
      response: `{
  "groups": [
    {
      "id": "8c1d0a4e-3c2b-4f1a-9d77-1b2c3d4e5f60",
      "name": "operadores",
      "description": "Quem opera o sistema"
    }
  ]
}`,
      notes: [
        "Não recebe corpo. A autenticação vai no header Authorization.",
        "A lista é do realm inteiro, não só dos grupos criados por este cliente.",
        "Guarde o id. É ele que entra no cadastro do usuário, no campo groupId.",
      ],
      errors: [
        { status: "401", meaning: "Basic Auth ausente, cliente inválido, inativo, público ou segredo errado." },
        { status: "403", meaning: "O header Host não está nas URLs permitidas deste cliente." },
        { status: "404", meaning: "O realm da URL não existe." },
      ],
    },
    {
      id: "users",
      method: "POST",
      path: usersUrl,
      title: "Cadastrar usuário",
      summary: "Cria o usuário neste realm. Se o username já existir, atualiza e-mail, nome, senha e o grupo.",
      body: `{
  "username": "maria",
  "email": "maria@exemplo.com",
  "firstName": "Maria",
  "lastName": "Souza",
  "password": "uma-senha-de-8",
  "groupId": "8c1d0a4e-3c2b-4f1a-9d77-1b2c3d4e5f60",
  "enabled": true,
  "attributes": {
    "matricula": "1042"
  }
}`,
      response: `{
  "id": "1f2e3d4c-5b6a-7980-abcd-ef1234567890",
  "username": "maria",
  "email": "maria@exemplo.com",
  "firstName": "Maria",
  "lastName": "Souza",
  "enabled": true,
  "created": true,
  "attributes": {
    "matricula": "1042"
  },
  "group": {
    "id": "8c1d0a4e-3c2b-4f1a-9d77-1b2c3d4e5f60",
    "name": "operadores"
  }
}`,
      notes: [
        "enabled é opcional. Se faltar, a conta nasce ativa.",
        "attributes é opcional. A chave é o nome técnico de um campo do realm e o valor vai no token e no userinfo, no mesmo nível do e-mail.",
        "Campo obrigatório sem valor, nome desconhecido ou valor acima de 500 caracteres devolve 400.",
        "Na atualização, só os campos enviados em attributes mudam. Os outros ficam como estão.",
        "username aceita letras, números, ponto, _ e -, de 2 a 64 caracteres. A senha precisa de 8 a 128.",
        "Na atualização, created volta false e o status é 200. Na criação, o status é 201.",
        "O grupo anterior do usuário é substituído pelo groupId enviado. Papéis não mudam nesta chamada.",
        "Usuário com papel admin ou realm-admin não pode ser alterado por esta API.",
      ],
      errors: [
        { status: "400", meaning: "JSON inválido, campo fora do formato, campo personalizado desconhecido ou grupo inexistente neste realm." },
        { status: "401", meaning: "Basic Auth ausente, cliente inválido, inativo, público ou segredo errado." },
        { status: "403", meaning: "O header Host não está nas URLs permitidas deste cliente." },
        { status: "404", meaning: "O realm da URL não existe." },
        { status: "409", meaning: "O usuário é administrador do realm e não pode ser alterado por um cliente." },
      ],
    },
  ];
  const [selectedId, setSelectedId] = useState(endpoints[0]?.id ?? "groups");
  const selected = endpoints.find((endpoint) => endpoint.id === selectedId) ?? endpoints[0];

  if (!selected) return null;

  const curl = selected.method === "GET"
    ? `curl -u CLIENT_ID:SEGREDO \\\n  -H "Host: URL_PERMITIDA_SEM_CAMINHO" \\\n  ${selected.path}`
    : `curl -u CLIENT_ID:SEGREDO \\\n  -H "Host: URL_PERMITIDA_SEM_CAMINHO" \\\n  -H "Content-Type: application/json" \\\n  -d '{"username":"maria","email":"maria@exemplo.com","firstName":"Maria","lastName":"Souza","password":"uma-senha-de-8","groupId":"ID_DO_GRUPO","attributes":{"matricula":"1042"}}' \\\n  ${selected.path}`;

  return (
    <div className="api-docs">
      <p className="lede">
        O outro sistema cadastra pessoas no realm <strong>{realmName}</strong> com o Client ID e o Segredo do cliente. Cliente público não usa
        estes endereços.
      </p>
      <div className="api-layout">
        <div className="api-tabs" role="tablist" aria-orientation="vertical" aria-label="Endpoints">
          {endpoints.map((endpoint) => {
            const active = endpoint.id === selected.id;
            return (
              <button
                key={endpoint.id}
                type="button"
                role="tab"
                id={`api-tab-${endpoint.id}`}
                aria-selected={active}
                aria-controls={`api-panel-${endpoint.id}`}
                className={active ? "active" : undefined}
                onClick={() => setSelectedId(endpoint.id)}
              >
                <span className={`api-method api-method-${endpoint.method.toLowerCase()}`}>{endpoint.method}</span>
                <span>
                  <strong>{endpoint.title}</strong>
                  <small>{endpoint.path.replace(/^https?:\/\/[^/]+/, "")}</small>
                </span>
              </button>
            );
          })}
        </div>
        <article
          className="api-panel"
          role="tabpanel"
          id={`api-panel-${selected.id}`}
          aria-labelledby={`api-tab-${selected.id}`}
        >
          <header className="api-endpoint">
            <span className={`api-method api-method-${selected.method.toLowerCase()}`}>{selected.method}</span>
            <code>{selected.path}</code>
          </header>
          <p>{selected.summary}</p>
          <section>
            <h2>Autenticação</h2>
            <p>
              Envie <code>Authorization: Basic</code> com <code>client id:segredo</code> em base64. O header <code>Host</code> precisa ser uma
              URL permitida desse cliente, sem caminho. Exemplo: se a URL cadastrada é <code>http://localhost:3000</code>, o Host é{" "}
              <code>localhost:3000</code>.
            </p>
          </section>
          {selected.body ? (
            <section>
              <h2>Corpo</h2>
              <pre className="guide-env">{selected.body}</pre>
            </section>
          ) : null}
          <section>
            <h2>Resposta</h2>
            <pre className="guide-env">{selected.response}</pre>
          </section>
          <section>
            <h2>Como funciona</h2>
            <ul>
              {selected.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Erros</h2>
            <div className="guide-table">
              {selected.errors.map((error) => (
                <div className="guide-row" key={error.status}>
                  <div>
                    <strong>{error.status}</strong>
                  </div>
                  <span>{error.meaning}</span>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2>Exemplo</h2>
            <pre className="guide-env">{curl}</pre>
          </section>
        </article>
      </div>
    </div>
  );
}
