# Variante B · sem motor e sem computador (para o evento)

**Diferencial:** três HC-SR04 e três LEDs, com power bank no USB; dispensa computador durante a demonstração. O próprio Arduino executa o programa gravado e sinaliza partida e falhas. Não há IA, câmera ou nuvem nesta montagem.

**Armazenamento:** o sketch fica na memória flash e permanece após desligar. Leituras, contagens e rota atual ficam na RAM e reiniciam quando a placa desliga ou reinicia. Não existe gravação de histórico em EEPROM ou cartão no código atual.

Sketch: `B-sem-motor-sem-computador.ino`. Diagrama: `Vista-de-montagem.svg` e `Mapa-de-ligacoes.svg`. Materiais: `lista-de-materiais.csv`.

A fiação dos sensores e dos LEDs é **idêntica à da variante A** (veja `../A-sem-motor/GUIA.md`, passos 1 a 7). Mudam duas coisas: o programa, que ganha sinais para operar sem Monitor Serial, e a alimentação, que passa a ser um power bank.

## O que o programa B acrescenta

A contagem é cópia literal do original. No modo maquete (padrão, `MODO_MAQUETE=true`), cada passagem acende na hora o LED da rota dela. A decisão por janela de 10 s fica para `MODO_MAQUETE=false`, a regra da escala real. Só a sinalização é nova:

| Situação | O que se vê |
|---|---|
| Ligou a placa | Varredura A → B → C → todos acesos → apagados (cerca de 1,5 s). Serve de teste dos três LEDs |
| Aguardando PRONTO | Os **três LEDs piscam juntos** devagar. Libere as três rotas, com anteparo a cerca de 14 cm, até parar de piscar |
| Rodando | LED da placa "L" (D13) pisca 1 vez por segundo. Cada passagem acende na hora o LED da rota dela (modo maquete) |
| Algum sensor em FALHA (sem eco repetido) | LED "L" pisca rápido (4 vezes por segundo). Confira o cabo do sensor; ao voltar a ler livre, ele se recupera sozinho |

A Serial a 9600 continua ativa. Se alguém ligar um notebook no evento, o Monitor Serial mostra as mesmas mensagens da variante A. Sem notebook, a UNO apenas transmite pelo TX, e nada trava.

## Alimentação: o que liga onde

**Opção principal: power bank USB.**

```
power bank (saída USB-A) ── cabo USB A–B do kit ── UNO (USB-B)
                                                    └ pino 5V → P+1 → sensores
                                                    └ GND     → N−2 → sensores
                                                    └ D9/D10/D11 → LEDs; GND ao lado do D13 → LEDs
```

- Nada do power bank vai direto à protoboard. Os sensores recebem os 5 V pelo pino 5V da UNO, como na variante A.
- **Interruptor:** o próprio cabo. Encaixar o cabo liga e soltar desliga. Se o power bank tiver botão, ele também serve. A UNO reinicia ao religar e começa de novo pela varredura.
- **Capacidade:** qualquer power bank de 5 000 mAh ou mais. Veja a autonomia abaixo.

**Opção de reserva: 6 pilhas AA (9 V) no conector P4.**

```
suporte 6×AA (+ vermelho) ── chave gangorra ── plug P4 macho (centro +) ── UNO (jack DC)
suporte 6×AA (− preto) ─────────────────────── plug P4 macho (corpo −)
```

- O plug P4 é de 5,5 × 2,1 mm, com o **centro positivo**. Confira a polaridade com multímetro antes de encaixar.
- A chave gangorra (KCD11 ou similar) fica em série **no fio vermelho**.
- **Use uma fonte por vez:** ou power bank no USB, ou pilhas no P4.
- Carregador de celular de 5 V USB numa tomada do evento também serve, no lugar do power bank.
- **Não use** bateria de 9 V tipo "quadradinha" para a tarde inteira, porque a capacidade é pequena para cerca de 100 mA.

## Autonomia

| Carga | Típico | Pior caso |
|---|---:|---:|
| UNO R3 | 50 mA | 50 mA |
| 3 × HC-SR04 (um dispara por vez) | ~19 mA | 45 mA |
| LEDs (1 aceso; 3 só na espera) | ~10 mA | 30 mA |
| LED "L" | ~1 mA | 2 mA |
| **Total** | **~80 mA** | **~130 mA** |

