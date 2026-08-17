/**
 * search.js - Funcionalidade de busca
 * Busca de produtos com filtros
 */

class SearchManager {
  constructor() {
    this.allProducts = [];
    this.searchResults = [];
    this.searchForm = document.getElementById('searchPageForm');
    this.searchInput = document.getElementById('searchPageInput');
    this.resultsContainer = document.getElementById('searchResults');
    this.resultsCountDisplay = document.getElementById('searchResultsCount');

    this.init();
  }

  async init() {
    // Carregar todos os produtos
    await this.loadAllProducts();

    // Setup eventos
    if (this.searchForm) {
      this.searchForm.addEventListener('submit', e => {
        e.preventDefault();
        this.performSearch();
      });
    }

    if (this.searchInput) {
      this.searchInput.addEventListener('input', () => this.performSearch());
    }

    // Verificar se há query na URL
    const query = getURLParameter('q');
    if (query) {
      this.searchInput.value = query;
      this.performSearch();
    }
  }

  async loadAllProducts() {
    try {
      if (!shopifyAPI?.isReady()) {
        console.warn('Shopify API não configurada — edite js/config.js');
        return;
      }

      const data = await shopifyAPI.getProducts(250);
      this.allProducts = data.products.edges.map(edge => edge.node);
    } catch (error) {
      console.error('Erro ao carregar produtos para busca:', error);
    }
  }

  performSearch() {
    const query = this.searchInput?.value.trim().toLowerCase() || '';

    if (query.length === 0) {
      this.searchResults = [];
      this.renderResults();
      return;
    }

    this.searchResults = this.allProducts.filter(product =>
      product.title.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query)
    );

    this.renderResults();
  }

  renderResults() {
    if (!this.resultsContainer) return;

    this.resultsContainer.innerHTML = '';

    if (this.searchResults.length === 0) {
      this.resultsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #888;">Nenhum produto encontrado.</p>';
      if (this.resultsCountDisplay) {
        this.resultsCountDisplay.textContent = '';
      }
      return;
    }

    this.searchResults.forEach(product => {
      productManager.renderProductCard(product, this.resultsContainer);
    });

    if (this.resultsCountDisplay) {
      this.resultsCountDisplay.textContent = `${this.searchResults.length} produto${this.searchResults.length !== 1 ? 's' : ''} encontrado${this.searchResults.length !== 1 ? 's' : ''}`;
    }
  }
}

// Inicializar ao carregar página
document.addEventListener('DOMContentLoaded', () => {
  new SearchManager();
});
