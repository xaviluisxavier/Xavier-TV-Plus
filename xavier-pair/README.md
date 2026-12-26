# Xavier Pair

Serviço de emparelhamento da Xavier TV. Cada código dura três minutos. Confirma que a referência coincide nos dois ecrãs antes de enviar os dados.

## Cloudflare Workers Builds

- Importa o repositório no painel Workers & Pages.
- Nome do Worker `xavier-pair`, ramo `main`, diretório raiz `xavier-pair`.
- Deixa o comando de compilação vazio. Usa `npx wrangler deploy` para publicar.
- Usa Node.js 24. A configuração cria o Durable Object Room e o limitador de pedidos.
- Verifica se `/health` devolve `{"service":"xavier-pair-v1"}`. Depois confirma o emparelhamento com dados fictícios antes de usar uma conta real.

## Testes locais

Executa `npm ci` e `npm run dev`. Noutro terminal, executa `npm test`. Reinicia o servidor local ou espera um minuto antes de correr `node parallel.mjs`, para separar as quotas dos dois testes.

Nunca guardes credenciais, códigos de acesso ou chaves no repositório.
