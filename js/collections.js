/**
 * collections.js - Gerenciamento de coleções
 * Carrega e renderiza coleções
 */

class CollectionManager {
  constructor() {
    this.currentCollection = null;
    this.products = [];
    this.currentPage = 0;
    this.itemsPerPage = 12;
  }

  async loadCollection(handle) {
    try {
      if (!shopifyAPI?.isReady()) {
        console.warn('Shopify API não configurada — edite js/config.js');
        return null;
      }

      const data = await shopifyAPI.getCollectionByHandle(handle, 100);
      this.currentCollection = data.collectionByHandle;
      this.products = this.currentCollection.products.edges.map(edge => edge.node);
      this.renderCollection();
      return this.currentCollection;
    } catch (error) {
      console.error('Erro ao carregar coleção:', error);
      return null;
    }
  }

  renderCollection() {
    if (!this.currentCollection) return;

    // Atualizar título e descrição
    const title = document.getElementById('collectionTitle');
    const description = document.getElementById('collectionDescription');

    if (title) title.textContent = this.currentCollection.title;
    if (description) description.textContent = this.currentCollection.description;

    // Renderizar produtos
    this.renderProducts();
    this.updateLoadMoreButton();
  }

  renderProducts() {
    const container = document.getElementById('collectionProducts');
    if (!container) return;

    const start = 0;
    const end = (this.currentPage + 1) * this.itemsPerPage;
    const productsToShow = this.products.slice(0, end);

    container.innerHTML = '';
    productsToShow.forEach(product => {
      productManager.renderProductCard(product, container);
    });
  }

  updateLoadMoreButton() {
    const btn = document.getElementById('loadMoreBtn');
    if (!btn) return;

    const totalShown = (this.currentPage + 1) * this.itemsPerPage;
    if (totalShown >= this.products.length) {
      btn.hidden = true;
    } else {
      btn.hidden = false;
    }
  }

  loadMore() {
    this.currentPage++;
    this.renderProducts();
    this.updateLoadMoreButton();
  }
}

const collectionManager = new CollectionManager();

function loadMoreCollectionProducts() {
  collectionManager.loadMore();
}

// Inicializar ao carregar página
document.addEventListener('DOMContentLoaded', async () => {
  const collectionHandle = getURLParameter('collection') || 'all';
  await collectionManager.loadCollection(collectionHandle);
});
