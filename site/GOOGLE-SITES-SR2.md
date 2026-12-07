# Google Sites do Grupo 12 · passo a passo para o SR2

O QR Code do deck leva a `sites.google.com/cesar.school/projetos-1-grupo-12/`. Hoje essa página inicial mostra os slides do SR1. Siga os passos abaixo para que ela abra direto na apresentação do SR2, com o mesmo visual do Atlas 3D, da Montagem MDF e das Colagens.

A apresentação do SR2 já está no ar em `https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/sr2/` (commit 7661852). O resto do site ainda não foi enviado. Editar o Sites exige o seu login.

## 1. Publicar o site do repositório (GitHub Pages)

Os blocos do Sites carregam páginas de `guilhermeabaoliveira.github.io/bussola-fluxo-urbano/`. Por isso, envie esta pasta para o GitHub antes de mexer no Sites:

- `sr2/`: a apresentação do SR2 em página web. **Já publicada.**
- `atlas-3d/`, `atlas-mdf/`, `colagens-personalizadas/` e `atlas-touch.mjs`: o redesign, os controles de toque, as quatro montagens, o botão "Colagem impressa" e a remoção dos preços.
- `site/assets/maquete-colagem/`: os 24 quadros da maquete com a colagem impressa, usados pelos blocos do Sites.

Depois do envio, espere 1 ou 2 minutos e abra `https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/atlas-3d/?colagem=1` para conferir.

## 2. Página inicial: SR2 no topo, SR1 levado para a aba SR1

1. No editor do Sites, abra a página **Início**.
2. **Não apague o SR1.** Clique no bloco dos slides do SR1, copie-o (Ctrl+C, ou anote o link/código dele em **Editar**) e só depois remova-o da página inicial. Abra a aba **SR1**, vá até o fim e cole o bloco lá (Ctrl+V, ou **Inserir → Incorporar** com o mesmo link/código). Logo acima dele, adicione uma caixa de texto com o título **SR1: apresentação**. Confira que os slides do SR1 abrem na aba SR1 antes de seguir.
3. Vá em **Inserir → Incorporar → Incorporar código**.
4. Abra `site/inicio/index.html` em um editor de texto (Bloco de Notas ou VS Code), não no navegador. Copie tudo com Ctrl+A e Ctrl+C, e cole no Sites.
5. Clique em **Avançar** e depois em **Inserir**.
6. Puxe a alça inferior do bloco até cerca de **1800 px** de altura no computador, para não sobrar barra de rolagem interna.
7. Arraste o bloco para o topo da página, logo abaixo do cabeçalho.

O bloco mostra a apresentação do SR2 em 16:9, com um botão para abri-la em tela cheia. Depois vem a maquete com a colagem impressa, que gira conforme a página rola (são quadros reais do modelo 3D com as colagens), e as três partes: Atlas 3D (verde), Montagem MDF (azul) e Colagens (lilás). A rolagem é sempre da página: o bloco só observa quanto já passou pela tela e nunca segura o dedo.

Se preferir só a apresentação, sem os cartões, use **Inserir → Incorporar → Por URL** e cole `https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/sr2/`.

## 3. Aba SR2 (Explore o protótipo)

1. Abra a aba do SR2, clique no bloco incorporado atual e escolha **Editar código**.
2. Troque todo o conteúdo pelo de `site/sr2/index.html`.
3. Altura sugerida: cerca de **2200 px** no computador.

O conteúdo é o mesmo de antes, agora como um índice corrido (sem grade de cartões). Entraram a Apresentação do SR2, a Montagem MDF e as Colagens. A imagem da maquete é um quadro real do modelo com a colagem impressa, e a prévia 3D abre o Atlas já com a colagem (`?colagem=1`). Ela funciona dentro do Sites no computador. No celular, ela vira uma imagem com o botão “Abrir o Atlas 3D”, para não prender a rolagem.

## 4. Tema do Sites, para combinar com o resto

Vá em **Temas → Personalizar** (ou crie um tema):

- Cor principal: `#0b0f10` (noite).
- Fundo das seções escuras: `#0b0f10`. Nas seções claras use `#f2efe6` (papel), com texto em `#131617`.
- Cores de destaque, se o tema permitir mais de uma: `#3ed68c` (rota A), `#58c4f6` (rota B), `#b992ff` (rota C).
- Fonte: o Sites não oferece a Archivo. Use a opção sem serifa mais pesada da lista nos títulos. Os blocos incorporados já carregam a Archivo sozinhos.

## 5. Rolagem no celular

O Sites coloca cada bloco incorporado numa moldura de altura fixa. Se o conteúdo passar da altura, aparece uma rolagem interna, e é ela que trava a rolagem da página. Para evitar isso:

- Ajuste a altura de cada bloco para mostrar o conteúdo inteiro.
- Confira na **Visualização → Celular** antes de publicar. Se aparecer barra interna, aumente a altura do bloco.
- Os modelos 3D não prendem mais o dedo. No celular, a página rola por cima da maquete, e só o botão **“Mexer na maquete”** libera girar com um dedo e aproximar com dois. **“Pronto, voltar a rolar”** devolve a rolagem, e isso também acontece sozinho quando a maquete sai da tela.

## 6. Publicar e conferir

1. Clique em **Publicar** no Sites.
2. Leia o QR Code do deck com o celular e confira se a página inicial já abre na apresentação do SR2.
3. Role a página inteira no iPhone e confirme que nenhum bloco trava a rolagem.
