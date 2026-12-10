# Bússola de Fluxo Urbano · Roteiro de palco do SR2

Versão de 08/12/2026. Ensaio de **8 minutos**, incluindo a sequência de processos de **40 segundos**. Pedro conduz a abertura e o fechamento; Guilherme apresenta custos, maturidade, técnica e limites. A divisão é uma proposta de ensaio, ajustável ao grupo.

[Apresentação em HTML](./index.html) · [Modo leve](./index.html?leve=1)

## Operação

- Setas, Page Up/Page Down ou espaço: navegar. As estações no rodapé também são botões.
- **F**: tela cheia. **N**: notas do apresentador. **H**: mostrar ou ocultar as placas de texto.
- A quarta tela contém cinco etapas de 8 segundos, com reproduzir/pausar, reiniciar, progresso e seleção de etapa. Ao sair da tela, o relógio para. Ao retornar, começa do início.
- Com preferência do sistema por movimento reduzido, a sequência abre pausada; os cinco diagramas continuam acessíveis pelos botões. O modo leve também mantém seus alvos parados nessa preferência.
- **Modo leve** é uma escolha explícita: preserva as 14 telas e os diagramas, usando um esquema 2D animado no lugar da cena WebGL. Não representa uma fotografia ou planta topográfica da praça. O endereço com `?leve=1` dispensa Three.js e os modelos 3D; as imagens locais precisam acompanhar o HTML.
- O QR inicial e final leva ao Google Sites. Abra o link antes da apresentação para verificar a versão publicada. O HTML local e o site são entregas distintas.
- Na fala técnica, mostrar somente a montagem efetivamente preparada e funcionando. A versão de LEDs e a de servo são alternativas: compartilham pinos de saída e não devem ser descritas como conectadas simultaneamente.

## Sequência de palco

### 01. Gancho · 0:00–0:25

Pedro · 25 s. Imagine chegar aqui sozinho às onze da noite. Você conhece os caminhos, mas não enxerga o movimento depois de cada curva. Qual escolheria? A nossa pergunta é: como tornar essa informação visível no momento da decisão? O QR abre o site do projeto. A praça e as passagens da cena são uma representação conceitual, não uma instalação ou medição ao vivo.

### 02. Grupo e projeto · 0:25–0:45

Pedro · 20 s. Somos o Grupo 12: oito estudantes de Computação e Design. A Bússola de Fluxo Urbano é uma indicação física de movimento para quem está a pé. A maquete permite demonstrar a cadeia de leitura, processamento e resposta; o estudo urbano investiga a aplicação em escala real.

### 03. Necessidade · 0:45–1:15

Pedro · 30 s. Na pesquisa de campo do grupo, por volta das 23 h, iluminação e visibilidade de movimento eram informações diferentes. É possível ver o chão sem saber se há passagem depois da curva. O recorte é apoiar essa decisão. Movimento não significa garantia de segurança; nossa proposta comunica uso recente do espaço, sem classificar uma rota como segura.

### 04. Construção da ideia · 1:15–1:55

Pedro · 40 s. 0–6 s: pesquisa e Praça San Martin. 6–11 s: Team Canvas e 6-3-5. 11–17 s: matriz de impacto e esforço. 17–23,67 s: Ivy, Guarddy, LidEye e Totem Compass. 23,67–25,42 s: Hi-Link LD6001C, radar serial de 60 GHz para passagem coberta. 25,42–28 s: rosa dos ventos de Cícero Dias, sombrinha do frevo e logo da ARIES convergem no mostrador. 28–40 s: modelagem da maquete, resposta do ponteiro, cabos e vinil com início na bússola e rotas A, B e C. A aplicação do radar em rua aberta precisa de validação.

### 05. Possíveis soluções · 1:55–2:25

Pedro · 30 s. Na ideação apareceram mapas, alertas, sensores e totens. O benchmark reuniu Ivy, Totem Compass, Guarddy e LidEye. Para a Bússola, escolhemos uma informação acessível no próprio espaço: sem cadastro, consulta ao telefone ou pareamento. A sinalização física ganha uma resposta que pode mudar com a leitura. Isso descreve nossa escolha de interação, não uma alegação de novidade mundial.

### 06. A solução · 2:25–2:55

Pedro · 30 s. A Bússola transforma as leituras de rotas em indicação. Na maquete, a passagem da placa comanda o indicador imediatamente. Na proposta urbana, comparamos passagens recentes em uma janela comum. Os números desta cena são simulados. O indicador não reconhece a identidade de quem passou e não declara uma rota segura. Guilherme vai abrir a lógica dessa resposta.

