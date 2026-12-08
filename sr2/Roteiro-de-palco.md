# Bússola de Fluxo Urbano · roteiro de palco SR2

Projetos I · CESAR School · Grupo 12

**Duração de referência: 8 minutos.** Pedro abre e encerra; Guilherme assume custo, maturidade e técnica. As pausas e a demonstração cabem nos tempos de cada bloco. Contagens e cena urbana são simuladas; a bancada é uma demonstração separada.

## Sequência e intenção

| Slide | Bloco | Apresentador | Tempo |
|---|---|---|---|
| 1 | Gancho | Pedro | 25 s |
| 2 | Grupo e projeto | Pedro | 25 s |
| 3 | Necessidade | Pedro | 35 s |
| 4 | Possíveis soluções | Pedro | 35 s |
| 5 | A solução | Pedro | 35 s |
| 6 | Custo | Guilherme | 45 s |
| 7 | Maturidade MVP | Guilherme | 40 s |
| 8 | Arduino | Guilherme | 55 s |
| 9 | Escolha do sensor | Guilherme | 35 s |
| 10 | Três zonas | Guilherme | 40 s |
| 11 | Leitura sem câmera | Guilherme | 40 s |
| 12 | Limitações | Guilherme | 50 s |
| 13 | Encerramento | Pedro | 20 s |

## Falas e condução

### 1. Gancho · Pedro · 25 s

Imagine chegar aqui sozinho às onze da noite. Você conhece três caminhos, mas não sabe o que está acontecendo depois de cada curva. [Pausa: deixe a cena avançar.] Você não está escolhendo só por onde andar. Está tentando escolher com uma informação que falta. E se essa esquina pudesse mostrar onde houve passagem de pessoas? É dessa pergunta que nasce a nossa Bússola.

### 2. Grupo e projeto · Pedro · 25 s

Somos o Grupo 12: oito estudantes de Computação e Design. Criamos a Bússola de Fluxo Urbano, uma indicação física para quem precisa decidir ali, na esquina. Ela transforma leituras de três rotas em uma direção no mostrador. A maquete que trouxemos demonstra essa cadeia com Arduino. A cena ao fundo mostra o conceito em escala urbana; as pessoas e contagens são simuladas.

### 3. Necessidade · Pedro · 35 s

Na nossa pesquisa de campo, por volta das 23h, estar numa rua iluminada não respondia à pergunta que importava: existe movimento por esse caminho? Um poste revela o chão. Ele não informa se alguém passou ali recentemente. E essa dúvida aparece justamente no ponto em que a pessoa precisa decidir. Não estamos dizendo que uma rota movimentada é segura, nem prometendo prevenir crimes. Estamos propondo tornar uma informação de uso do espaço visível naquele instante.

### 4. Possíveis soluções · Pedro · 35 s

Poderíamos colocar toda a resposta num aplicativo. Isso exigiria que a pessoa tivesse celular, conexão ou soubesse procurar a informação. Poderíamos instalar uma sinalização fixa, mas ela não responderia ao movimento do momento. Nosso benchmark reuniu Ivy, Totem Compass e Guarddy. O que buscamos para esta proposta é uma resposta coletiva, no próprio espaço público: chegar, olhar e compreender, sem cadastro ou pareamento. Essa é a escolha de interação do projeto, não uma afirmação de novidade mundial.

### 5. A solução · Pedro · 35 s

É por isso que a solução tem um ponteiro. Você não precisa aprender um painel: olha para a Bússola e reconhece a rota indicada. Cada canal representa um caminho. Na maquete, passar a placa pelo sensor muda o indicador na hora; podemos usar o servo ou três LEDs. Na proposta urbana, a indicação seria calculada pelas passagens recentes em cada zona. O ponteiro comunica uma leitura de movimento, não um julgamento sobre quem está no caminho. Agora o Guilherme vai mostrar o que existe por trás dessa resposta.

### 6. Custo · Guilherme · 45 s

Antes de falar de escala, precisamos saber o que estamos distribuindo e quanto isso custa. Para esta maquete, além do kit, a eletrônica estimada soma trinta reais e setenta centavos sem motor: dois sensores adicionais e um pacote de jumpers. Com a alimentação externa do servo, o subtotal chega a oitenta e quatro reais e cinquenta. MDF, acabamento e frete ficam à parte. Para a rua, temos uma referência de cento e noventa e três dólares e setenta e cinco centavos por placa de avaliação de radar. Isso não é o preço de um produto pronto. Caixa, energia, instalação e comunicação ainda precisam ser cotadas.

### 7. Maturidade MVP · Guilherme · 40 s

Se eu tivesse de defender este MVP diante de um gestor, olharia para cinco pontos. Primeiro, time: conseguimos reunir projeto físico, código e comunicação. Segundo, problema: a escolha de rota apareceu na pesquisa de campo. Terceiro, tecnologia: a maquete demonstra detecção, processamento e indicação. Quarto, usuário: precisamos verificar se alguém entende o mostrador e usa essa informação como imaginamos. Quinto, escala: conhecemos parte dos componentes, mas uma unidade urbana completa ainda não foi cotada nem validada. Esses cinco pontos mostram o estágio da ideia sem transformar hipótese em resultado.

