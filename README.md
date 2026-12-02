# IntegraVita · Pitch deck

Deck em HTML para a feira e a apresentação de dezembro de 2026 (Squad Peak, Link School of Business).
Abra `index.html` por um servidor (a Vercel faz isso sozinha).

**Navegar:** setas ← →, espaço, clique (lado direito avança, lado esquerdo volta) ou deslizar no celular.
`F` liga a tela cheia. `Home` e `End` vão para o começo e o fim.

## Como funciona o visual

- **DNA ao fundo** (`js/dna.js`): uma dupla hélice 3D feita de esferas com luz e brilho (WebGL). A cada slide ela muda de lugar, tamanho e inclinação, e gira mais rápido na troca.
- **Transição líquida** (`js/liquid.js`): uma faixa de tinta azul-escura, com bordas onduladas e gotas, atravessa a tela. Atrás dela já está o próximo slide.
- **Imagens que se montam com líquido**: a foto da Ana e o QR code (dois líquidos, um contra o outro) se formam a partir de gotas.
- **Peças realistas** (`js/art.js`): laudos, hemogramas e receitas em HTML e raio-x gerado em canvas (nomes de clínicas e pacientes são fictícios).
- Cores e fontes do app: azul-tinta `#0B1222` no branco, Fraunces nos títulos e Plus Jakarta Sans no texto. O vermelho aparece pouco, só para destacar.

## Engenharia reversa do PDF base (37 páginas → 16 slides)

| PDF | Papel na história | Slide no deck |
|---|---|---|
| 1–2 | Capa: marca e frase da empresa | 1 · Capa (logo, frase, Fernando da Vantel) |
| 3–4 | Persona: a Ana, 35 anos, mãe do Felipe e da Clarisse | 2 · Esta é a Ana |
| 5–9 | Público (30 a 45 anos) e a rotina que vira um nó | 2 e 4 |
| 10–13 | Jornada da dor: consulta → exame → retorno → exame repetido → papelada | 3 · Um sintoma, muitas idas |
| 9 | O caos (rabisco sobre a consulta) | 4 · Exames por todo lado + 60% |
| 14 | Evidência: 70% dos eventos adversos graves por falta de informação | 5 · Falta informação |
| 15 | Evidência: R$ 240 bi, exame duplicado entre as causas; 60% das mães cansadas | 6 · O mesmo exame, duas vezes |
| 16 | Solução (MVP): histórico dos filhos num só lugar | 7 · Tudo num só lugar |
| 17 | Experiência: Reunir, Organizar, Consultar, Compartilhar | 8 · Como funciona |
| 16–17 (passo 04) | O que o médico recebe: linha do tempo, pendências, Resumo do Caso | 9 · O médico vê o caso inteiro |
| 18 | Modelo de receita: B2C, mensalidade + taxa de uso | 10 · Modelo de negócio |
| 19–20, 37 | "Por que me importar?" e tamanho de mercado (TAM 17,5 mi · SAM 7,1 mi · SOM 71 mil) | 11 · Mercado |
| 21–24 | Concorrência: Einstein e Sírio-Libanês só guardam o que é deles | 12 · Cada hospital guarda o seu |
| 25–32, 36 | Futuro: B2C → B2B (planos de saúde) → novos públicos (casais, pets, atletas) | 13 · Para onde vamos |
| 35 | Time | 14 · Time |
| 33 | Frase de fechamento | 15 · Menos tempo organizando, mais tempo cuidando |
| 34 | Chamada final | 16 · CTA: Venha fazer parte (QR para o app) |

## Fontes dos números (para a fala)

- **70%** eventos adversos graves por falta de informação: COORDENA-BR, citado no guia de marca.
- **R$ 240 bi** de desperdício, com a duplicação de exames entre os principais fatores: Medscape.
- **60%** das 60 mães entrevistadas se cansam muito dessa dor: entrevistas do time.
- **TAM 17,5 mi / SAM 7,1 mi / SOM 71 mil mães**: IBGE (Censo 2022, PNAD TIC 2025), Cetic.br (TIC Domicílios 2025), PNS 2019; SOM = 1% do SAM em 12 meses (meta do time).
- **53 mi** de beneficiários de planos de saúde: ANS, agosto de 2026.