### 07. Custo · 2:55–3:30

Guilherme · 35 s. O ponto urbano completo de três vias com mostrador mantém a estimativa de R$ 9 a 20,3 mil. Em passagens cobertas com infraestrutura existente, a rede de telemetria usa um radar por passagem. Dez passagens com dois gateways custariam R$ 28,1 a 63 mil com integração inicial. Cem passagens com oito gateways, R$ 125 a 264 mil e R$ 2,07 a 6,09 mil por mês. Quinhentas passagens com trinta gateways, R$ 537 mil a 1,12 milhão e R$ 7,97 a 23,96 mil por mês. São cenários de engenharia. A vistoria define locais e cobertura.

### 08. Maturidade MVP · 3:30–4:00

Guilherme · 30 s. Olhamos a maturidade do MVP em cinco dimensões: time, problema, tecnologia, usuário e escala. Há projeto físico e código, um problema recortado e uma cadeia técnica demonstrável. Compreensão do mostrador e aplicação urbana ainda exigem evidência de uso. Esses cinco pontos organizam nossa análise; não são uma certificação nem uma rubrica oficial do SR2. A demonstração física só deve ser afirmada para o que efetivamente funcionar em bancada.

### 09. Arduino · 4:00–4:50

Guilherme · 50 s. A placa de MDF representa uma passagem. Os três ultrassons têm o mesmo ciclo de aproximadamente 60,3 ms e os disparos são intercalados. O comando é atualizado assim que o eco muda o estado. Uma rota ocupada move o ponteiro para A, B ou C. Com duas ou três, ele vai ao neutro de 15°. Na MostraTec, o power bank alimenta a UNO pelo USB e o servo pela segunda porta, com GND comum. O SG90 é o único atuador. A variante com LEDs usa a mesma leitura. A resposta mecânica e os ecos cruzados precisam de ensaio físico.

### 10. Escolha do sensor · 4:50–5:30

Guilherme · 40 s. O HC-SR04 mede distância e atende à maquete, mas não reconhece pessoas. O RCWL-0516 sinaliza movimento em uma saída binária; trocar ultrassom por esse Doppler simples não resolve a classificação. O estudo mmWave FMCW trabalha com distância, velocidade e ângulo, permitindo estudar pontos e trajetórias com algoritmos. A fotografia mostra a placa de avaliação AOPEVM. A BOOST é outra placa de avaliação; a WMOD é uma possibilidade de integração. Radar em estudo; mmWave mais cotado, não é decisão. Fotos reais: HC-SR04 e RCWL por Suyash Dwivedi, CC BY-SA 4.0; AOPEVM © Texas Instruments. Créditos e links no roteiro.

### 11. Três zonas · 5:30–6:05

Guilherme · 35 s. Cada rota tem uma região de interesse: A junto à curva esquerda, B no trecho central e C junto à curva direita. A proposta é separar as passagens por zona antes de comparar o movimento. Posição, orientação e alcance compõem a instalação. Os volumes mostrados são conceituais, não resultados de cobertura medidos. Na maquete os anteparos organizam os canais; essa solução não prova por si só o comportamento acústico de qualquer instalação.

### 12. Leitura sem câmera · 6:05–6:50

Guilherme · 45 s. Para orientar quem está a pé basta saber quantas passagens recentes houve em cada direção. O Hi-Link LD6001C trabalha em 60–64 GHz e conta entradas e saídas em passagem sob teto, inclusive no escuro. Ele envia pela serial e permite transmitir totais com poucos dados e sem capturar imagens. A LidEye usa câmeras e IA para vigilância com contexto visual e alertas, outro tipo de serviço. A oferta consultada para esse radar é de módulo para integração. Nossa oportunidade é entregar a contagem calibrada e conectada à rede municipal. Calçada aberta tem requisitos próprios de alcance, proteção e ensaio.

### 13. Limitações · 6:50–7:35

Guilherme · 45 s. A maquete responde a alvos controlados; a aplicação urbana enfrenta pessoas juntas, animais, oclusão, intempéries e manutenção. São camadas diferentes de problema. Para o usuário, também precisamos verificar se o mostrador é compreendido sem uma explicação prévia. A evidência atual sustenta o estudo e a demonstração da cadeia, não uma implantação validada. A informação de movimento complementa a decisão e não garante segurança.

