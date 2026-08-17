/**
 * products.js - Gerenciamento de produtos
 * Carrega e renderiza produtos na página
 */

class ProductManager {
  constructor() {
    this.products = [];
    this.currentProduct = null;
  }

  async loadProducts(limit = 10) {
    try {
      if (!shopifyAPI?.isReady()) {
        console.warn('Shopify API não configurada — edite js/config.js');
        return [];
      }
      const data = await shopifyAPI.getProducts(limit);
      this.products = data.products.edges.map(edge => edge.node);
      return this.products;
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      throw error;
    }
  }

  async loadProductByHandle(handle) {
    try {
      if (!shopifyAPI?.isReady()) {
        console.warn('Shopify API não configurada — edite js/config.js');
        return null;
      }
      const data = await shopifyAPI.getProductByHandle(handle);
      this.currentProduct = data.productByHandle;
      return this.currentProduct;
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
      return null;
    }
  }

  renderProductCard(product, container) {
    if (!product || !container) return;

    const image = product.images?.edges[0]?.node?.url || '/assets/placeholder.png';
    const hoverImage = product.images?.edges[1]?.node?.url || '';
    const price = product.priceRange?.minVariantPrice?.amount || '0';
    
    const card = document.createElement('a');
    card.className = 'produto-card';
    card.href = `product.html?handle=${product.handle}`;
    card.innerHTML = `
      <div class="produto-img">
        <img class="produto-img-main" src="${image}" alt="${product.title}" loading="lazy" />
        ${hoverImage ? `<img class="produto-img-hover" src="${hoverImage}" alt="${product.title} — costas" loading="lazy" />` : ''}
      </div>
      <p class="produto-nome">${product.title}</p>
      <p class="produto-preco">R$ ${parseFloat(price).toFixed(2).replace('.', ',')}</p>
    `;
    
    container.appendChild(card);
  }

  renderProductCards(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    products.forEach(product => this.renderProductCard(product, container));
  }
}

const productManager = new ProductManager();