### 8. Arduino · Guilherme · 55 s

Vamos abrir a resposta da maquete. O canal A usa os pinos dois e três; B, quatro e cinco; C, seis e sete. O HC-SR04 mede distância. Quando a placa cruza a faixa configurada, o código registra uma passagem. Com modo maquete ligado, essa passagem muda o indicador imediatamente. O servo recebe o sinal no pino nove e precisa de alimentação adequada com terra comum. Na versão sem motor, LEDs nos pinos nove, dez e onze representam as rotas. O Arduino executa o programa sozinho com power bank. Ele não roda IA: o programa está gravado, e as contagens desta versão são temporárias.

### 9. Escolha do sensor · Guilherme · 35 s

Foi aqui que encontramos o limite que mudou o estudo do projeto. Medir uma distância não significa reconhecer uma pessoa. O ultrassom responde a objetos; o módulo Doppler simples também não resolve sozinho a classificação. Para a escala real, estudamos um radar mmWave capaz de obter distância, velocidade e ângulo. As placas da Texas Instruments que aparecem aqui são referências de avaliação, não peças já instaladas na nossa maquete. O mmWave é o mais cotado, mas ainda não é uma decisão. A escolha depende do que conseguirmos comprovar no ambiente externo.

### 10. Três zonas · Guilherme · 40 s

Olhe para o cenário agora como uma instalação. Há uma zona de leitura junto à curva da esquerda, uma no trecho central e outra junto à curva da direita: A, B e C. A Bússola recebe o resultado separado dessas três zonas. O objetivo seria contar passagens de cada rota e comparar a mesma janela de tempo. Não estamos propondo espalhar um único campo de detecção indistinto pela praça. A posição, a orientação e os limites de leitura fazem parte da instalação. O que aparece na cena é a distribuição conceitual dos radares que estamos estudando.

### 11. Leitura sem câmera · Guilherme · 40 s

O interesse do radar está nesta outra forma de observar o ambiente. Ele transmite ondas e analisa os sinais refletidos. Distância, velocidade e ângulo ajudam a formar pontos e acompanhar trajetórias. Uma classificação embarcada pode investigar quais trajetórias correspondem a pessoas. A demonstração do fabricante usa essa abordagem; a animação aqui só torna a ideia visível. Não é uma leitura ao vivo, e ainda não testamos esse classificador na praça. Essa possibilidade mantém o estudo sem câmera, mas não elimina a necessidade de testar interferência, posicionamento, comportamento de animais e limites de operação.

### 12. Limitações · Guilherme · 50 s

Este é o limite que precisamos assumir com clareza. Na maquete, uma placa de MDF representa uma passagem. O ultrassom detecta essa aproximação, mas não sabe se o objeto é uma pessoa ou um animal. A maquete demonstra a cadeia de leitura e resposta, não resolve a classificação urbana. O radar é uma hipótese técnica mais adequada para investigar esse problema, não uma garantia pronta. Ainda precisam ser verificados o comportamento no ambiente externo, a separação das zonas, a interpretação do mostrador e o custo da instalação completa. A ideia mantém sua função; o que muda entre bancada e rua é o nível de evidência necessário.

### 13. Encerramento · Pedro · 20 s

Qual caminho você escolheria agora? A Bússola acrescenta uma informação à decisão. A maquete mostra a resposta; o estudo aponta a evolução. Somos o Grupo 12. Código, montagem e processo estão no site. Obrigado.

## Referências de apoio e limites das afirmações

- Problema e benchmark: pesquisa e Figma do Grupo 12, 18/10/2026. Não equivale a estudo representativo de toda a população.
- Maquete: sketches, esquemas e listas de materiais em `arduino-ide/`. Modo maquete demonstra resposta por passagem; não reproduz o ambiente acústico de uma instalação real.
- Custos: listas de materiais de 18/10 e 06/12/2026; radar IWRL6432BOOST na DigiKey, 05/12/2026. Valores de referência, sem frete. Não anunciar preço de venda da unidade urbana.
- Radar: documentação da Texas Instruments para IWRL6432 e demo Human vs. Non-Human Classification. Resultados publicados pelo fabricante não são resultados do grupo e dependem do cenário.
- Cena urbana: geometria ESIG/Recife3D2013 e OpenStreetMap, com elementos estilizados; representa uma hipótese de implantação na Praça General San Martin.

## Na tela e no palco

- Use o título como ponto de partida, não como frase para ler em voz alta. A fala explica o que o público está vendo.
- No slide 5, aponte o mostrador e os canais. No 8, mostre a maquete real se disponível. No 10, aponte esquerda, centro e direita. No 11, diferencie animação de dados medidos.
- Não dizer que o projeto previne crimes, que o ultrassom reconhece pessoas, que o classificador foi validado no parque ou que o preço de uma placa de avaliação é o preço do produto final.
- O bloco de limitações é técnico e específico. Não enfraquece a demonstração da maquete, mas delimita o que ela comprova.
