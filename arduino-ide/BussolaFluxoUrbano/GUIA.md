# Bússola · Protótipo com três sensores

Abra `BussolaFluxoUrbano.ino` na Arduino IDE. O PDF acompanha o código completo e o esquema. A auditoria detalha a comparação com as práticas de Sistemas Digitais e os casos a verificar.

| Componente | Ligação à UNO |
|---|---|
| HC-SR04 A | TRIG D2, ECHO D3 |
| HC-SR04 B | TRIG D4, ECHO D5 |
| HC-SR04 C | TRIG D6, ECHO D7 |
| SG90 | Sinal D9 |

Os sensores usam 5 V da UNO. O servo usa fonte regulada externa de 5 V com GND em comum com a UNO e positivos separados. O LED opcional de D10 está desativado.

Abra o Monitor Serial a 9600 baud e inicie com as três rotas livres. Depois de PRONTO, faça uma passagem na rota A: o ponteiro vai para A assim que a passagem é contada (`EVENTO;...;A;1` na Serial). Passe por B e por C e veja o ponteiro seguir cada passagem.

**Modo maquete (padrão):** com `MODO_MAQUETE=true`, cada passagem contada leva o indicador para aquela rota na hora, cerca de 0,4 s depois de a placa chegar ao sensor. A janela de 10 s continua contando e imprimindo o relatório na Serial, mas não move o indicador. Com `false`, vale a regra da escala real: o indicador só muda quando a janela de 10 s fecha.

 Em seguida, verifique alvo mantido, empate e perda de eco conforme a auditoria.

**Versão histórica preservada:** [circuito original](https://www.tinkercad.com/things/5qg1s6vhT8l/editel), com perfil 15/22 cm. Para o perfil compacto 9/12 cm, use a montagem conferida na revisão de 18/11 abaixo.

## Atualização de 18/11/2026

Sensor confirmado nas fotos: HC-SR04 de quatro pinos, 5 V. Uma unidade funcionou conforme relato do grupo. Consulte [mapa por contato](index.html) e [topologia completa](../../atlas-3d/conexoes-conferidas.md). Firmware original preservado; o resultado não comprova o conjunto de três sensores.

## Circuito salvo e conferido em 18/11

[Abrir montagem no Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel). Três HC-SR04 de quatro pinos, fonte externa de 5 V para servo e GND comum. O firmware compacto compilou; Serial confirmou A=1 B=0 C=0 → A, A=0 B=1 C=0 → B e A=0 B=0 C=1 → C em janelas diferentes. Esse registro de 18/11 corresponde ao modo anterior por janela; não substitui a explicação do modo maquete atual acima e não equivale a ensaio físico.
