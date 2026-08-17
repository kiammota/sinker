class CartPage {
  constructor() {
    this.lines = document.getElementById('cartLines');
    this.empty = document.getElementById('cartEmpty');
    this.summary = document.getElementById('cartSummary');
    this.subtotal = document.getElementById('cartSubtotal');
    this.checkoutButton = document.getElementById('checkoutBtn');
    this.couponInput = document.getElementById('couponInput');
    this.applyCouponButton = document.getElementById('applyCouponBtn');
    this.couponStatus = document.getElementById('couponStatus');
    this.appliedCoupon = '';
    if (!this.lines || typeof cart === 'undefined') return;
    this.lines.addEventListener('click', event => this.handleAction(event));
    this.checkoutButton?.addEventListener('click', () => this.checkout());
    this.applyCouponButton?.addEventListener('click', () => this.applyCoupon());
    this.couponInput?.addEventListener('input', () => {
      this.appliedCoupon = '';
      this.setCouponStatus('');
    });
    this.couponInput?.addEventListener('keydown', event => {
      if (event.key === 'Enter') this.applyCoupon();
    });
    window.addEventListener('cart-updated', () => this.render());
    this.render();
  }

  formatMoney(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0);
  }

  escapeHtml(value) {
    const element = document.createElement('div');
    element.textContent = String(value ?? '');
    return element.innerHTML;
  }

  render() {
    const items = Array.isArray(cart.items) ? cart.items : [];
    const hasItems = items.length > 0;
    this.empty?.toggleAttribute('hidden', hasItems);
    this.summary?.toggleAttribute('hidden', !hasItems);
    if (!hasItems) {
      this.lines.innerHTML = '';
      return;
    }
    this.lines.innerHTML = items.map(item => `
      <article class="cart-line">
        <a class="cart-line-img" href="product.html?handle=${encodeURIComponent(item.productHandle || '')}">
          ${item.image ? `<img src="${this.escapeHtml(item.image)}" alt="${this.escapeHtml(item.productTitle)}" />` : ''}
        </a>
        <div>
          <a href="product.html?handle=${encodeURIComponent(item.productHandle || '')}"><h2 class="cart-line-title">${this.escapeHtml(item.productTitle)}</h2></a>
          <p class="cart-line-variant">${this.escapeHtml(item.variantTitle)}</p>
          <p class="cart-line-price">${this.formatMoney(item.price)}</p>
          <div class="cart-line-qty" aria-label="Quantidade">
            <button type="button" class="qty-btn" data-action="decrease" data-variant-id="${this.escapeHtml(item.variantId)}" aria-label="Diminuir quantidade">−</button>
            <span class="qty-value">${Number(item.quantity) || 1}</span>
            <button type="button" class="qty-btn" data-action="increase" data-variant-id="${this.escapeHtml(item.variantId)}" aria-label="Aumentar quantidade">+</button>
          </div>
        </div>
        <button type="button" class="cart-line-remove" data-action="remove" data-variant-id="${this.escapeHtml(item.variantId)}" aria-label="Remover item">
          <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </article>`).join('');
    if (this.subtotal) this.subtotal.textContent = this.formatMoney(cart.getTotal());
  }

  setCouponStatus(message, type = '') {
    if (!this.couponStatus) return;
    this.couponStatus.textContent = message;
    this.couponStatus.className = `coupon-status ${type}`.trim();
  }

  async createShopifyCart() {
    const coupon = (this.couponInput?.value || '').trim().toUpperCase();
    const mutation = `
      mutation CreateCart($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            checkoutUrl
            discountCodes { code applicable }
            cost {
              subtotalAmount { amount currencyCode }
              totalAmount { amount currencyCode }
            }
          }
          userErrors { field message }
          warnings { message }
        }
      }
    `;
    const lines = cart.items.map(item => ({
      merchandiseId: item.variantId,
      quantity: Math.max(1, Number(item.quantity) || 1),
    }));
    const input = { lines };
    if (coupon) input.discountCodes = [coupon];
    const data = await shopifyAPI.query(mutation, { input });
    const result = data?.cartCreate;
    if (result?.userErrors?.length) throw new Error(result.userErrors.map(error => error.message).join(' '));
    if (!result?.cart) throw new Error('A Shopify não conseguiu criar o carrinho.');
    return { cart: result.cart, coupon };
  }

  async applyCoupon() {
    const coupon = (this.couponInput?.value || '').trim();
    if (!coupon) {
      this.setCouponStatus('Digite um código de cupom.', 'error');
      this.couponInput?.focus();
      return;
    }
    this.applyCouponButton.disabled = true;
    this.applyCouponButton.textContent = 'VALIDANDO...';
    this.setCouponStatus('Validando cupom na Shopify...');
    try {
      const result = await this.createShopifyCart();
      const discount = result.cart.discountCodes?.find(item =>
        item.code.toLowerCase() === result.coupon.toLowerCase()
      );
      if (!discount?.applicable) {
        this.appliedCoupon = '';
        this.setCouponStatus('Cupom inválido ou não aplicável a estes produtos.', 'error');
        return;
      }
      this.appliedCoupon = result.coupon;
      this.couponInput.value = result.coupon;
      this.setCouponStatus(`Cupom ${result.coupon} aplicado. O desconto aparecerá no checkout.`, 'success');
    } catch (error) {
      console.error('Erro ao validar cupom:', error);
      this.appliedCoupon = '';
      this.setCouponStatus(`Não foi possível validar: ${error.message}`, 'error');
    } finally {
      this.applyCouponButton.disabled = false;
      this.applyCouponButton.textContent = 'APLICAR';
    }
  }

  async checkout() {
    if (!cart.items.length || !this.checkoutButton) return;
    const typedCoupon = (this.couponInput?.value || '').trim().toUpperCase();
    if (typedCoupon && typedCoupon !== this.appliedCoupon) {
      this.setCouponStatus('Clique em APLICAR para validar o cupom antes de continuar.', 'error');
      this.couponInput?.focus();
      return;
    }
    const originalText = this.checkoutButton.textContent;
    this.checkoutButton.disabled = true;
    this.checkoutButton.textContent = 'ABRINDO CHECKOUT...';
    try {
      const result = await this.createShopifyCart();
      if (typedCoupon) {
        const discount = result.cart.discountCodes?.find(item => item.code.toLowerCase() === typedCoupon.toLowerCase());
        if (!discount?.applicable) throw new Error('O cupom deixou de ser aplicável ao carrinho.');
      }
      if (!result.cart.checkoutUrl) throw new Error('A Shopify não retornou o endereço do checkout.');
      window.location.assign(result.cart.checkoutUrl);
    } catch (error) {
      console.error('Erro ao abrir checkout da Shopify:', error);
      this.setCouponStatus(`Não foi possível abrir o checkout: ${error.message}`, 'error');
      this.checkoutButton.disabled = false;
      this.checkoutButton.textContent = originalText;
    }
  }
  handleAction(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const variantId = button.dataset.variantId;
    const item = cart.items.find(entry => entry.variantId === variantId);
    if (!item) return;
    if (button.dataset.action === 'increase') cart.updateQuantity(variantId, item.quantity + 1);
    if (button.dataset.action === 'decrease') cart.updateQuantity(variantId, item.quantity - 1);
    if (button.dataset.action === 'remove') cart.removeItem(variantId);
  }
}

document.addEventListener('DOMContentLoaded', () => new CartPage());
