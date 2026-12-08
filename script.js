const API_URL = "https://raw.githubusercontent.com/PrismarineJS/minecraft-data/master/data/pc/1.18/items.json";
const RENDERS_BASE_URL = "https://raw.githubusercontent.com/anish-shanbhag/minecraft-api/master/public/images";
const PLACEHOLDER_IMG = "https://placehold.co/72x72/262423/52a535?text=?";

const loadingMsg = document.getElementById("loading-msg");
const errorMsg = document.getElementById("error-msg");
const itemsGrid = document.getElementById("items-grid");

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchHistoryList = document.getElementById("search-history");
const categorySelect = document.getElementById("category-select");
const sortSelect = document.getElementById("sort-select");
const btnFavorites = document.getElementById("btn-favorites");
const btnRandom = document.getElementById("btn-random");
const dimensionRadios = document.querySelectorAll('input[name="dimension"]');
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const pageInfo = document.getElementById("page-info");

let allItems = [];
let currentPage = 1;
const ITEMS_PER_PAGE = 12;

let favorites = JSON.parse(localStorage.getItem("minecraft_favorites")) || [];
let showOnlyFavorites = false;

let searchHistory = JSON.parse(localStorage.getItem("minecraft_search_history")) || [];

//Atualiza as opções visuais do histórico na barra de busca
function renderSearchHistory() {
  searchHistoryList.innerHTML = "";
  searchHistory.forEach((term) => {
    const option = document.createElement("option");
    option.value = term;
    searchHistoryList.appendChild(option);
  });
}

//Salva um novo "termo" no histórico (5 buscas)
function saveSearchTerm(term) {
  const cleanTerm = term.trim();
  if (!cleanTerm) return;

  //Remove duplicados (ignorando maiúsculas/minúsculas) e coloca a busca mais recente no topo
  searchHistory = searchHistory.filter(
    (item) => item.toLowerCase() !== cleanTerm.toLowerCase()
  );
  searchHistory.unshift(cleanTerm);
  searchHistory = searchHistory.slice(0, 5);

  localStorage.setItem("minecraft_search_history", JSON.stringify(searchHistory));
  renderSearchHistory();
}

renderSearchHistory();

//Alterna e salva o tema da dimensão
function applyDimensionTheme(theme) {
  document.body.classList.remove("theme-nether", "theme-end");

  if (theme === "nether") {
    document.body.classList.add("theme-nether");
  } else if (theme === "end") {
    document.body.classList.add("theme-end");
  }

  localStorage.setItem("minecraft_dimension_theme", theme);
}

const savedTheme = localStorage.getItem("minecraft_dimension_theme") || "overworld";
applyDimensionTheme(savedTheme);

dimensionRadios.forEach((radio) => {
  if (radio.value === savedTheme) radio.checked = true;
  radio.addEventListener("change", (event) => {
    applyDimensionTheme(event.target.value);
  });
});

//Adiciona ou remove itens dos favoritos
function toggleFavorite(itemName) {
  if (favorites.includes(itemName)) {
    favorites = favorites.filter((fav) => fav !== itemName);
  } else {
    favorites.push(itemName);
  }

  localStorage.setItem("minecraft_favorites", JSON.stringify(favorites));
  applyFiltersAndRender();
}

//Define a ordem de tentativas das imagens (3D > ícone > placeholder)
function getTextureUrls(itemName) {
  const cleanName = itemName.replace(/^(waxed|enchanted)_/, "");

  const candidates = [
    `${RENDERS_BASE_URL}/blocks/${itemName}.png`,
    `${RENDERS_BASE_URL}/blocks/${cleanName}.png`,
    `${RENDERS_BASE_URL}/items/${itemName}.png`,
    `${RENDERS_BASE_URL}/items/${cleanName}.png`,
    PLACEHOLDER_IMG
  ];

  return [...new Set(candidates)];
}

