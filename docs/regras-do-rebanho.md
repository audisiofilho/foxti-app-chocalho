# Regras do rebanho

De onde saiu cada prazo que o aplicativo usa. O produtor muda os prazos em **Ajustes**. O código que
aplica as regras fica em `src/domain`, e cada uma tem teste.

## Gestação

| Raça da mãe                  | Dias | De onde veio                                                                              |
| ---------------------------- | ---- | ----------------------------------------------------------------------------------------- |
| Holandesa                    | 279  | 278,8 dias na média de 100.575 partos no Brasil, [Embrapa Gado de Leite, 2019][holandesa] |
| Jersey                       | 279  | 279,0 dias, [Pesquisa Agropecuária Brasileira][jersey]                                    |
| Gir                          | 287  | 287,1 dias com touro Gir, [Embrapa Gado de Leite, 2004][gir]                              |
| Girolando, mestiças e outras | 285  | Meio da faixa de 280 a 290 dias da [cartilha de reprodução da Embrapa][reproducao]        |

O estudo de 2004 também achou 285,5 dias para mãe Holandesa e 286,7 para mestiça, mas todos os touros
eram Gir, o que alonga a gestação. Por isso a Holandesa usa o estudo de 2019. Não achamos estudo que
sustentasse um número só para Guzerá, Sindi e Pardo-suíça: elas ficam no meio da faixa até o produtor
ajustar com os partos dele.

## Do parto à próxima cria

Prazos da [cartilha de reprodução da Embrapa][reproducao]:

- **Cio:** volta a cada 21 dias, em média, de 19 a 23. O aviso "observar o cio" abre no 19º dia e fecha
  no 23º. Se a vaca foi coberta e o cio não voltou, o próximo passo é o toque.
- **Hora de inseminar:** de 8 a 12 horas depois de ver o cio. Cio visto de manhã pede inseminação à
  tarde; visto à tarde, na manhã seguinte.
- **Descanso depois do parto:** 45 dias antes de cobrir de novo.
- **Toque:** a partir de 60 dias da cobertura. Quem usa ultrassom pode baixar o prazo em Ajustes. O
  aviso só vira atraso duas semanas depois, porque o veterinário costuma vir uma vez para várias vacas.
- **Secagem:** 60 dias antes do parto previsto.
- **Intervalo entre partos:** o bom é de 12 a 13 meses. Dias em aberto, do parto até emprenhar, de 80 a 110.

Escolhas do aplicativo, sem fonte externa:

- Vaca coberta e sem toque também recebe aviso de secagem e de parto. Quem não faz toque não pode ser
  pego de surpresa.
- Prenhe confirmada que dá cio continua prenhe, mas entra um aviso para refazer o toque.
- Sem cio visto por três ciclos, o aplicativo para de adivinhar o próximo.

## Leite que não vai para o tanque

A [Instrução Normativa 77/2018 do Ministério da Agricultura][in77], artigo 5º, proíbe entregar à
indústria leite de vaca:

- na fase colostral ou no último mês de gestação (inciso III);
- em tratamento, durante a carência que o fabricante do remédio indica (inciso V).

Como o aplicativo aplica:

- **Carência:** o número de dias está na bula e quem informa é o produtor. O aplicativo nunca sugere
  remédio nem dose.
- **Colostro:** a norma não diz quantos dias. A [Embrapa][bezerras] diz que o leite fica limpo por volta
  de 5 a 6 dias depois do parto. O padrão é 5, e vale o que o laticínio combinar.
- **O dia do remédio ou do parto não conta.** Com 4 dias de carência, o leite de quem foi tratada na
  segunda volta para o tanque no sábado. O produtor não anota a hora da aplicação, então a conta espera
  a mais e nunca a menos.
- **Último mês de gestação:** 30 dias antes do parto previsto.
- Quem não pode ir para o tanque fica no fim da fila da ordenha, como manda a
  [cartilha de boas práticas da Embrapa][ordenha]: primeiro as sadias, por último as em tratamento.

## Vacinas

- **Brucelose:** obrigatória para fêmeas de 3 a 8 meses, com veterinário cadastrado. A Adagri confere as
  bezerras dessa idade na [atualização de cadastro do rebanho][adagri] (Portaria 1/2025, artigo 7º). O
  aviso abre aos 3 meses e vira atraso aos 8.
- **Febre aftosa:** o aplicativo não avisa. O Ceará é [livre de aftosa sem vacinação][aftosa], com
  reconhecimento internacional em 29 de maio de 2025.
- **Outras vacinas:** o produtor anota o nome e, se quiser, a data da próxima dose.

## Desmama

A [Embrapa][bezerras] fala em desaleitamento de 42 a 56 dias quando a bezerra já come concentrado, com 60
a 70 kg aos 60 dias. O padrão é 60 dias, que o produtor muda.

## Roda do ano

- **Quem dá leite em cada mês:** a prenhe e a coberta secam no prazo da secagem, voltam no parto previsto
  e dão leite por 305 dias, a lactação de cerca de 10 meses da [cartilha da Embrapa][reproducao]. A vazia
  dá leite até completar 305 dias do último parto, porque sem cobertura não há parto para contar.
- **Falta de leite:** escolha do aplicativo. É o primeiro mês com menos de 75% das vacas que dão leite
  hoje.

## Queda de leite

Regra do aplicativo, sem fonte externa: o leite de cada vaca é comparado com a média das últimas cinco
ordenhas dela no mesmo horário, porque de manhã ela dá mais do que à tarde. Vira aviso quando cai 20% ou
mais e pelo menos 1,5 litro. É um convite para olhar a vaca, não um diagnóstico.

[holandesa]: https://www.alice.cnptia.embrapa.br/handle/doc/1111938
[jersey]: https://apct.sede.embrapa.br/pab/article/download/17738/11903/76191
[gir]: https://www.alice.cnptia.embrapa.br/alice/handle/doc/1173382
[reproducao]: https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/942826/1/Reproducao.pdf
[in77]: https://www.gov.br/agricultura/pt-br/assuntos/producao-animal/plano-de-qualificacao-de-fornecedores-de-leite/arquivos-do-pqfl/IN772018QualificodefornecedoresdeleiteatualizadapelaIN5919.pdf
[bezerras]: https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/950701/1/Cria-e-recria-de-bezerras-e-novilhas.pdf
[ordenha]: https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1084539/1/CartilhaBoasPraticasdeordenha.pdf
[adagri]: https://www.normasbrasil.com.br/norma/portaria-1-2025-ce_480309.html
[aftosa]: https://diariodonordeste.verdesmares.com.br/ceara/ceara-recebe-certificacao-internacional-de-estado-livre-da-febre-aftosa-sem-vacinacao-1.3654596
