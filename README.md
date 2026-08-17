# Sinker — Loja Streetwear (Landing + Nuvemshop)

Site institucional da Sinker. O front-end é HTML5, CSS3 e JavaScript puro.
O **catálogo, carrinho e checkout** ficam 100% na **Nuvemshop**:

- Loja: https://sinkercompany.lojavirtualnuvem.com.br/
- Produtos: https://sinkercompany.lojavirtualnuvem.com.br/produtos/
- Contato: https://sinkercompany.lojavirtualnuvem.com.br/contato/

Este site funciona como vitrine/landing. Todos os botões de compra, shop e carrinho apontam para a Nuvemshop.

## O que foi removido

- Integração Shopify (Storefront API / GraphQL)
- `js/shopify.js` e lógica de carrinho local ligada à Shopify
- Páginas de produto/coleção/carrinho/busca agora redirecionam para a Nuvemshop

## Como rodar

Basta abrir `index.html` no navegador ou servir a pasta com qualquer servidor estático (Live Server, Vercel, Netlify, etc.). Não há dependência de API nem de build.

## Estrutura principal

```
index.html          → Landing page (vitrine)
cart.html           → Redirect → Nuvemshop /carrinho/
roupas.html         → Redirect → Nuvemshop /produtos/
product.html        → Redirect → Nuvemshop /produtos/
collection.html     → Redirect → Nuvemshop /produtos/
search.html         → Redirect → Nuvemshop /produtos/
js/config.js        → URLs da Nuvemshop
js/main.js          → UI (navbar, loader, animações)
css/                → Estilos
assets/             → Imagens e logo
```

## Contato / suporte

- Instagram: https://www.instagram.com/sinkerfits/
- Contato na loja: https://sinkercompany.lojavirtualnuvem.com.br/contato/
