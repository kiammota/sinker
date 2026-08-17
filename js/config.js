/**
 * config.js - Configurações da aplicação
 *
 * Catálogo, carrinho e checkout ficam na Nuvemshop.
 * Este site funciona como vitrine / landing page.
 */

const CONFIG = {
  // URL base da loja Nuvemshop
  NUVEMSHOP_URL: 'https://sinkercompany.lojavirtualnuvem.com.br',

  // Páginas da Nuvemshop
  NUVEMSHOP_PRODUCTS: 'https://sinkercompany.lojavirtualnuvem.com.br/produtos/',
  NUVEMSHOP_CART: 'https://sinkercompany.lojavirtualnuvem.com.br/carrinho/',
  NUVEMSHOP_CONTACT: 'https://sinkercompany.lojavirtualnuvem.com.br/contato/',

  CART_STORAGE_KEY: 'sinker_cart',
  DEBUG_MODE: false,
};

if (CONFIG.DEBUG_MODE) {
  console.log('🚀 Sinker Store - Nuvemshop mode');
  console.log('Loja:', CONFIG.NUVEMSHOP_URL);
}