Fontes: UNO, cerca de 50 mA medidos por [Nick Gammon](http://www.gammon.com.au/power); HC-SR04, 15 mA medindo e menos de 2 mA parado ([manual Cytron](https://embedded.fel.cvut.cz/sites/default/files/kurzy/lpe/ultrasonic_hc-sr04/HCSR04_DS_Cytron.pdf)); LEDs, (5 V − Vf) / 300 Ω.

| Fonte | Energia útil estimada em 5 V | Autonomia típica | Pior caso |
|---|---:|---:|---:|
| Power bank 10 000 mAh | ~5 900 mAh (37 Wh × 80% ÷ 5 V) | ~70 h | ~45 h |
| Power bank 5 000 mAh | ~2 950 mAh | ~35 h | ~22 h |
| 6 pilhas AA alcalinas | da ordem de 2 000 mAh (estimativa, sem datasheet conferido) | ~25 h | ~15 h |

A tarde do evento (13/12, cerca de 6 h) gasta menos de 15% de um power bank de 10 000 mAh. **Tudo isso é estimativa: meça a corrente real com o multímetro em série no cabo.**

**Risco real: power bank que desliga sozinho.** Muitos cortam a saída quando o consumo fica abaixo de 30 a 100 mA, e esta montagem consome justamente uns 80 mA ([fórum Arduino](https://forum.arduino.cc/t/powerbank-that-does-not-stop/648867), [0110.be](https://0110.be/posts/Powering_low_current_electronics_projects_with_power_banks)). Se isso acontecer, nesta ordem: (1) ative o "modo baixa corrente" do power bank, se existir (às vezes com dois toques no botão); (2) use outro power bank ou um carregador USB na tomada; (3) use as 6 pilhas AA no P4.

## Lista de materiais (além da variante A)

| Item | Qtd | Preço | Fonte (consulta) |
|---|---:|---:|---|
| Itens da variante A | | R$ 30,70 | `../A-sem-motor/lista-de-materiais.csv` |
| Power bank 5 V, ≥ 5 000 mAh, saída USB-A | 1 | R$ 0 se o grupo tiver um; cerca de R$ 65 num genérico de 10 000 mAh | Magazine Luiza, índice de busca, 06/12/2026 ([busca](https://m.magazineluiza.com.br/busca/10000/)) |
| Cabo USB A–B | 1 | R$ 0 (kit) | inventário do kit; avulso de 30 cm por R$ 9,90 na [RoboCore](https://www.robocore.net/acessorios-arduino/cabo-usb-ab-30cm) |
| *Reserva:* suporte para 6 pilhas AA | 1 | R$ 12,90 | [RoboCore](https://www.robocore.net/baterias-fontes/suporte-para-6-pilhas-aa), 06/12/2026; confirmar se já vem com plug |
| *Reserva:* chave gangorra KCD11 | 1 | ~R$ 2,50 (kit de 10 por R$ 24,90) a R$ 6,39 avulsa | anúncios de Shopee via [Escorrega o Preço](https://escorregaopreco.com.br/ofertas/shopee/7381841), 06/12/2026, sem conferência na loja |
| *Reserva:* plug P4 macho com borne | 1 | não confirmado | o adaptador **fêmea** com borne custa R$ 3,90 na RoboCore (`orcamento.md`); o macho não apareceu na busca |
| *Reserva:* 6 pilhas AA alcalinas | 6 | não cotado | |
| **Subtotal** | | **R$ 30,70 com power bank próprio; cerca de R$ 96 comprando** | reserva não somada |

## Passo a passo

1. Monte a fiação da variante A (passos 1 a 7 do guia A).
2. **Gravar uma vez:** com o computador, abra `B-sem-motor-sem-computador.ino` na Arduino IDE, escolha Arduino Uno e a porta, e clique em Carregar. Confira no Monitor Serial que aparece "Bussola autonoma…".
3. **Desconecte o computador.** A partir daqui, ele não é mais necessário.
4. **Teste autônomo na bancada:** conecte o power bank pelo mesmo cabo USB. Confira a varredura A→B→C, o pisca da espera, o fim do pisca com as rotas livres e o "L" piscando 1 vez por segundo. Faça uma passagem por rota e veja o LED certo acender na hora.
5. **Teste do power bank:** deixe a montagem ligada **pelo menos 30 minutos** sem mexer. Se o "L" parar de piscar, o power bank desligou: siga as alternativas acima.
6. **Teste de falha:** com a montagem ligada, solte o ECHO de um sensor. O "L" deve passar a piscar rápido e os LEDs devem ficar no neutro. Recoloque o fio, deixe a rota livre e confira a recuperação.
7. **No evento:** posicione a maquete, ligue o cabo, espere a varredura e o fim do pisca (rotas livres) e deixe rodar. Para reiniciar, solte e recoloque o cabo ou aperte o RESET da UNO.

## Checklist para levar ao evento

- [ ] Power bank carregado (e um segundo, ou carregador USB de tomada)
- [ ] Cabo USB A–B
- [ ] Reserva de 6 pilhas AA + suporte com chave e plug P4, se montado
- [ ] Jumpers e terminais sobressalentes, fita isolante
- [ ] Este guia impresso

## Tinkercad

[Abrir a montagem B](https://www.tinkercad.com/things/hmuALp1Ltpg/editel). Imagem: `Montagem-Tinkercad.jpg`. É a montagem A com uma bateria de 9 V (no lugar das 6 pilhas AA) ligada assim: positivo → chave deslizante → **Vin**, negativo → **GND** da barra POWER. O código B compilou e rodou: apareceram "Bussola autonoma…" e `PRONTO`, e uma passagem na rota A acendeu o LED A (`A=1 B=0 C=0 -> A`, captura em `Tinkercad-simulacao-rota-A.jpg`).

**Modo maquete, simulado em 07/12/2026.** O código atual (`MODO_MAQUETE=true`) foi colado na cópia B, compilou e rodou. Apareceram "Bussola autonoma…" e `PRONTO:modo maquete, LED segue cada passagem`. Cada passagem acendeu o LED da rota na hora: `EVENTO;8080;A;1` → LED A (direita); `EVENTO;10947;C;1` → LED C (esquerda); `EVENTO;13815;B;1` → LED B (meio). O relatório `A=1 B=0 C=1 -> NEUTRO: empate sem anterior elegivel` saiu só na Serial e não mudou o LED aceso. As capturas estão em `Tinkercad-modo-maquete-A.jpg`, `-C.jpg` e `-B.jpg`.

O Tinkercad não tem power bank e mantém a placa ligada de qualquer jeito. Por isso, a simulação mostra a ligação correta, mas **não prova** autonomia.

## Limites

O sketch foi compilado e simulado no Tinkercad, mas não foi gravado numa placa real nem testado na bancada. A autonomia é estimada a partir de valores de referência, não medida neste conjunto. O comportamento do power bank específico com cerca de 80 mA precisa ser testado.
