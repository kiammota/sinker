/**
 * cart.js - Gerenciamento de carrinho
 * LocalStorage + Shopify Cart API
 */

class Cart {
  constructor() {
    this.items = this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(CONFIG.CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Erro ao carregar carrinho:', error);
      return [];
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem(CONFIG.CART_STORAGE_KEY, JSON.stringify(this.items));
      this.updateCartUI();
      this.dispatchEvent('cart-updated');
    } catch (error) {
      console.error('Erro ao salvar carrinho:', error);
    }
  }

  addItem(product, variant, quantity = 1) {
    const existingItem = this.items.find(item => item.variantId === variant.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        productId: product.id,
        productHandle: product.handle,
        productTitle: product.title,
        variantId: variant.id,
        variantTitle: variant.title,
        price: variant.price.amount,
        image: product.images?.edges[0]?.node?.url,
        quantity,
      });
    }

    this.saveToStorage();
  }

  removeItem(variantId) {
    this.items = this.items.filter(item => item.variantId !== variantId);
    this.saveToStorage();
  }

  updateQuantity(variantId, quantity) {
    const item = this.items.find(item => item.variantId === variantId);
    if (item) {
      item.quantity = Math.max(0, quantity);
      if (item.quantity === 0) {
        this.removeItem(variantId);
      } else {
        this.saveToStorage();
      }
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getItemCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  updateCartUI() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const count = this.getItemCount();
    cartCountElements.forEach(el => {
      el.textContent = count > 0 ? count : '0';
    });
  }

  dispatchEvent(eventName) {
    window.dispatchEvent(new CustomEvent(eventName, { detail: this.items }));
  }

  clear() {
    this.items = [];
    this.saveToStorage();
  }
}

const cart = new Cart();

// Atualizar UI do carrinho ao carregar
document.addEventListener('DOMContentLoaded', () => {
  cart.updateCartUI();
});
