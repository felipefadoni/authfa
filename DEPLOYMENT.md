# URL pública do AuthFA

No Easypanel, configure esta variável no ambiente do serviço AuthFA:

```dotenv
AUTHFA_PUBLIC_URL=https://production-authfa.8inxjh.easypanel.host
```

Faça um novo deploy com o código atualizado. A variável é lida no servidor em tempo de execução; alterações posteriores exigem reiniciar o serviço, mas não recompilar a imagem.

## Comportamento

- Quando preenchida, `AUTHFA_PUBLIC_URL` tem prioridade sobre o domínio da requisição e os cabeçalhos do proxy.
- Informe apenas a origem HTTP/HTTPS (protocolo, domínio e porta opcional), sem credenciais, caminho, parâmetros ou fragmento. A barra final é opcional.
- Uma configuração inválida gera erro, em vez de usar silenciosamente outra origem.
- Quando ausente ou vazia, o AuthFA mantém a detecção por `x-forwarded-host` e `x-forwarded-proto`, com a origem da requisição como alternativa. Em desenvolvimento local, deixe a variável ausente ou vazia.

A origem é usada no retorno do login OAuth, no logout OIDC, nos endpoints de descoberta e no `issuer` usado na emissão e validação de tokens. Ela não altera os redirecionamentos próprios da área de conta, que ainda usam a URL da requisição.

## Aplicação cliente

`AUTHFA_PUBLIC_URL` não substitui o `redirect_uri` enviado pela aplicação cliente. Configure o callback público na aplicação cliente e cadastre exatamente a mesma URL nas URIs permitidas do cliente no AuthFA. Um callback em `localhost` só deve permanecer quando a aplicação cliente estiver rodando localmente.

Para o realm `wisepath`, a configuração acima produz este issuer:

```text
https://production-authfa.8inxjh.easypanel.host/realms/wisepath
```

O documento de descoberta fica disponível em:

```text
https://production-authfa.8inxjh.easypanel.host/realms/wisepath/openid-configuration
```

Confira se o issuer esperado pela aplicação cliente corresponde ao publicado pelo AuthFA. Se a origem anterior era diferente, tokens emitidos com o issuer antigo podem deixar de ser aceitos; autentique novamente após a mudança.
