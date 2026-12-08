# Histórico de versões

## Narrativa SR2 e distribuição dos radares — 07/12/2026

- Pitch reorganizado conforme a pauta: gancho, grupo e projeto, necessidade, alternativas, custo, maturidade, técnica, limitações e encerramento.
- Roteiro de palco separado, com duração de referência de oito minutos; textos da tela reduzidos e encerramento ligado à pergunta inicial.
- Distribuição conceitual dos radares nas curvas esquerda/direita e no trecho central, com zonas, trajetórias e chamadas ancoradas nos respectivos pontos.
- Plano dedicado de câmera para os três radares. Valores e classificação continuam identificados como estudo e simulação.
- Treze slides revisados em 1280 × 720 e 375 × 812; cartões de custo e encerramento ajustados para caber sem rolagem.

## Refino visual e de montagem — 07/12/2026

- Mostrador padronizado com a arte da colagem; posições A à esquerda, B no alto e C à direita no render do SR2, com o ponteiro alinhado ao mostrador.
- Vistas MDF e MDF com colagens separadas da elétrica, que permanece disponível no Atlas técnico. Geometria e dimensões preservadas.
- Iluminação do Atlas ajustada para recuperar contraste; cena urbana com totem na calçada, vegetação instanciada e menor custo de renderização ao vivo.
- Inicialização do SR2 desenha a cena antes de liberar o primeiro slide; falhas apresentam aviso e opção de recarregar.
- Montagens sem motor apresentam seu diferencial no início, com diagramas vetoriais ampliáveis e capturas originais preservadas. Programa em flash e contagens voláteis em RAM explicitados, sem alterar os sketches.
- Verificações estáticas e inspeções locais das vistas realizadas. Não representam ensaio físico nem garantia de desempenho no notebook da apresentação.

## Revisão de 07/12/2026

- Duas montagens adicionais em `arduino-ide/BussolaSemMotor/`: três sensores com LEDs no lugar do servo (A=D9, B=D10, C=D11) e a mesma montagem rodando sem computador (power bank ou pilhas).
- Cada uma no padrão das práticas existentes: sketch .ino, guia, PDF de código e montagem, vista de montagem, mapa de ligações, captura do Tinkercad, link do circuito e lista de materiais.
- Circuitos montados em cópias no Tinkercad, compilados e simulados com `MODO_MAQUETE`; o circuito de 18/11 e a montagem com servo foram preservados.
- Seções novas no portal e no README, com código copiável sincronizado pelo `atualizar-codigo-na-documentacao.py`.

## Revisão de 02/12/2026

- Acesso direto às montagens Arduino no portal, na apresentação e no README.
- Capturas do Tinkercad, mapas de ligações, sketches copiáveis e downloads para as duas práticas.
- PNGs exportados do Tinkercad e esquemas vetoriais ampliáveis com as ligações organizadas por rota.
- Acesso direto aos sketches C++ e identificação do pacote offline do Atlas como arquivo gerado.

## Revisão de 24/11/2026

- Atlas de anatomia da montagem MDF (`atlas-mdf/`): auxílio à identificação, orientação, encaixe e colagem das 46 peças de MDF 3 mm (B01–B03, R01–R06, T01–T08, C01–C09) sobre o GLB original da maquete, sem duplicar nem redesenhar o modelo.
- Associação automática por dimensões mantida como conferência; R05/R06 unidos na vista explodida e alvos móveis preservados.
- Botão Montagem MDF no Atlas 3D e card correspondente no portal. Funcionalidades existentes preservadas.

## Revisão de 18/11/2026

- Equipe apresentada em tabela com os oito integrantes, perfis GitHub e e-mails institucionais fornecidos.
- README com pinagem resumida e acesso às duas práticas; índice documental organizado por finalidade.

- HC-SR04 de quatro pinos identificado pelas fotos do componente testado.
- Funcionamento de uma unidade registrado como relato do grupo; integração completa permanece pendente.
- Trilhos do mapa de montagem nomeados por contato e concentrados na primeira metade.
- Índices individuais preparados para as duas práticas, com situação real dos circuitos online.
- Portfólio organizado com maquete 3D, blueprint, explainer, apresentação e documentação de uso.
- Firmware original preservado. Sem alteração da regra de contagem ou dos pinos.
