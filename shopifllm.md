<script type="module" src="https://cdn.shopify.com/storefront/web-components.js"></script>

<shopify-store store-domain="mock.shop" country="US" language="en"></shopify-store>

<div class="storefront-layout">
  <!-- Top Navigation / Header -->
  <header class="storefront-header">
    <div class="header-container">
      <h1 class="store-logo">STREETWEAR STORE</h1>
      <button class="cart-trigger-button" onclick="document.getElementById('main-cart').showModal();" aria-label="Open Cart">
        <span>Cart</span>
        <svg class="cart-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
      </button>
    </div>
  </header>

  <!-- Main Product Section -->
  <main class="main-content">
    <div class="section-title-container">
      <h2 class="section-title">New Arrivals</h2>
      <p class="section-subtitle">Premium quality basics, built for movement.</p>
    </div>

    <!-- Product Grid -->
    <div class="product-grid">
      <!-- Product Card 1: Hoodie -->
      <div class="product-card">
        <shopify-context type="product" handle="hoodie">
          <template>
            <div class="product-card__container">
              <div class="product-card__media">
                <shopify-media width="360" height="360" query="product.selectedOrFirstAvailableVariant.image" layout="constrained" aspect-ratio="1"></shopify-media>
              </div>
              <div class="product-card__details">
                <h3 class="product-card__title">
                  <shopify-data query="product.title"></shopify-data>
                </h3>
                <div class="product-card__price">
                  <shopify-money query="product.selectedOrFirstAvailableVariant.price"></shopify-money>
                </div>
                <button
                  class="product-card__view-button"
                  onclick="document.getElementById('product-modal').showModal(); document.getElementById('product-modal-context').update(event);"
                >
                  View Product
                </button>
              </div>
            </div>
          </template>
        </shopify-context>
      </div>

      <!-- Product Card 2: Sweatpants -->
      <div class="product-card">
        <shopify-context type="product" handle="sweatpants">
          <template>
            <div class="product-card__container">
              <div class="product-card__media">
                <shopify-media width="360" height="360" query="product.selectedOrFirstAvailableVariant.image" layout="constrained" aspect-ratio="1"></shopify-media>
              </div>
              <div class="product-card__details">
                <h3 class="product-card__title">
                  <shopify-data query="product.title"></shopify-data>
                </h3>
                <div class="product-card__price">
                  <shopify-money query="product.selectedOrFirstAvailableVariant.price"></shopify-money>
                </div>
                <button
                  class="product-card__view-button"
                  onclick="document.getElementById('product-modal').showModal(); document.getElementById('product-modal-context').update(event);"
                >
                  View Product
                </button>
              </div>
            </div>
          </template>
        </shopify-context>
      </div>

      <!-- Product Card 3: Puffer -->
      <div class="product-card">
        <shopify-context type="product" handle="puffer">
          <template>
            <div class="product-card__container">
              <div class="product-card__media">
                <shopify-media width="360" height="360" query="product.selectedOrFirstAvailableVariant.image" layout="constrained" aspect-ratio="1"></shopify-media>
              </div>
              <div class="product-card__details">
                <h3 class="product-card__title">
                  <shopify-data query="product.title"></shopify-data>
                </h3>
                <div class="product-card__price">
                  <shopify-money query="product.selectedOrFirstAvailableVariant.price"></shopify-money>
                </div>
                <button
                  class="product-card__view-button"
                  onclick="document.getElementById('product-modal').showModal(); document.getElementById('product-modal-context').update(event);"
                >
                  View Product
                </button>
              </div>
            </div>
          </template>
        </shopify-context>
      </div>
    </div>
  </main>
</div>

<!-- Shopify Cart Element -->
<shopify-cart id="main-cart"></shopify-cart>

