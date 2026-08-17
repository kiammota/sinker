/**
 * product-page.js - Página de produto
 * Responsável por carregar o produto por handle, renderizar UI e permitir add-to-cart / buy-now.
 */

// Ajuda a montar thumbs
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}


function colorToCss(value) {
  const color = String(value || '').trim().toLowerCase();
  const colors = {
    preto: '#111111', black: '#111111', branco: '#ffffff', white: '#ffffff',
    azul: '#258cff', blue: '#258cff', vermelho: '#e53935', red: '#e53935',
    verde: '#2e9d50', green: '#2e9d50', amarelo: '#f5c400', yellow: '#f5c400',
    cinza: '#888888', grey: '#888888', gray: '#888888', rosa: '#e98aaa', pink: '#e98aaa',
    roxo: '#7547c7', purple: '#7547c7', marrom: '#795548', brown: '#795548',
    bege: '#d8c3a5', creme: '#f3ead3', laranja: '#f57c00', orange: '#f57c00'
  };
  return colors[color] || '#777777';
}
function getFirstVariant(product) {
  const edges = product?.variants?.edges || [];
  return edges.length ? edges[0].node : null;
}

function getFirstAvailableVariant(product) {
  const edges = product?.variants?.edges || [];
  return edges.find(e => e.node?.availableForSale)?.node || getFirstVariant(product);
}

class ProductPage {
  constructor() {
    this.productWrapper = document.getElementById('productWrapper');
    this.productNotFound = document.getElementById('productNotFound');

    this.mainImage = document.getElementById('productMainImage');
    this.gallery = document.getElementById('productGallery');

    this.titleEl = document.getElementById('productTitle');
    this.priceEl = document.getElementById('productPrice');
    this.optionsEl = document.getElementById('productOptions');
    this.stockMsgEl = document.getElementById('productStockMessage');
    this.descEl = document.getElementById('productDescription');

    this.addToCartBtn = document.getElementById('addToCartBtn');
    this.buyNowBtn = document.getElementById('buyNowBtn');

    this.currentProduct = null;
    this.selectedVariant = null;

    this.init();
  }

  async init() {
    if (typeof productManager === 'undefined') {
      console.warn('productManager não encontrado. Verifique o carregamento de js/products.js');
      return;
    }

    const handle = new URLSearchParams(window.location.search).get('handle');
    if (!handle) {
      this.showNotFound();
      return;
    }

    if (!shopifyAPI?.isReady()) {
      this.renderError('Shopify não configurada. Edite js/config.js com seu Storefront Token e domínio.');
      return;
    }

    this.setLoadingState(true);

    try {
      const product = await productManager.loadProductByHandle(handle);
      if (!product) {
        this.showNotFound();
        return;
      }

      this.currentProduct = product;
      this.selectedVariant = getFirstAvailableVariant(product);

      this.renderProduct(product);
      this.bindEvents();
      this.setLoadingState(false);

      // esconder loader de forma defensiva
      const loader = document.getElementById('loader');
      if (loader) loader.style.display = 'none';
    } catch (err) {
      console.error(err);
      this.renderError(`Erro ao carregar produto: ${err?.message || err}`);
      this.setLoadingState(false);
    }
  }

  setLoadingState(isLoading) {
    if (!this.addToCartBtn || !this.buyNowBtn) return;
    if (isLoading) {
      this.addToCartBtn.setAttribute('disabled', '');
      this.buyNowBtn.setAttribute('disabled', '');
    }
  }

  showNotFound() {
    this.productWrapper?.setAttribute('hidden', '');
    this.productNotFound?.removeAttribute('hidden');
  }

  renderError(message) {
    if (this.titleEl) this.titleEl.textContent = 'Erro';
    if (this.priceEl) this.priceEl.textContent = '';
    if (this.stockMsgEl) this.stockMsgEl.innerHTML = message;
    if (this.addToCartBtn) this.addToCartBtn.setAttribute('disabled', '');
    if (this.buyNowBtn) this.buyNowBtn.setAttribute('disabled', '');
  }