### 14. Encerramento · 7:35–8:00

Pedro · 25 s. A Bússola de Fluxo Urbano apresenta uma informação de movimento no lugar onde a escolha acontece. A maquete torna visível a ligação entre passagem e resposta. O estudo de sensores delimita o que muda ao levar essa função para a rua. Somos o Grupo 12. No QR estão o processo e os materiais do projeto. Obrigado.

## Marcação da sequência de processos · 40 s

| Tempo | Diagrama | O que a fala sustenta |
|---|---|---|
| 0–8 s | Desk Research → Máquina do Tempo → Problema Cabeludo | Fontes secundárias, perspectivas temporais e recorte da vulnerabilidade urbana noturna. |
| 8–16 s | Team Canvas → 6-3-5 adaptado | Alinhamento do grupo e construção coletiva remota das ideias. |
| 16–24 s | Matriz de impacto e esforço | Sensores e iluminação constam entre quick wins; Bússola da Rota Segura entre alto impacto e alto esforço. A posição é qualitativa, sem notas numéricas inventadas. |
| 24–32 s | Benchmark | Ivy, Totem Compass e Guarddy são referências registradas. O diagrama não atribui funções ou notas não verificadas às empresas. |
| 32–40 s | Modelagem prática | Encadeamento sensor → Arduino → indicação física da Bússola de Fluxo Urbano. |

Os diagramas são SVGs editáveis e também estão incorporados no HTML. Não são screenshots dos templates do SR1. A sequência resume o processo; não substitui a documentação detalhada das decisões.

## Precisão técnica para perguntas

- A base da maquete é de **600 × 400 mm**, em MDF de **3 mm**. O cenário urbano é outra escala de explicação.
- Os **HC-SR04 ficam restritos à maquete**. Medem distância ao alvo; não identificam uma pessoa nem a direção do deslocamento com um único sensor por rota.
- A placa de MDF é um alvo controlado de passagem. Sua função é permitir uma demonstração repetível da leitura e da resposta; não deve ser apresentada como uma pessoa reconhecida eletronicamente.
- Cada canal amostra a cada 60,3 ms e atualiza a indicação ao confirmar o eco. Duas ou três presenças levam ao neutro de 15°.
- A: TRIG D2/ECHO D3; B: D4/D5; C: D6/D7. Servo D9, 5 V na segunda saída do power bank e **GND comum**. Ângulos de referência: **40°, 90°, 140°**; conferir montagem mecânica do horn e do ponteiro.
- Alternativa sem motor: LEDs **D9/D10/D11**, cada um com resistor de **300 Ω**. Alimentação USB por power bank; o computador não precisa executar a lógica.
- Anteparos organizam os canais da maquete. Sua presença não constitui prova universal de isolamento acústico. Para uma demonstração física, usar os resultados de ensaios realmente realizados, sem transformar a simulação de três sensores em comprovação de bancada.
- RCWL-0516 entrega detecção simples de movimento por saída binária; não fornece, por si, classificação humana ou trajetória espacial.
- Radar mmWave FMCW é o estudo mais cotado para escala real. A AOPEVM e a BOOST são placas de avaliação distintas. A WMOD é uma referência de integração. Distância, velocidade e ângulo são entradas para processamento; reconhecer pessoas exige algoritmo e avaliação específica.
- A animação de classificação humana/não humana é conceitual. Não mede a praça, não reproduz um experimento do grupo e não comprova a robustez da demo do fabricante em ambiente externo.
- Informação de movimento não garante segurança. Evitar afirmar prevenção de crimes, identificação de indivíduos ou implantação já realizada.

## Custos de referência

| Item adicional ao kit | Referência |
|---|---:|
| 2 HC-SR04, a R$ 9,40 | R$ 18,80 |
| Pacote de jumpers | R$ 11,90 |
| Subtotal da eletrônica sem motor | **R$ 30,70** |
| Alimentação externa de 5 V com adaptador P4 para opção com servo | R$ 53,80 |
| Subtotal da opção com servo | **R$ 84,50** |
| MDF, referência separada | R$ 15,98 |
| IWRL6432BOOST, placa de avaliação | **US$ 193,75** |

Referências registradas em 18/10 e 05–06/12/2026. Os subtotais não incluem frete, acabamento, consumíveis ou unidade urbana pronta. O kit já fornecido não recebe preço inventado. Três placas de US$ 193,75 somariam US$ 581,25 apenas em placas; isso não constitui um orçamento da implantação. Energia, carenagem, instalação, comunicação, manutenção e tributos exigem cotação própria.

