# Chocalho

Caderno do rebanho leiteiro. Expo 58, Expo Router, TypeScript estrito. Uma base para Android e
navegador. Projeto de demonstração da FoxTI: a fazenda e os números são inventados.

## Comandos

- `npm run dev`: abre no navegador
- `npm run check`: tudo o que precisa passar antes de um commit
- `npm run test:navegador`: fluxos no Chrome (rode `npm run build` antes)
- `npm run format` e `npm run avisos`: formatação e aviso de direitos autorais
- `npm run imagens`: ícones, abertura e compartilhamento, a partir do ferro do chocalho
- `npm run som`: o som do chocalho, sintetizado por código
- Instalador do Android: `docs/gerar-o-instalador.md`

## Regras de arquitetura

- `src/domain` tem funções puras: não importa React, Expo nem outra camada, e não lê relógio. O lint
  cobra. Quem chama passa a data e os dados.
- Tela não calcula: pergunta ao domínio. Texto em português sai de `src/texts`.
- Aviso não se guarda, se calcula a partir dos acontecimentos (`domain/agenda`). Para mudar um aviso,
  mude a regra em `task-rules.ts`.
- Toda gravação passa por `notebookKeeper.save(change)`, que devolve a mudança que desfaz.
- O que muda do celular para o navegador fica em `src/platform`, com o par `.web.ts`.
- Mudou o banco? Migração nova no fim de `data/sqlite/migrate.ts`, e o teste de contrato nos dois bancos.
  Migração publicada não se edita.
- Folha e aviso usam `ui/overlay`. O `Modal` do React Native sai de dentro do aparelho desenhado.
- Litro em décimo inteiro (`deciliters`), dinheiro em centavo, data em `CivilDate`.
- O animal vai no endereço como parâmetro (`/vaca?id=`): o GitHub Pages só serve páginas prontas.

## Onde fica

| O que               | Onde                             |
| ------------------- | -------------------------------- |
| Prazos e fontes     | `docs/regras-do-rebanho.md`      |
| Tradução dos termos | `docs/glossario.md`              |
| Desenho dos ferros  | `src/ui/ferro/ferro-shapes.ts`   |
| Cores e letras      | `src/ui/theme`                   |
| Rebanho de exemplo  | `src/sample`                     |
| Endereços           | `src/app` e `features/routes.ts` |

## Texto e desenho

- Botão com a palavra do curral: Pariu, Deu cio, Secou. Frase curta, sem emoji e sem travessão.
- Amarelo é a marca e o brinco. Vermelho é perigo. Azul é leite. Quem diz o estágio da vaca é o ferro,
  nunca uma cor.
- Alvo de toque de 48 px ou mais; no curral, 56 ou mais. A ordenha precisa caber sem rolar em 360 x 560.
- O aplicativo nunca sugere remédio, dose nem dias de carência.

## Antes de terminar

`npm run check`, `npm run test:navegador` e olhar a tela em 360 px, no claro e no escuro.