  renderProduct(product) {
    const imagesEdges = product?.images?.edges || [];
    const images = imagesEdges.map(edge => edge?.node?.url).filter(Boolean);
    const firstImageUrl = images[0] || '';

    this.titleEl.textContent = product.title || '';
    const priceAmount = this.selectedVariant?.price?.amount ?? product?.priceRange?.minVariantPrice?.amount ?? '0';
    this.priceEl.textContent = `R$ ${parseFloat(priceAmount).toFixed(2).replace('.', ',')}`;

    // descrição (usar texto para evitar quebra por HTML do admin)
    this.descEl.textContent = product.description ? product.description : '';

    // estoque
    const isAvailable = Boolean(this.selectedVariant?.availableForSale);
    this.stockMsgEl.textContent = isAvailable ? '' : 'Este produto/variação está indisponível.';

    // =======================
    // GALERIA (carrossel)
    // =======================
    this.currentImages = images;
    this.currentImageIndex = 0;

    const setMainImageByIndex = (idx, { animate = true } = {}) => {
      if (!this.mainImage) return;
      if (!images.length) return;
      const safeIdx = ((idx % images.length) + images.length) % images.length;
      this.currentImageIndex = safeIdx;

      const url = images[safeIdx];
      if (!url) return;

      if (animate) {
        this.transitionMainImage(url, product.title || '');
      } else {
        this.mainImage.src = url;
        this.mainImage.alt = product.title || '';
      }
    };

    // imagem principal inicial
    setMainImageByIndex(0, { animate: false });

    // botões de passar/voltar + indicador
    if (this.gallery) {
      this.gallery.innerHTML = '';

      // só renderiza controles se tiver mais de 1 imagem
      if (images.length > 1) {
        const controls = document.createElement('div');
        controls.className = 'product-gallery-controls';
        controls.innerHTML = `
          <button type="button" class="gallery-nav gallery-prev" aria-label="Imagem anterior">←</button>
          <div class="gallery-center">
            <div class="product-view-switch" aria-label="Visual da camisa">
              <button type="button" class="view-button active" data-image-index="0">FRENTE</button>
              <button type="button" class="view-button" data-image-index="1">COSTAS</button>
            </div>
            <div class="gallery-counter" aria-live="polite"></div>
          </div>
          <button type="button" class="gallery-nav gallery-next" aria-label="Próxima imagem">→</button>
        `;

        const counterEl = controls.querySelector('.gallery-counter');
        const updateCounter = () => {
          if (counterEl) counterEl.textContent = `${this.currentImageIndex + 1} / ${images.length}`;
        };
        updateCounter();

        const prevBtn = controls.querySelector('.gallery-prev');
        const nextBtn = controls.querySelector('.gallery-next');

        prevBtn?.addEventListener('click', () => {
          setMainImageByIndex(this.currentImageIndex - 1);
          updateCounter();
        });
        nextBtn?.addEventListener('click', () => {
          setMainImageByIndex(this.currentImageIndex + 1);
          updateCounter();
        });

        // swipe simples (mobile)
        let startX = null;
        this.mainImage?.addEventListener('touchstart', (e) => {
          if (!e.touches?.length) return;
          startX = e.touches[0].clientX;
        }, { passive: true });
        this.mainImage?.addEventListener('touchend', (e) => {
          if (startX === null) return;
          const endX = e.changedTouches?.[0]?.clientX;
          const deltaX = (endX ?? startX) - startX;
          startX = null;

          if (Math.abs(deltaX) < 35) return;
          if (deltaX > 0) {
            setMainImageByIndex(this.currentImageIndex - 1);
          } else {
            setMainImageByIndex(this.currentImageIndex + 1);
          }
          updateCounter();
        });

        controls.querySelectorAll('.view-button').forEach(button => {
          button.addEventListener('click', () => {
            const imageIndex = Number(button.dataset.imageIndex);
            if (imageIndex >= images.length) return;
            setMainImageByIndex(imageIndex);
            updateCounter();
            controls.querySelectorAll('.view-button').forEach(item => item.classList.remove('active'));
            button.classList.add('active');
          });
        });
        const viewSwitch = controls.querySelector('.product-view-switch');
        const isPoloProduct = /polo/i.test(`${product.title || ''} ${product.handle || ''}`);
        if (viewSwitch && isPoloProduct) viewSwitch.remove();
        const backButton = controls.querySelector('[data-image-index="1"]');
        if (backButton && images.length < 2) backButton.disabled = true;
        this.mainImage?.parentElement?.querySelector('.product-gallery-controls')?.remove();
        this.mainImage?.parentElement?.appendChild(controls);
      } else {
        // 1 imagem: evita “stack” de thumbs e deixa mais limpo
        this.gallery.innerHTML = '<div class="gallery-single-spacer"></div>';
      }
    }

    // =======================
    // Seletores por opção da Shopify (Cor, Tamanho etc.).
    if (this.optionsEl) {
      this.optionsEl.innerHTML = '';
      const variants = (product?.variants?.edges || []).map(edge => edge.node).filter(Boolean);
      const hasStructuredOptions = variants.some(variant => variant.selectedOptions?.length);

      if (variants.length && hasStructuredOptions) {
        const optionNames = [...new Set(variants.flatMap(variant =>
          (variant.selectedOptions || [])
            .filter(option => !(/^title$/i.test(option.name) && /^default title$/i.test(option.value)))
            .map(option => option.name)
        ))];
        const selections = {};
        if (optionNames.length) {
          this.selectedVariant = null;
          this.stockMsgEl.textContent = 'Selecione ' + optionNames.join(' e ') + ' para continuar.';
        }

        const renderOptionSelectors = () => {
          this.optionsEl.innerHTML = '';
          optionNames.forEach(optionName => {
            const fieldset = document.createElement('fieldset');
            fieldset.className = 'product-option-group';
            const legend = document.createElement('legend');
            legend.className = 'variant-label';
            legend.textContent = `Selecione ${optionName}:`;
            fieldset.appendChild(legend);

            const group = document.createElement('div');
            group.className = 'variant-options';
            const values = [...new Set(variants.map(variant =>
              variant.selectedOptions?.find(option => option.name === optionName)?.value
            ).filter(Boolean))];

            values.forEach(value => {
              const compatibleVariants = variants.filter(variant =>
                variant.selectedOptions?.some(option => option.name === optionName && option.value === value)
              );
              const isAvailable = compatibleVariants.some(variant => variant.availableForSale);
              const button = document.createElement('button');
              button.type = 'button';
              button.className = 'variant-choice';
              button.classList.toggle('active', selections[optionName] === value);
              button.disabled = !isAvailable;
              button.setAttribute('aria-pressed', String(selections[optionName] === value));

              if (/cor|color/i.test(optionName)) {
                const swatch = document.createElement('span');
                swatch.className = 'color-swatch';
                swatch.style.setProperty('--swatch-color', colorToCss(value));
                button.appendChild(swatch);
              }
              button.append(document.createTextNode(value));
              button.addEventListener('click', () => {
                selections[optionName] = value;
                const exact = variants.find(variant =>
                  variant.availableForSale && optionNames.every(name =>
                    variant.selectedOptions?.some(option => option.name === name && option.value === selections[name])
                  )
                );
                const allOptionsSelected = optionNames.every(name => selections[name]);
                this.selectedVariant = allOptionsSelected ? (exact || null) : null;
                if (this.selectedVariant) {
                  this.updateVariantUI();
                } else {
                  this.stockMsgEl.textContent = allOptionsSelected
                    ? 'Esta combinação está indisponível.'
                    : 'Selecione ' + optionNames.filter(name => !selections[name]).join(' e ') + ' para continuar.';
                  if (this.addToCartBtn) this.addToCartBtn.disabled = true;
                  if (this.buyNowBtn) this.buyNowBtn.disabled = true;
                }
                if (this.selectedVariant?.image?.url && this.mainImage) {
                  this.transitionMainImage(
                    this.selectedVariant.image.url,
                    this.selectedVariant.image.altText || product.title || ''
                  );
                }
                renderOptionSelectors();
              });
              group.appendChild(button);
            });
            fieldset.appendChild(group);
            this.optionsEl.appendChild(fieldset);
          });
        };
        renderOptionSelectors();
      } else if (
        variants.length &&
        !(variants.length === 1 && /^default title$/i.test(variants[0].title || ''))
      ) {
        const label = document.createElement('p');
        label.className = 'variant-label';
        label.textContent = 'Selecione a variação:';
        this.optionsEl.appendChild(label);
        const group = document.createElement('div');
        group.className = 'variant-options';
        variants.forEach(variant => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'variant-choice';
          button.textContent = variant.title || 'Variação';
          button.disabled = !variant.availableForSale;
          button.classList.toggle('active', this.selectedVariant?.id === variant.id);
          button.addEventListener('click', () => {
            this.selectedVariant = variant;
            this.updateVariantUI();
            group.querySelectorAll('.variant-choice').forEach(item => item.classList.remove('active'));
            button.classList.add('active');
          });
          group.appendChild(button);
        });
        this.optionsEl.appendChild(group);
      }
    }
    const variantsPanel = document.getElementById('productVariantsPanel');
    if (variantsPanel) {
      const hasRealOptions = Boolean(this.optionsEl?.children.length);
      const hasStockMessage = Boolean(this.stockMsgEl?.textContent?.trim());
      variantsPanel.hidden = !hasRealOptions && !hasStockMessage;
    }
    // buttons
    const canBuy = Boolean(this.selectedVariant?.availableForSale);
    this.addToCartBtn?.toggleAttribute?.('disabled', !canBuy);
    this.buyNowBtn?.toggleAttribute?.('disabled', !canBuy);