//Renderiza os cards
function renderItems(itemsList) {
  itemsGrid.innerHTML = "";

  if (itemsList.length === 0) {
    errorMsg.textContent = showOnlyFavorites
      ? "Você ainda não favoritou nenhum item (ou nenhum favorito corresponde ao filtro)."
      : "Nenhum item encontrado com esse filtro.";
    errorMsg.classList.remove("hidden");
    return;
  }

  errorMsg.classList.add("hidden");

  itemsList.forEach((item) => {
    const card = document.createElement("article");
    card.className = "item-card";

    const tagText = item.stackSize === 1 ? "Equipamento / Único" : `Pack: ${item.stackSize}`;
    const textures = getTextureUrls(item.name);
    const isFav = favorites.includes(item.name);
    const starIcon = isFav ? "★" : "☆";

    card.innerHTML = `
      <header class="card-header">
        <span class="tag-renewable">${tagText}</span>
        <button class="btn-card-fav" data-id="${item.name}" aria-label="Favoritar ${item.displayName}">
          ${starIcon}
        </button>
      </header>
      <img 
        src="${textures[0]}" 
        alt="${item.displayName}" 
        class="card-img"
        loading="lazy"
      >
      <h2 title="${item.displayName}">${item.displayName}</h2>
      <p class="card-desc">ID do jogo: minecraft:${item.name}</p>
      <footer class="card-footer">
        <small>Código numérico: #${item.id}</small>
      </footer>
    `;

    //Fallback automático caso a imagem falhe para carregar
    const imgElement = card.querySelector(".card-img");
    let currentTry = 1;
    imgElement.addEventListener("error", () => {
      if (currentTry < textures.length) {
        imgElement.src = textures[currentTry];
        currentTry++;
      }
    });

    const favButton = card.querySelector(".btn-card-fav");
    favButton.addEventListener("click", () => toggleFavorite(item.name));

    itemsGrid.appendChild(card);
  });
}

//Filtra, ordena e pagina os itens
function applyFiltersAndRender() {
  let filtered = [...allItems];

  if (showOnlyFavorites) {
    filtered = filtered.filter((item) => favorites.includes(item.name));
  }

  const selectedCategory = categorySelect.value;
  if (selectedCategory === "unique") {
    filtered = filtered.filter((item) => item.stackSize === 1);
  } else if (selectedCategory === "stack64") {
    filtered = filtered.filter((item) => item.stackSize === 64);
  } else if (selectedCategory === "stack16") {
    filtered = filtered.filter((item) => item.stackSize === 16);
  }

  const searchTerm = searchInput.value.trim().toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(
      (item) =>
        item.displayName.toLowerCase().includes(searchTerm) ||
        item.name.toLowerCase().includes(searchTerm)
    );
  }

  const sortOrder = sortSelect.value;
  if (sortOrder === "az") {
    filtered.sort((a, b) => a.displayName.localeCompare(b.displayName));
  } else if (sortOrder === "za") {
    filtered.sort((a, b) => b.displayName.localeCompare(a.displayName));
  }

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  pageInfo.textContent = `PÁGINA ${currentPage} DE ${totalPages}`;
  btnPrev.disabled = currentPage === 1;
  btnNext.disabled = currentPage >= totalPages || filtered.length === 0;

  renderItems(paginatedItems);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveSearchTerm(searchInput.value);
  currentPage = 1;
  applyFiltersAndRender();
});

searchInput.addEventListener("input", () => {
  currentPage = 1;
  applyFiltersAndRender();
});

categorySelect.addEventListener("change", () => {
  currentPage = 1;
  applyFiltersAndRender();
});

sortSelect.addEventListener("change", () => {
  currentPage = 1;
  applyFiltersAndRender();
});

btnRandom.addEventListener("click", () => {
  if (allItems.length === 0) return;

  showOnlyFavorites = false;
  btnFavorites.textContent = "FAVORITOS";
  categorySelect.value = "all";
  sortSelect.value = "default";

  const randomIndex = Math.floor(Math.random() * allItems.length);
  searchInput.value = allItems[randomIndex].displayName;
  currentPage = 1;
  applyFiltersAndRender();

  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
});

btnFavorites.addEventListener("click", () => {
  showOnlyFavorites = !showOnlyFavorites;
  currentPage = 1;
  btnFavorites.textContent = showOnlyFavorites ? "TODOS OS ITENS" : "FAVORITOS";
  applyFiltersAndRender();
});

btnPrev.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    applyFiltersAndRender();
  }
});

btnNext.addEventListener("click", () => {
  currentPage++;
  applyFiltersAndRender();
});

//Busca os dados iniciais da API
async function fetchItems() {
  loadingMsg.classList.remove("hidden");
  errorMsg.classList.add("hidden");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Erro ao carregar dados: status ${response.status}`);
    }

    allItems = await response.json();
    applyFiltersAndRender();
  } catch (error) {
    console.error("Falha ao buscar itens:", error);
    errorMsg.textContent = "Não foi possível carregar os itens do Minecraft. Tente recarregar a página.";
    errorMsg.classList.remove("hidden");
  } finally {
    loadingMsg.classList.add("hidden");
  }
}

fetchItems();