<!-- Unified Product Details Modal (Centered) -->
<dialog id="product-modal" class="product-modal">
  <shopify-context id="product-modal-context" type="product" wait-for-update>
    <template>
      <div class="product-modal__container">
        <div class="product-modal__close-container">
          <button class="product-modal__close" onclick="document.getElementById('product-modal').close();" aria-label="Close details">✕</button>
        </div>
        <div class="product-modal__content">
          <div class="product-modal__layout">
            <div class="product-modal__media">
              <shopify-media width="480" height="480" query="product.selectedOrFirstAvailableVariant.image" layout="constrained" aspect-ratio="1"></shopify-media>
            </div>
            <div class="product-modal__details">
              <div class="product-modal__header">
                <span class="product-modal__vendor">
                  <shopify-data query="product.vendor"></shopify-data>
                </span>
                <h2 class="product-modal__title">
                  <shopify-data query="product.title"></shopify-data>
                </h2>
                <div class="product-modal__price-container">
                  <shopify-money query="product.selectedOrFirstAvailableVariant.price"></shopify-money>
                </div>
              </div>
              
              <div class="product-modal__selector">
                <shopify-variant-selector></shopify-variant-selector>
              </div>

              <div class="product-modal__buttons">
                <button
                  class="product-modal__add-button"
                  onclick="document.getElementById('main-cart').addLine(event).showModal();"
                  shopify-attr--disabled="!product.selectedOrFirstAvailableVariant.availableForSale"
                >
                  Add to Cart
                </button>
                <button
                  class="product-modal__buy-button"
                  onclick="document.querySelector('shopify-store').buyNow(event);"
                  shopify-attr--disabled="!product.selectedOrFirstAvailableVariant.availableForSale"
                >
                  Buy Now
                </button>
              </div>
              <div class="product-modal__description">
                <span class="product-modal__description-text">
                  <shopify-data query="product.descriptionHtml"></shopify-data>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </shopify-context>