    // fallback: toggleAttribute pode não existir em alguns ambientes
    if (this.addToCartBtn) this.addToCartBtn.disabled = !canBuy;
    if (this.buyNowBtn) this.buyNowBtn.disabled = !canBuy;
  }

  transitionMainImage(url, alt = '') {
    if (!this.mainImage || !url || this.mainImage.src === url) return;
    const container = this.mainImage.parentElement;
    const nextImage = new Image();
    container?.classList.add('is-switching');

    const applyImage = () => {
      window.setTimeout(() => {
        this.mainImage.src = url;
        this.mainImage.alt = alt;
        requestAnimationFrame(() => {
          container?.classList.remove('is-switching');
          container?.classList.add('image-arrived');
          window.setTimeout(() => container?.classList.remove('image-arrived'), 500);
        });
      }, 120);
    };

    nextImage.onload = applyImage;
    nextImage.onerror = applyImage;
    nextImage.src = url;
  }
  updateVariantUI() {
    if (!this.selectedVariant) return;

    const priceAmount = this.selectedVariant?.price?.amount ?? '0';
    this.priceEl.textContent = `R$ ${parseFloat(priceAmount).toFixed(2).replace('.', ',')}`;

    const isAvailable = Boolean(this.selectedVariant?.availableForSale);
    this.stockMsgEl.textContent = isAvailable ? '' : 'Este produto/variação está indisponível.';

    if (this.addToCartBtn) this.addToCartBtn.disabled = !isAvailable;
    if (this.buyNowBtn) this.buyNowBtn.disabled = !isAvailable;
  }

  bindEvents() {
    if (this.addToCartBtn) {
      this.addToCartBtn.addEventListener('click', () => {
        this.addToCart();
      });
    }

    if (this.buyNowBtn) {
      this.buyNowBtn.addEventListener('click', () => {
        this.buyNow();
      });
    }
  }

  addToCart() {
    if (!this.currentProduct || !this.selectedVariant) return;

    cart.addItem(this.currentProduct, this.selectedVariant, 1);

    // feedback visual rápido (badge já é atualizado por cart.js)
    try {
      const toast = document.createElement('div');
      toast.className = 'toast-success';
      toast.textContent = 'Adicionado ao carrinho!';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 1200);
    } catch (_) {}
  }

  buyNow() {
    this.addToCart();
    window.location.href = 'cart.html';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('productWrapper')) {
    new ProductPage();
  }
});