## Fontes e créditos

### Processo e requisitos

- Registros locais do SR1: `outputs/site-grupo12/sr1/semana-01.html` a `semana-06.html`. A semana 1 é formação e organização; pesquisa e métodos começam nas etapas posteriores.
- [Desk Research](https://www.figma.com/board/u2qeztkfECXUU0ORyeyEGS/Desk-Research-Grupo-12)
- [Máquina do Tempo](https://www.figma.com/board/2gnA5W6O80Kn114pTnP4i3/)
- [Problema Cabeludo](https://www.figma.com/board/1pRImZQpkPCwQ9l2SRnxZU/)
- [Team Canvas](https://www.figma.com/board/4VXt6tqbed7PUQZDidllrW/)
- [Método 6-3-5](https://www.figma.com/board/roqsO6Lva1rhclfDIWuRb0/)
- [Matriz de impacto e esforço](https://www.figma.com/board/nvpu3cJh5MRTfEirpfVbQb/)
- [Benchmark](https://www.figma.com/board/LQLYArsDdY9vdmekq2i9P3/Benchmark---GRUPO-12)
- [Modelagem prática](https://www.figma.com/board/sjZj0KSaXpYTtR2kYU3ZDM/)
- [Exigências oficiais do SR2](https://sites.google.com/cesar.school/projeto1ccdsg261/processo/sr2): síntese da pesquisa e evolução; demonstração prática com Arduino; documentação no Google Sites e GitHub; instruções de execução/reprodução; vídeo que esclareça conceito e interação. As cinco dimensões de maturidade do deck são uma organização narrativa, não a rubrica oficial.
- Decisões consolidadas: Obsidian, `00 Contexto/Decisoes atuais.md`, `03 Estado e entregas/Exigencias oficiais SR2.md` e `04 Claude - tecnica e movimentos/Linha do tempo, decisoes e licoes (Claude).md`. São fontes de preparação, não conteúdo para projetar ao público.

### Fotografias dos sensores e documentação técnica

- **HC-SR04**: Suyash Dwivedi, [HC SR04 Ultrasonic Module](https://commons.wikimedia.org/wiki/File:HC_SR04_Ultrasonic_Module.jpg), licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fotografia copiada sem alteração; ajuste de enquadramento feito apenas por `object-fit: contain`. [Ficha HC-SR04](https://digsys.upc.edu/csd/units/TIMER/HC_SR04_Ultrasonic.pdf).
- **RCWL-0516**: Suyash Dwivedi, [RCWL-0516 Microwave Radar Sensor module (1)](https://commons.wikimedia.org/wiki/File:RCWL-0516_Microwave_Radar_Sensor_module_(1).jpg), licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fotografia copiada sem alteração. [Documentação experimental do módulo](https://github.com/jdesbonnet/RCWL-0516).
- **IWRL6432AOPEVM**: fotografia oficial © Texas Instruments, [página da placa](https://www.ti.com/tool/IWRL6432AOPEVM). Uso de referência técnica; a licença da TI não é equiparada à Creative Commons das outras fotos.
- [IWRL6432BOOST](https://www.ti.com/tool/IWRL6432BOOST), [guia SWRU620](https://www.ti.com/lit/pdf/swru620), [IWRL6432WMOD](https://www.ti.com/product/IWRL6432WMOD).
- Inventário e histórico da pesquisa: `outputs/pesquisa-sr2-doppler/SENSORES.md`. A classificação humana/não humana deve ser atribuída ao estudo/demo do fabricante, não a um teste físico do grupo.

## Antes de apresentar

1. Abrir o deck no notebook que será utilizado e conferir todas as 14 telas, inclusive as fotos e o QR.
2. Ensaiar a quarta tela inteira: cinco etapas de 8 s, pausa e reinício. O cronômetro da fala já inclui seus 40 s.
3. Preparar a demonstração Arduino efetivamente disponível; não executar uma versão de servo com alimentação inadequada.
4. Conferir o site e os materiais publicados separadamente. Esta revisão local não afirma publicação externa nem comprova ensaio físico.

[Fontes do motion de 40 s](assets/processo-cinematico/Fontes-SR2-Blender.md)

[Custos e estrutura da rede IoT](https://github.com/guilhermeabaoliveira/bussola-fluxo-urbano/blob/main/docs/Rede-IoT-Recife.md)
