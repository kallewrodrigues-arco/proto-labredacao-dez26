# PDFs da TELA-005

Coloque aqui os PDFs reais, com **exatamente** estes nomes:

- `plano-de-aula.pdf` — mostrado em "Materiais do professor"
- `proposta-de-redacao.pdf` — mostrado em "Materiais do estudante › Proposta de redação"

Cada arquivo vale para todas as atividades (PAD-404). Enquanto um arquivo não existir,
a tela mostra a imagem do Figma (`src/assets/marcas/sas/prop-plano-de-aula.png` / `prop-proposta.png`).
Não precisa mexer em código: o Vite encontra os PDFs sozinho (reinicie `npm run dev` se
o arquivo for adicionado com o servidor ligado).

## Marca COC (`?m=coc`)
Os PDFs desta pasta valem só para o SAS. Os do COC ficam em `src/assets/marcas/coc/pdf/`, com os mesmos nomes;
sem eles, o COC mostra as imagens do Figma COC (`src/assets/marcas/coc/prop-plano-de-aula.png` / `prop-proposta.png`).
