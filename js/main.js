/**
 * main.js - Script principal
 * Inicializa componentes e gerencia eventos globais
 */

// ===== LOADER =====
function hideLoader() {
  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('fade-out');
      setTimeout(() => {
        loader.style.display = 'none';
      }, 800);
    }, 500);
  }
}

// ===== NAVBAR =====
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.querySelector('.mobile-close');

  // Mobile menu toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    mobileClose.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });

    // Fechar menu ao clicar em link
    document.querySelectorAll('.mobile-menu a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // Navbar scroll effect
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 10) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }
}

// ===== SEARCH =====
function initSearch() {
  const searchTrigger = document.querySelector('.search-trigger');
  const searchBox = document.getElementById('searchBox');
  const searchInput = document.getElementById('searchInput');
  const closeSearchBtn = document.querySelector('.search-box button[onclick*="closeSearch"]');

  if (searchTrigger && searchBox) {
    searchTrigger.addEventListener('click', () => {
      searchBox.classList.toggle('open');
      searchTrigger.classList.toggle('active');
      if (searchBox.classList.contains('open')) {
        searchInput?.focus();
      }
    });

    if (closeSearchBtn) {
      closeSearchBtn.addEventListener('click', closeSearch);
    }

    // Fechar ao pressionar Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && searchBox.classList.contains('open')) {
        closeSearch();
      }
    });
  }
}

function toggleSearch() {
  const searchBox = document.getElementById('searchBox');
  const searchTrigger = document.querySelector('.search-trigger');
  searchBox?.classList.toggle('open');
  searchTrigger?.classList.toggle('active');
}

function closeSearch() {
  const searchBox = document.getElementById('searchBox');
  const searchTrigger = document.querySelector('.search-trigger');
  searchBox?.classList.remove('open');
  searchTrigger?.classList.remove('active');
}

// ===== BACK TO TOP =====
function initBackToTop() {
  const backTopBtn = document.getElementById('backTop');
  if (!backTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backTopBtn.classList.add('show');
    } else {
      backTopBtn.classList.remove('show');
    }
  });

  backTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== REVEAL ANIMATIONS =====
function initRevealAnimations() {
  const revealElements = document.querySelectorAll('.reveal');

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px',
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));
}

// ===== HERO ANIMATIONS =====
function initHeroAnimations() {
  const heroContent = document.getElementById('heroContent');
  if (heroContent) {
    setTimeout(() => {
      heroContent.classList.add('visible');
    }, 300);
  }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSearch();
  initBackToTop();
  initRevealAnimations();
  initHeroAnimations();
  
  // Atualizar carrinho
  if (typeof cart !== 'undefined') {
    cart.updateCartUI();
  }

  // Ocultar loader
  hideLoader();
});

// Listeners globais
window.addEventListener('load', () => {
  hideLoader();
});

// Função auxiliar para formatação de moeda
function formatCurrency(value) {
  return `R$ ${parseFloat(value).toFixed(2).replace('.', ',')}`;
}

// Função auxiliar para obter parâmetros de URL
function getURLParameter(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}