</dialog>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

  :root {
    --bg-primary: #ffffff;
    --text-primary: #121212;
    --text-secondary: #545454;
    --border-color: #e5e5e5;
    --accent-color: #000000;
    --accent-hover: #2b2b2b;
    --accent-light: #f5f5f5;
    --focus-ring: 0 0 0 3px rgba(0, 0, 0, 0.2);
  }

  body {
    margin: 0;
    font-family: 'Outfit', sans-serif;
    background-color: var(--bg-primary);
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
  }

  /* Header Styles */
  .storefront-header {
    border-bottom: 1px solid var(--border-color);
    position: sticky;
    top: 0;
    background-color: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    z-index: 10;
  }

  .header-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .store-logo {
    font-size: 1.5rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    margin: 0;
  }

  .cart-trigger-button {
    background-color: var(--accent-color);
    color: #ffffff;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 50px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: background-color 0.2s ease, transform 0.1s ease;
  }

  .cart-trigger-button:hover {
    background-color: var(--accent-hover);
  }

  .cart-trigger-button:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  /* Main Grid Content */
  .main-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 4rem 2rem;
  }

  .section-title-container {
    text-align: center;
    margin-bottom: 3.5rem;
  }

  .section-title {
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    letter-spacing: -0.02em;
  }

  .section-subtitle {
    color: var(--text-secondary);
    font-size: 1.1rem;
    margin: 0;
  }

  /* Grid Layout (no auto-fill as per tips) */
  .product-grid {
    display: grid;
    grid-template-columns: repeat(1, minmax(0, 1fr));
    gap: 2.5rem;
  }

  @media (min-width: 640px) {
    .product-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (min-width: 1024px) {
    .product-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  /* Product Card style (full image, proper whitespace, accessibility) */
  .product-card {
    background-color: #ffffff;
    border: 1px solid var(--border-color);
    border-radius: 12px;
    overflow: hidden;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .product-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
  }

  .product-card__container {
    display: flex;
    flex-direction: column;
    padding: 1.5rem;
    height: 100%;
    box-sizing: border-box;
  }

  .product-card__media {
    width: 100%;
    background-color: var(--accent-light);
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .product-card__media img {
    max-width: 100%;
    height: auto;
    object-fit: contain; /* Full image without cropping */
    display: block;
  }

  .product-card__details {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 1.5rem;
    flex-grow: 1;
  }

  .product-card__title {
    font-size: 1.2rem;
    font-weight: 600;
    margin: 0;
    color: var(--text-primary);
    line-height: 1.4;
  }

  .product-card__price {
    font-size: 1.1rem;
    font-weight: 500;
    color: var(--text-primary);
  }

  .product-card__view-button {
    background-color: #ffffff;
    color: var(--text-primary);
    border: 2px solid var(--text-primary);
    border-radius: 8px;
    padding: 0.85rem 1.5rem;
    font-size: 0.9rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;
    margin-top: auto;
    min-height: 48px; /* Touch target minimum height */
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .product-card__view-button:hover {
    background-color: var(--accent-color);
    color: #ffffff;
  }

  .product-card__view-button:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  /* Centered Modal Styles */
  .product-modal {
    padding: 0;
    border-radius: 16px;
    border: none;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.15);
    max-width: 860px;
    width: 90%;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
    overflow: hidden;
  }

  .product-modal::backdrop {
    background-color: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
  }

  .product-modal__container {
    padding: 2.5rem;
    position: relative;
    box-sizing: border-box;
    max-height: 90vh;
    overflow-y: auto;
  }

  .product-modal__close-container {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    z-index: 5;
  }

  .product-modal__close {
    background-color: var(--accent-light);
    border: none;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    font-size: 1.1rem;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s ease;
  }

  .product-modal__close:hover {
    background-color: var(--border-color);
  }

  .product-modal__close:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .product-modal__content {
    width: 100%;
  }

  .product-modal__layout {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
  }

  @media (min-width: 768px) {
    .product-modal__layout {
      flex-direction: row;
    }
  }

  .product-modal__media {
    flex: 1 1 50%;
    background-color: var(--accent-light);
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .product-modal__media img {
    max-width: 100%;
    height: auto;
    object-fit: contain;
    display: block;
  }

  .product-modal__details {
    flex: 1 1 50%;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    justify-content: center;
  }

  .product-modal__header {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .product-modal__vendor {
    color: var(--text-secondary);
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    font-size: 0.8rem;
  }

  .product-modal__title {
    font-size: 2rem;
    font-weight: 700;
    margin: 0;
    line-height: 1.2;
    color: var(--text-primary);
  }

  .product-modal__price-container {
    font-weight: 600;
    font-size: 1.4rem;
    color: var(--text-primary);
    margin-top: 0.5rem;
  }

  .product-modal__selector {
    border-top: 1px solid var(--border-color);
    border-bottom: 1px solid var(--border-color);
    padding: 1.5rem 0;
  }

  .product-modal__buttons {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .product-modal__buttons button {
    font-size: 0.95rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 1rem;
    border-radius: 8px;
    cursor: pointer;
    min-height: 50px;
    width: 100%;
    transition: background-color 0.2s ease, opacity 0.2s ease;
  }

  .product-modal__add-button {
    background-color: var(--accent-color);
    color: #ffffff;
    border: none;
  }

  .product-modal__add-button:hover {
    background-color: var(--accent-hover);
  }

  .product-modal__add-button:disabled,
  .product-modal__buy-button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .product-modal__buy-button {
    background-color: #ffffff;
    color: var(--text-primary);
    border: 2px solid var(--text-primary);
  }

  .product-modal__buy-button:hover {
    background-color: var(--accent-light);
  }

  .product-modal__description-text {
    font-size: 0.95rem;
    line-height: 1.6;
    color: var(--text-secondary);
  }

  /* Cart Styling Overrides */
  shopify-cart::part(dialog) {
    border-radius: 12px;
    border: none;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
    max-width: 480px;
  }

  shopify-cart::part(primary-button) {
    background-color: var(--accent-color);
    color: #ffffff;
    border-radius: 8px;
    font-weight: 700;
    padding: 1rem;
    font-family: 'Outfit', sans-serif;
  }

  shopify-cart::part(secondary-button) {
    background-color: #ffffff;
    color: var(--text-primary);
    fill: var(--text-primary); /* Crucial as per Technical Tips */
    border: 2px solid var(--text-primary);
    border-radius: 8px;
    font-weight: 600;
  }
</style>
