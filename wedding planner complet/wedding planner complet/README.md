# Planeador de Casamento — Carolina & Luiz

Aplicação web independente para organizar o casamento de 24 de junho de 2028. Não exige conta, instalação ou servidor.

## Abrir

Abra `index.html` num navegador moderno. A aplicação guarda as alterações no armazenamento local desse navegador e dispositivo.

## Funcionalidades

- Painel de progresso, contagem decrescente, próximas tarefas e indicadores.
- Cronograma de tarefas com prazo, prioridade e estado.
- Orçamento com valores previstos, pagos e por pagar.
- Lista de convidados, estado RSVP, contactos, restrições alimentares e atribuição a mesas.
- Contactos, valores, estado de contratação e notas de fornecedores.
- Comparação de propostas de fotógrafos por preço total, cobertura, equipa, serviços incluídos, portefólio e condições, com pesos ajustáveis e classificação indicativa de custo-benefício.
- Criação de mesas e visualização da respetiva capacidade.
- Modelos de mensagens e convites editáveis, com cópia para a área de transferência.
- Exportação Excel `.xlsx` com folhas para resumo, tarefas, orçamento, convidados, fornecedores, comparação de fotógrafos, pesos da comparação, mesas e mensagens.
- Exportação e restauro de cópias completas em JSON.

## Privacidade e cópias de segurança

Os dados ficam exclusivamente no `localStorage` do navegador. Não são enviados para um servidor, partilhados com convidados ou sincronizados entre dispositivos. A limpeza dos dados do navegador pode apagá-los; use **Dados e cópias de segurança** para descarregar um ficheiro JSON regularmente.

O livro Excel é gerado localmente no navegador. A biblioteca necessária para criar o formato `.xlsx` é carregada de um CDN, pelo que a exportação Excel requer ligação à internet. As restantes funcionalidades e a cópia JSON funcionam sem essa biblioteca.

A lista RSVP deste planeador é independente da lista do site do casamento; as respostas existentes não são importadas automaticamente.

Na comparação de fotógrafos, o preço total considera a deslocação indicada. As horas e o tamanho da equipa são comparados relativamente às propostas registadas; álbum e vídeo contam como serviços incluídos. A avaliação do portefólio e das condições é pessoal, de 1 a 5. Os pesos podem ser ajustados e são normalizados automaticamente. Uma proposta só recebe pontuação quando existem pelo menos duas propostas com preço e pelo menos três critérios preenchidos; critérios desconhecidos não são tratados como nota zero. A classificação é uma referência para apoiar a decisão, não uma avaliação objetiva da qualidade.

## Conteúdo da pasta

- `index.html` — estrutura da aplicação.
- `styles.css` — identidade visual responsiva.
- `app.js` — módulos, armazenamento local, cópias de segurança e exportação.
- `assets/LogoCLtransparente_gold.png` — logótipo dourado do planeador.
