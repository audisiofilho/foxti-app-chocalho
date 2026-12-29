# Chocalho

O caderno do rebanho leiteiro que toca quando a vaca precisa de você. Aplicativo para Android e
navegador, feito para usar no curral: sem internet, com a mão molhada e o sol na tela.

**[Abrir a demonstração](https://audisiofilho.github.io/foxti-app-chocalho/)** |
[Baixar para Android](https://github.com/audisiofilho/foxti-app-chocalho/releases/latest)

> Projeto de demonstração da [FoxTI](https://foxtisolucoes.vercel.app). A fazenda, as vacas, as pessoas
> e os números são inventados.

![Quatro telas do Chocalho: os avisos do dia, a ordenha, o alerta de não misturar no tanque e a roda do ano](docs/imagens/abertura.webp)

## O problema

Quem tira leite guarda na cabeça quando cada vaca foi coberta, qual tomou remédio e qual já devia estar
seca. Uma data esquecida custa caro: vaca que passa meses vazia não dá cria nem leite, e o balde de uma
vaca tratada estraga o tanque inteiro. O caderno de papel guarda a data, mas não avisa.

O Chocalho anota com as palavras do curral ("Pariu", "Deu cio", "Secou") e faz a conta das datas. Um
toque por dia, na hora que o produtor escolhe, diz o que fazer e com quem.

## O que dá para fazer

- **Hoje:** ver o que atrasou, o que é para hoje e o que vem na semana. Um toque resolve ou adia.
- **Ordenha:** uma vaca por vez, com teclas grandes. Quem está em carência ou nos primeiros dias de
  parida ocupa a tela com "Não misture no tanque" e o dia em que libera. No fim, o total do tanque, o
  descarte e quem caiu demais.
- **Rebanho:** achar a vaca pelo nome ou brinco e abrir a ficha, com o ponto do ciclo, as próximas
  datas, a curva de leite, as crias e a história.
- **Roda do ano:** ver em um círculo em que mês cada vaca pare e em que mês vai faltar leite.
- **Registrar:** o que aconteceu, com quem e quando. Antes de gravar, aparece o que o chocalho vai
  avisar por causa disso.
- **Números:** renda do mês, leite por dia, melhores vacas, intervalo entre partos e dias em aberto.
- **O ferro da fazenda:** o produtor desenha com o dedo a marca do gado dele, que passa a assinar o
  aplicativo, o couro das vacas e os relatórios.
- **Relatório e cópia de segurança:** PDF e planilha para o veterinário, e o caderno inteiro em um
  arquivo.

![Três telas no tema escuro: os avisos do dia, a renda do mês e o desenho do ferro da fazenda](docs/imagens/noite.webp)

## Como funciona por dentro

```mermaid
flowchart LR
  telas["Telas<br/>src/features"] -->|perguntam| dominio["Regras do rebanho<br/>src/domain"]
  telas -->|anotam| guardiao["Guardião do caderno<br/>src/herd-book"]
  guardiao -->|uma mudança por vez| porta{{"NotebookStore"}}
  porta --> sqlite[("SQLite<br/>no celular")]
  porta --> indexeddb[("IndexedDB<br/>no navegador")]
  guardiao -->|caderno novo| dominio
  dominio -->|avisos dos próximos 30 dias| toque["Toque do celular<br/>src/platform"]
```

As decisões que valem explicar:

- **Aviso não se guarda, se calcula.** O banco tem só o que aconteceu. Os avisos saem dessa história
  toda vez, por funções puras. Por isso corrigir a data de uma cobertura refaz a secagem, o toque e o
  parto sem código de sincronização. O que se guarda é a decisão do produtor de adiar ou dispensar.
- **Toda gravação é uma mudança que sabe se desfazer.** Parir grava o parto e a cria juntos, ou não
  grava nada. A mesma mudança vale para a memória, o SQLite e o navegador, e a volta dela é o botão
  "Desfazer".
- **Uma base só, dois bancos.** O GitHub Pages não permite os cabeçalhos que o SQLite do Expo pede no
  navegador. As telas conhecem uma interface, e um teste de contrato roda igual nos dois bancos.
- **Data é dia civil.** Texto `2026-12-29`, sem hora e sem fuso. Litro é guardado em décimo inteiro e
  dinheiro em centavo.
- **Na dúvida, espera a mais.** O produtor não anota a hora do remédio, então o dia da aplicação não
  conta na carência. O aplicativo nunca sugere remédio, dose nem número de dias.
- **As regras têm fonte.** Embrapa, Ministério da Agricultura e Adagri, com link, em
  [docs/regras-do-rebanho.md](docs/regras-do-rebanho.md).

Feito com Expo 58, React Native 0.88, React 19 e TypeScript estrito. O navegador e o Android rodam o
mesmo código. A lista completa está em [docs/terceiros.md](docs/terceiros.md).

## Como rodar no computador

Precisa do [Node 22.13 ou mais novo](https://nodejs.org). Os comandos são os mesmos no Windows, no Mac e
no Linux:

```
git clone https://github.com/audisiofilho/foxti-app-chocalho.git
cd foxti-app-chocalho
npm ci
npm run dev
```

O endereço aparece no terminal (`http://localhost:8081`). Outros comandos:

| Comando           | O que faz                                               |
| ----------------- | ------------------------------------------------------- |
| `npm run build`   | Gera a demonstração em `dist/`                          |
| `npm run preview` | Abre a pasta `dist/` do mesmo jeito que o GitHub Pages  |
| `npm run check`   | Confere avisos, formatação, lint, tipos, testes e build |
| `npm run celular` | Abre no celular pelo Expo Go, com o SDK 58              |

Para gerar o instalador do Android no Windows: [docs/gerar-o-instalador.md](docs/gerar-o-instalador.md).

## Testes

- `npm test` confere as regras do rebanho, os textos, o relatório e os dois bancos, em segundos.
- `npm run test:navegador` abre o Chrome e usa o aplicativo: tira o leite, registra parto, corrige data,
  apaga tudo e traz a cópia de volta. Também abre cada endereço em tela de 360 px, no claro e no escuro,
  e confere a acessibilidade. Rode `npm run build` antes.

## Pastas

```
src/
  domain/      regras do rebanho em funções puras, com os testes ao lado
  data/        SQLite e IndexedDB atrás da mesma interface
  herd-book/   o caderno aberto e a fila de gravação
  features/    as telas, uma pasta por assunto
  ui/          ferros, cores, letras e componentes
  texts/       datas, litros e frases em português
  report/      relatório em página e em planilha
  platform/    o que muda do celular para o navegador
  sample/      o rebanho de exemplo
  showcase/    o aparelho desenhado que aparece no computador
  app/         os endereços das telas
tests/         testes no navegador
scripts/       avisos de direitos, imagens, som e acabamento da build
docs/          regras com fonte, glossário, terceiros e instalador
```

Os nomes no código são em inglês e as palavras do curral têm tradução fixa no
[glossário](docs/glossario.md).

## Direitos autorais

© 2026 Audisio Filho (FoxTI). Todos os direitos reservados.

Você pode ler o código e testar a demonstração. Não pode copiar, publicar, vender nem apresentar como
seu, no todo ou em parte. O texto completo está em [LICENSE](LICENSE). Para autorização ou para ter um
aplicativo como este na sua fazenda, fale pelo [site da FoxTI](https://foxtisolucoes.vercel.app).
