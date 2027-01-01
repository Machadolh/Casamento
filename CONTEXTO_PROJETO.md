# Contexto do projeto — Carolina & Luiz

Este documento dá a uma pessoa ou assistente de IA uma visão geral do site, das aplicações auxiliares, dos materiais e das decisões conhecidas. Os arquivos originais — incluindo imagens, PDFs e planilhas — permanecem nas pastas indicadas; este documento não os substitui.

## Resumo

- **Projeto:** site e ferramentas de apoio para o casamento de Carolina e Luiz.
- **Data:** 24 de junho de 2028.
- **Cerimônia:** Capela de Santa Marta e Santo Amaro, Largo da Capela, 2495-135 Loureira, Portugal.
- **Celebração:** Quinta da Ramila, Estrada N.ª Sr.ª da Ortiga 65, 2495-657 Fátima, Portugal.
- **Identidade visual:** azul-petróleo, dourado, areia e creme; fontes Cormorant Garamond, Montserrat e Pinyon Script.
- **Repositório remoto:** [Machadolh/Casamento](https://github.com/Machadolh/Casamento), configurado como **privado**.
- **Pasta local sincronizada:** raiz deste repositório (a pasta que contém este arquivo).

## Aplicações e páginas

| Arquivo | Finalidade |
|---|---|
| [`index.html`](index.html) | Home do site: apresentação, detalhes dos locais, mapa, história, RSVP, presentes, recados e contatos. |
| [`styles.css`](styles.css) | Estilos responsivos do site principal. |
| [`script.js`](script.js) | Interações da Home, mapa Leaflet, contador, RSVP e recados. |
| [`viajar.html`](viajar.html) | Guia de viagem para Portugal, em página própria acessível pelo link **Viajar** no menu. |
| [`admin.html`](admin.html) | Painel dos noivos para consultar/exportar confirmações RSVP. |
| [`convite.pdf`](convite.pdf), [`convite.png`](convite.png), [`convite.jpeg`](convite.jpeg), [`convite.svg`](convite.svg) | Convite em formatos de distribuição e edição. |
| [`Carolina&Luiz 24-06-2028.pdf`](Carolina%26Luiz%2024-06-2028.pdf), [`Carolina&Luiz 24-06-2028_2.pdf`](Carolina%26Luiz%2024-06-2028_2.pdf) | Versões adicionais do convite/documento fornecidas para o projeto. |
| [`wedding planner complet/wedding planner complet/index.html`](wedding%20planner%20complet/wedding%20planner%20complet/index.html) | Aplicação independente para planeamento do casamento. |
| [`wedding planner complet/wedding planner complet/README.md`](wedding%20planner%20complet/wedding%20planner%20complet/README.md) | Funcionalidades, uso e privacidade do planeador. |
| [`wedding planner complet/planeamento-casamento-2026-11-04.xlsx`](wedding%20planner%20complet/planeamento-casamento-2026-11-04.xlsx) | Ficheiro de planeamento em Excel. |
| [`Outros/Viajar para Portugal.md`](Outros/Viajar%20para%20Portugal.md), [`Outros/Viajar para Portugal.pdf`](Outros/Viajar%20para%20Portugal.pdf) | Materiais de referência para o guia de viagem. |

O site é composto principalmente por HTML, CSS e JavaScript. A Home e a página Viajar carregam bibliotecas e fontes externas por CDN (incluindo Tailwind, Lucide e Leaflet), além de serviços de mapas/tradução; algumas funções visuais dependem de ligação à internet.

## Detalhes do evento presentes no site

O README do site indica a bênção matrimonial às 11:00 e a festa na Quinta da Ramila às 14:00. A Home contém endereços, mapa interativo, rota entre os locais, opções de RSVP, presentes e mensagens. Confirme horários, endereços e informações práticas com os noivos antes de os alterar ou republicar.

## Dados e privacidade

- O site guarda RSVPs e recados no `localStorage` do navegador. O painel administrativo consulta os dados RSVP locais daquele navegador; não é uma base de dados hospedada nem uma sincronização entre dispositivos.
- O planeador é uma aplicação separada e também guarda os seus dados no `localStorage` local. O README do planeador descreve cópias de segurança JSON e exportação Excel.
- O projeto inclui meios de pagamento/QR, perfis e contatos. Esses materiais podem conter identificadores pessoais ou financeiros. O repositório GitHub está privado; **não o torne público nem compartilhe os QR codes ou dados pessoais sem autorização explícita dos noivos**.
- O `.gitignore` protege ficheiros locais comuns de credenciais (por exemplo `.env`, chaves privadas e ficheiros de segredos). Isso não substitui uma revisão antes de adicionar novos ficheiros.
- A automação de Git envia ficheiros modificados desta pasta para o repositório privado. Não coloque aqui ficheiros pessoais ou segredos que não devam ser versionados.

## Identidade visual e imagens

As imagens permanecem nos ficheiros originais. Use os links abaixo para consultar os materiais no contexto do projeto.

### Imagens em `assets/`

| Ficheiro | Referência |
|---|---|
| [`assets/banner_capela.jpg`](assets/banner_capela.jpg) | Banner da capela utilizado no site. |
| [`assets/igreja_capela.jpg`](assets/igreja_capela.jpg), [`assets/igreja_capela_Original.jpg`](assets/igreja_capela_Original.jpg) | Fotografias da capela. |
| [`assets/quinta_ramila.jpg`](assets/quinta_ramila.jpg) | Fotografia da Quinta da Ramila. |
| [`assets/dress_code.jpg`](assets/dress_code.jpg) | Inspiração de traje. |
| [`assets/background_floral.jpg`](assets/background_floral.jpg) | Fundo floral. |
| [`assets/LogoCL.jpg`](assets/LogoCL.jpg), [`assets/LogoCL.png`](assets/LogoCL.png), [`assets/LogoCL_transparente.png`](assets/LogoCL_transparente.png), [`assets/LogoCLtransparente.png`](assets/LogoCLtransparente.png), [`assets/LogoCLtransparente_gold.png`](assets/LogoCLtransparente_gold.png) | Variantes de logotipo presentes no projeto. |
| [`assets/logo_cl.jpg`](assets/logo_cl.jpg), [`assets/logo_cl.png`](assets/logo_cl.png), [`assets/logo_cl_gold.png`](assets/logo_cl_gold.png) | Outras variantes de logotipo. |
| [`assets/logo_cl_01.png`](assets/logo_cl_01.png), [`assets/logo_cl_01_white.png`](assets/logo_cl_01_white.png), [`assets/logo_cl_03.png`](assets/logo_cl_03.png), [`assets/logo_cl_03_white.png`](assets/logo_cl_03_white.png) | Variações numeradas de logotipo. |
| [`assets/logo_cl_circulo.png`](assets/logo_cl_circulo.png), [`assets/logo_cl_circulo_white.png`](assets/logo_cl_circulo_white.png), [`assets/cl.png`](assets/cl.png), [`assets/cl_frame_logo.png`](assets/cl_frame_logo.png) | Monogramas e composições gráficas. |
| [`assets/01.png`](assets/01.png), [`assets/02.png`](assets/02.png), [`assets/03.png`](assets/03.png), [`assets/04.png`](assets/04.png), [`assets/Circulo.jpeg`](assets/Circulo.jpeg), [`assets/template_final.png`](assets/template_final.png) | Imagens e materiais de referência do design. |
| [`assets/palette.jpg`](assets/palette.jpg), [`assets/gold.jpg`](assets/gold.jpg) | Referências da paleta e do dourado. |
| [`assets/aliancas.svg`](assets/aliancas.svg) | Ilustração vetorial das alianças usada na Home. |
| [`assets/manual_convidado.png`](assets/manual_convidado.png) | Manual para convidados. |
| [`assets/mbway.png`](assets/mbway.png), [`assets/pix.png`](assets/pix.png), [`assets/qrcode_mbway.svg`](assets/qrcode_mbway.svg), [`assets/qrcode_pix.svg`](assets/qrcode_pix.svg) | Materiais de pagamento; trate os QR codes como informação privada. |

### Materiais em `Outros/`

Fotografias e referências: [`00.jpg`](Outros/00.jpg), [`01.jpg`](Outros/01.jpg), [`02.jpg`](Outros/02.jpg), [`01Traje.png`](Outros/01Traje.png), [`02Traje02.png`](Outros/02Traje02.png), [`03IdeiaTraje.png`](Outros/03IdeiaTraje.png), [`DreesCode.jpg`](Outros/DreesCode.jpg), [`Flor.jpg`](Outros/Flor.jpg), [`Igrejaeditado.jpg`](Outros/Igrejaeditado.jpg), [`fundo_floral_teal_gold_1793738454890.jpg`](Outros/fundo_floral_teal_gold_1793738454890.jpg), [`transferir.png`](Outros/transferir.png), [`transferir (1).png`](Outros/transferir%20%281%29.png), [`por.png`](Outros/por.png), [`logo_cl.png`](Outros/logo_cl.png), [`67494c39067618b24b3041639a779bbb.jpg`](Outros/67494c39067618b24b3041639a779bbb.jpg), [`7acb7be95ee05b3612fba8e9e965919d.jpg`](Outros/7acb7be95ee05b3612fba8e9e965919d.jpg), [`906e97df720dd69973505510fbcfb82a.png`](Outros/906e97df720dd69973505510fbcfb82a.png), [`a2c07fcaa376a334f742202b2b2d7157.jpg`](Outros/a2c07fcaa376a334f742202b2b2d7157.jpg), [`c82672b7d7b2cd460123a8ee369b7a40.jpg`](Outros/c82672b7d7b2cd460123a8ee369b7a40.jpg), [`fa3509016469db37c24edd30686b0acd.jpg`](Outros/fa3509016469db37c24edd30686b0acd.jpg), [`Gemini_Generated_Image_2ha9pf2ha9pf2ha9.jpg`](Outros/Gemini_Generated_Image_2ha9pf2ha9pf2ha9.jpg), [`Gemini_Generated_Image_2i2ec62i2ec62i2e.jpg`](Outros/Gemini_Generated_Image_2i2ec62i2ec62i2e.jpg), [`Gemini_Generated_Image_423n2s423n2s423n.jpg`](Outros/Gemini_Generated_Image_423n2s423n2s423n.jpg), [`Gemini_Generated_Image_qfgejsqfgejsqfge.jpg`](Outros/Gemini_Generated_Image_qfgejsqfgejsqfge.jpg), [`20261101_102405.jpg`](Outros/20261101_102405.jpg), [`20261101_102440.jpg`](Outros/20261101_102440.jpg), [`20261101_103007.jpg`](Outros/20261101_103007.jpg), [`20261101_103156.jpg`](Outros/20261101_103156.jpg).

Convites e materiais exportados: [`Outros/convite.svg`](Outros/convite.svg), [`Outros/inspiraçãoconvite.svg`](Outros/inspira%C3%A7%C3%A3oconvite.svg), [`Outros/QRcodeMBWay.svg`](Outros/QRcodeMBWay.svg) e [`Outros/QRcodePix.svg`](Outros/QRcodePix.svg). Os dois últimos contêm QR codes financeiros.

## Decisões e histórico útil

- O guia “Como viajar para Portugal?” foi separado da Home e está em `viajar.html`, com o link **Viajar** no menu.
- Foram compartilhadas novas referências de logo. Uma tentativa de redesenhá-las em SVG foi rejeitada pelo usuário e desfeita. As imagens novas **não devem substituir os logotipos atuais sem um novo pedido explícito**.
- O projeto foi enviado para o repositório privado; o branch de trabalho é `main`.
- O usuário pediu envio automático por edição. A configuração correspondente está descrita em [`SINCRONIZACAO_AUTOMATICA.md`](SINCRONIZACAO_AUTOMATICA.md).

## Orientações para futuras alterações

1. Leia este documento e o README da aplicação afetada antes de editar.
2. Faça mudanças pequenas e preserve a identidade visual e os textos em português.
3. Não altere, exponha nem substitua informações pessoais, logotipos ou meios de pagamento sem pedido claro.
4. Verifique caminhos de imagens e links após editar HTML. O projeto é estático e as páginas principais podem ser abertas diretamente no navegador.
5. Os ficheiros em `Outros/` são material de referência; não presumir que devam ser exibidos no site.
6. As alterações salvas nesta pasta são enviadas automaticamente ao repositório privado; consulte a documentação de sincronização se precisar pausar ou investigar falhas.
