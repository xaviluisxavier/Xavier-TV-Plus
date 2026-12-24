# Xavier TV Plus 0.30

Versão de teste para Android TV a partir do Android 8.

## Reprodução

- A app volta a tentar a ligação com intervalos maiores em falhas temporárias prolongadas. As recusas de acesso mantêm um limite de tentativas.
- A comparação de TS e HLS considera também as interrupções durante a emissão. A recuperação do buffer usa a estimativa de largura de banda. Em HLS com várias qualidades, o leitor pode baixar temporariamente a resolução.
- O leitor tenta recuperar se detetar um desvio persistente entre o vídeo e o relógio de reprodução. Um erro de sincronização presente na fonte pode continuar visível.

## Navegação

- Em Definições → Mais → Ecrã inicial e navegação, escolhe as preferências de cada perfil. A prévia silenciosa de canais é opcional e utiliza uma ligação de vídeo.
- Em Filmes e Séries, prime INFO para consultar a ficha. A descrição, classificação e duração dependem do fornecedor.
- Em Mais → Jogos favoritos e alertas, escolhe até seis equipas por perfil. Com a app aberta, os avisos usam o calendário da ESPN, sem mostrar resultados. A cobertura depende da competição e da disponibilidade da ESPN.

## Instalação

[Descarregar XavierTV-0.30.apk](https://raw.githubusercontent.com/xaviluisxavier/Xavier-TV-Plus/main/XavierTV-0.30.apk)

SHA-256 `6a71058c872f0fc594aade22d8be896967faa1db904f0eb769ca0a5514b024e7`

<!-- xavier 30 XavierTV-0.30.apk 6a71058c872f0fc594aade22d8be896967faa1db904f0eb769ca0a5514b024e7 -->

Instala o APK sobre a versão anterior da Xavier TV Plus. A partir da 0.30, a app consulta este repositório, descarrega versões posteriores e verifica o ficheiro, o identificador, a versão e a assinatura antes de pedir a instalação ao Android. Podes desativar as consultas em Definições → Mais → Atualizações.

A aplicação não fornece canais nem contas. Usa apenas fontes autorizadas. Esta versão passou por testes automáticos e ainda precisa de validação prolongada em hardware real.
