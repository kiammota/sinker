/**
 * roupas.js - Página de roupas
 * Carrega produtos da Shopify e renderiza no grid
 */

class RoupasManager {
  constructor() {
    this.grid = document.getElementById('roupasGrid');
    this.init();
  }

  async init() {
    if (!this.grid) return;

    const configError = shopifyAPI?.getConfigError?.();
    if (configError) {
      this.showMessage(configError);
      return;
    }

    this.showLoading();

    try {
      const collectionHandle = CONFIG?.FEATURED_COLLECTION_HANDLE || 'roupas';
      const collection = await shopifyAPI.getCollectionByHandle(collectionHandle, 100);
      const products = collection?.collectionByHandle?.products?.edges?.map(edge => edge.node).filter(Boolean) || [];

      if (products.length === 0) {
        const fallbackProducts = await productManager.loadProducts(250);
        if (fallbackProducts.length > 0) {
          this.renderRoupas(fallbackProducts);
          return;
        }

        this.showMessage(
          'Nenhum produto encontrado. Verifique se os produtos estão <strong>Ativos</strong>, publicados no canal <strong>Online Store</strong> e se a coleção <strong>roupas</strong> existe na Shopify.'
        );
        return;
      }

      this.renderRoupas(products);
    } catch (error) {
      console.error('Erro ao carregar roupas:', error);
      this.showMessage(
        `Erro ao conectar com a Shopify: ${error.message}. Confira o domínio myshopify.com e o Storefront Token em js/config.js.`
      );
    }
  }

  showLoading() {
    this.grid.innerHTML = '<p class="empty-state">Carregando roupas...</p>';
  }

  showMessage(message) {
    this.grid.innerHTML = `<p class="empty-state">${message}</p>`;
  }

  renderRoupas(products) {
    this.grid.innerHTML = '';
    products.forEach(product => this.renderRoupasCard(product));
  }

  renderRoupasCard(product) {
    const image = product.images?.edges[0]?.node?.url || '';
    const hoverImage = product.images?.edges[1]?.node?.url || '';
    const price = product.priceRange?.minVariantPrice?.amount || '0';

    const card = document.createElement('article');
    card.className = 'roupas-card';
    card.innerHTML = `
      <div>
        <div class="roupas-img">
          ${image
            ? `<img class="roupas-img-main" src="${image}" alt="${product.title}" loading="lazy" />${hoverImage ? `<img class="roupas-img-hover" src="${hoverImage}" alt="${product.title} — costas" loading="lazy" />` : ''}`
            : '<div class="roupas-placeholder">Sem imagem</div>'}
        </div>
        <h3 class="produto-nome">${product.title}</h3>
        <p class="produto-preco">R$ ${parseFloat(price).toFixed(2).replace('.', ',')}</p>
      </div>
      <a href="product.html?handle=${product.handle}" class="roupas-action">Ver produto</a>
    `;

    this.grid.appendChild(card);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new RoupasManager();
});
