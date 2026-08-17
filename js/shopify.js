/**
 * shopify.js - Integração com Shopify Storefront API
 * Gerencia requisições GraphQL para produtos, coleções e carrinho
 */

class ShopifyAPI {
  constructor() {
    this.useProxy = !this.isLocalEnvironment();

    if (this.useProxy) {
      this.endpoint = '/api/shopify';
    } else {
      this.storeDomain = normalizeShopifyDomain(CONFIG.SHOPIFY_STORE_DOMAIN);
      this.token = CONFIG.SHOPIFY_STOREFRONT_TOKEN;
      this.endpoint = `https://${this.storeDomain}/api/2026-04/graphql.json`;
    }
  }

  isLocalEnvironment() {
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '';
  }

  isReady() {
    if (this.useProxy) return true;
    return typeof getShopifyConfigError === 'function' && getShopifyConfigError() === null;
  }

  getConfigError() {
    return typeof getShopifyConfigError === 'function' ? getShopifyConfigError() : null;
  }

  async query(query, variables = {}) {
    if (!this.isReady()) {
      throw new Error('Shopify não configurada. Edite js/config.js com seu domínio e Storefront Token.');
    }

    try {
      const headers = { 'Content-Type': 'application/json' };

      if (!this.useProxy) {
        headers['X-Shopify-Storefront-Access-Token'] = this.token;
      }

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.errors) {
        console.error('Shopify API Error:', data.errors);
        throw new Error(data.errors[0].message);
      }

      return data.data;
    } catch (error) {
      console.error('Shopify Query Error:', error);
      throw error;
    }
  }

  // Buscar todos os produtos
  async getProducts(first = 10) {
    const query = `
      query GetProducts($first: Int!) {
        products(first: $first) {
          edges {
            node {
              id
              title
              handle
              description
              priceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
              images(first: 2) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
            }
          }
        }
      }
    `;

    return this.query(query, { first });
  }

  // Buscar produto por handle
  async getProductByHandle(handle) {
    const query = `
      query GetProduct($handle: String!) {
        productByHandle(handle: $handle) {
          id
          title
          handle
          description
          images(first: 10) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 10) {
            edges {
              node {
                id
                title
                price {
                  amount
                  currencyCode
                }
                availableForSale
                selectedOptions { name value }
                image { url altText }
              }
            }
          }
        }
      }
    `;

    return this.query(query, { handle });
  }

  // Buscar coleção por handle
  async getCollectionByHandle(handle, first = 10) {
    const query = `
      query GetCollection($handle: String!, $first: Int!) {
        collectionByHandle(handle: $handle) {
          title
          description
          products(first: $first) {
            edges {
              node {
                id
                title
                handle
                priceRange {
                  minVariantPrice {
                    amount
                  }
                }
                images(first: 2) {
                  edges {
                    node {
                      url
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    return this.query(query, { handle, first });
  }
}

// Instância global
const shopifyAPI = new ShopifyAPI();

if (CONFIG.DEBUG_MODE) {
  console.log(
    shopifyAPI.useProxy
      ? '🔗 Shopify: modo produção (proxy /api/shopify)'
      : '🔗 Shopify: modo local (Live Server → API direta)'
  );
}
