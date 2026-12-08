# Minecraft Wiki — Catálogo de Itens e Blocos

Aplicação web desenvolvida que consome dados reais do Minecraft para exibir, pesquisar, filtrar e favoritar itens e blocos do jogo com interface responsiva inspirada no site oficial.

## Integrantes:
Arthur Batista Lazzari
Leonardo Tomazini de Oliveira

## Funcionalidades
- **Catálogo Dinâmico:** Consumo assíncrono (fetch + async/await) dos dados de itens da 1.18 (Caves & Cliffs) via **PrismarineJS (minecraft-data)** e texturas oficiais via **Minecraft Assets**.
- **Busca e Filtros:** Pesquisa em tempo real por nome ou ID, filtro por categoria de empilhamento (*Pack 1*, *Pack 16* e *Pack 64*) e ordenação alfabética (**A–Z** e **Z–A**).
- **Favoritos (localStorage):** Possibilidade de marcar/desmarcar itens favoritos e filtrar apenas os salvos, mantendo os dados mesmo após recarregar ou fechar o navegador.
- **Temas das Dimensões (localStorage):** Alternância dinâmica entre as paletas visuais de **Overworld**, **Nether** e **End**.
- **Item Aleatório:** Botão no cabeçalho que sorteia um item do catálogo e rola suavemente até o resultado.
- **Paginação e Tratamento de Erros:** Navegação paginada (12 itens por página), feedback visual de carregamento (loading), mensagens de erro (try...catch) e fallback automático para texturas indisponíveis.

## Tecnologias Utilizadas
- **HTML5 Semântico**
- **CSS3 Moderno** (CSS Variables, Flexbox, CSS Grid, Media Queries e image-rendering: pixelated)
- **JavaScript (ES6+)** (Fetch API, Manipulação do DOM, Event Listeners e Web Storage API)

## APIs e Fontes de Dados Utilizadas
- **Dados dos Itens (JSON):** [PrismarineJS / minecraft-data](https://github.com/PrismarineJS/minecraft-data) — Base de dados estruturada do Minecraft (versão 1.18).
- **Imagens e Renders 3D:** [Minecraft API (anish-shanbhag/minecraft-api)](https://github.com/anish-shanbhag/minecraft-api) — Assets de blocos e ícones de itens.

## Vídeo Testando:
https://github.com/user-attachments/assets/400cdc8f-074d-4ad2-bc7b-5ad6d4c39863
