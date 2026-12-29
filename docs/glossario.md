# Glossário

Como o produtor fala, o que quer dizer e o nome no código. A tradução é fixa: se um termo novo entrar no
código, entra aqui também.

## Acontecimentos

| Na tela       | O que é                                                         | No código        |
| ------------- | --------------------------------------------------------------- | ---------------- |
| Pariu         | Parto. Encerra a gestação, começa a dar leite e cadastra a cria | `calving`        |
| Deu cio       | A vaca aceitou monta: está na hora de cobrir                    | `heat`           |
| Inseminou     | Sêmen aplicado por uma pessoa                                   | `insemination`   |
| Cobriu        | Monta do touro                                                  | `mating`         |
| Fez o toque   | Exame de prenhez pelo veterinário                               | `pregnancyCheck` |
| Secou         | Parou de ser ordenhada para descansar antes do parto            | `dryOff`         |
| Vacinou       | Vacina aplicada                                                 | `vaccination`    |
| Tomou remédio | Tratamento, com os dias de carência da bula                     | `treatment`      |
| Desmamou      | A cria parou de mamar                                           | `weaning`        |
| Vendeu        | Saiu do rebanho por venda                                       | `sale`           |
| Morreu        | Saiu do rebanho por morte                                       | `death`          |

## Onde a vaca está

| Na tela  | O que é                                           | No código   |
| -------- | ------------------------------------------------- | ----------- |
| Bezerra  | Fêmea com menos de 12 meses                       | `calf`      |
| Novilha  | Fêmea de 12 meses ou mais que ainda não pariu     | `heifer`    |
| Parida   | Pariu há pouco e está no descanso antes de cobrir | `fresh`     |
| Vazia    | Já pode ser coberta e não está prenhe             | `open`      |
| Coberta  | Foi coberta e ainda não fez o toque               | `bred`      |
| Prenhe   | Toque confirmou a cria                            | `pregnant`  |
| Seca     | Não está dando leite                              | `dry`       |
| Em leite | Está sendo ordenhada                              | `isMilking` |

## Leite

| Na tela        | O que é                                  | No código    |
| -------------- | ---------------------------------------- | ------------ |
| Ordenha        | Tirar o leite de todas, em um horário    | `Milking`    |
| Tanque         | Leite que vai para o laticínio           | `tank`       |
| Descarte       | Leite que não pode ser vendido           | `discard`    |
| Carência       | Dias em que o remédio ainda sai no leite | `withdrawal` |
| Colostro       | Primeiro leite depois do parto           | `colostrum`  |
| Queda de leite | A vaca deu bem menos do que costuma      | `MilkDrop`   |

## Contas do rebanho

| Na tela                | O que é                                   | No código         |
| ---------------------- | ----------------------------------------- | ----------------- |
| Intervalo entre partos | Tempo de um parto até o seguinte          | `calvingInterval` |
| Dias em aberto         | Tempo do parto até emprenhar de novo      | `daysOpen`        |
| Roda do rebanho        | O ano em círculo, com os partos previstos | `HerdWheel`       |

## O aplicativo

| Na tela            | O que é                                        | No código      |
| ------------------ | ---------------------------------------------- | -------------- |
| Aviso              | O que o chocalho manda fazer                   | `Task`         |
| Adiar              | Empurrar o aviso para outro dia                | `TaskDecision` |
| Brinco             | Plaquinha numerada na orelha                   | `tag`          |
| Ferro              | Desenho de marcar o gado, que assina a fazenda | `FarmBrand`    |
| Caderno            | Tudo o que foi anotado                         | `HerdNotebook` |
| Cópia de segurança | O caderno em um arquivo                        | `backup`       |

Litros são guardados em décimos inteiros (`deciliters`: 12,5 litros vira 125) e dinheiro em centavos,
para a soma nunca errar por arredondamento.
