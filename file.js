
const PRODUCTS = [
  { id: 1, name: "Aurora Sneakers", price: 2599, category: "Footwear", rating: 4.6, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1200&auto=format&fit=crop", tags: ["new","bestseller"], stock: 18 },
  { id: 2, name: "Nimbus Hoodie", price: 1899, category: "Apparel", rating: 4.4, image: "https://cdn11.bigcommerce.com/s-mrkn324fu0/images/stencil/original/products/1675/7352/NHF__64264.1625855551.jpg?c=2", tags: ["new"], stock: 32 },
  { id: 3, name: "Echo Wireless Buds", price: 3499, category: "Electronics", rating: 4.2, image: "https://cdn.mos.cms.futurecdn.net/mYzgt2CBTJ7cZzn93YpZjR-1200-80.jpg", tags: ["hot"], stock: 12 },
  { id: 4, name: "Comet Backpack", price: 1499, category: "Bags", rating: 4.1, image: "https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=1200&auto=format&fit=crop", tags: ["eco"], stock: 20 },
  { id: 5, name: "Pulse Smartwatch", price: 4999, category: "Electronics", rating: 4.7, image: "https://images.unsplash.com/photo-1511735111819-9a3f7709049c?q=80&w=1200&auto=format&fit=crop", tags: ["bestseller"], stock: 9 },
  { id: 6, name: "Glide Running Tee", price: 999, category: "Apparel", rating: 4.0, image: "https://assets.adidas.com/images/w_940,f_auto,q_auto/44544699d2b44fd3afc2afd7dfb3ab3a_9366/IN1157_HM8.jpg", tags: [], stock: 40 },
  { id: 7, name: "Orbit Sunglasses", price: 1299, category: "Accessories", rating: 4.3, image: "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?q=80&w=1200&auto=format&fit=crop", tags: ["new"], stock: 15 },
  { id: 8, name: "Zen Yoga Mat", price: 899, category: "Fitness", rating: 4.5, image: "https://cdn.fcglcdn.com/brainbees/images/products/zoom/20395060a.webp", tags: ["eco"], stock: 25 }
];

const formatINR = (n) => `₹${n.toLocaleString('en-IN')}`;

const state = {
  query: "",
  category: "all",
  sort: "featured",
  maxPrice: 10000,
  cart: JSON.parse(localStorage.getItem('cart') || '{}') 
};

const els = {
  grid: document.getElementById('productsGrid'),
  search: document.getElementById('searchInput'),
  category: document.getElementById('categorySelect'),
  sort: document.getElementById('sortSelect'),
  priceRange: document.getElementById('priceRange'),
  priceValue: document.getElementById('priceValue'),
  cartBtn: document.getElementById('openCartBtn'),
  cartDrawer: document.getElementById('cartDrawer'),
  overlay: document.getElementById('overlay'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  cartItems: document.getElementById('cartItems'),
  subtotal: document.getElementById('subtotal'),
  delivery: document.getElementById('delivery'),
  grandTotal: document.getElementById('grandTotal'),
  cartCount: document.getElementById('cartCount'),
  clearCartBtn: document.getElementById('clearCartBtn'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  year: document.getElementById('year'),
};


const PLACEHOLDER_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b0f14"/>
        <stop offset="100%" stop-color="#10161f"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <g fill="#9fb3c8" font-family="Inter, Arial, sans-serif" text-anchor="middle">
      <text x="400" y="300" font-size="28">No Image</text>
    </g>
  </svg>`
);




const maxPrice = Math.max(...PRODUCTS.map(p => p.price), 10000);
els.priceRange.max = maxPrice;
els.priceRange.value = state.maxPrice;
els.priceValue.textContent = ` — ${formatINR(state.maxPrice)}`;


function getFiltered() {
  let list = PRODUCTS.filter(p =>
    (state.category === 'all' || p.category === state.category) &&
    p.price <= state.maxPrice &&
    p.name.toLowerCase().includes(state.query.toLowerCase())
  );
  switch (state.sort) {
    case 'price-asc': list.sort((a,b) => a.price - b.price); break;
    case 'price-desc': list.sort((a,b) => b.price - a.price); break;
    case 'rating-desc': list.sort((a,b) => b.rating - a.rating); break;
    case 'name-asc': list.sort((a,b) => a.name.localeCompare(b.name)); break;
    default: break;
  }
  return list;
}

function renderProducts() {
  const list = getFiltered();
  els.grid.innerHTML = '';
  if (!list.length) {
    els.grid.innerHTML = `<div class="card" style="padding:1rem; text-align:center;">No products found.</div>`;
    return;
  }
  for (const p of list) {
    const inCart = state.cart[p.id] || 0;
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `
      <img alt="${p.name}" loading="lazy" referrerpolicy="no-referrer" crossorigin="anonymous">
      <div class="card-body">
        <div class="card-title">${p.name}</div>
        <div class="card-meta">
          <span class="price">${formatINR(p.price)}</span>
          <span class="rating">⭐ ${p.rating.toFixed(1)}</span>
        </div>
        <div class="tags">${(p.tags||[]).map(t => `<span class='tag'>${t}</span>`).join('')}</div>
        <div class="actions">
          ${inCart ? `
            <div class="qty">
              <button data-action="dec" data-id="${p.id}">−</button>
              <span>${inCart}</span>
              <button data-action="inc" data-id="${p.id}">+</button>
            </div>
          ` : `
            <button class="btn primary" data-action="add" data-id="${p.id}">Add to Cart</button>
          `}
        </div>
      </div>
    `;
    const img = el.querySelector('img');
    img.src = (p.image && p.image.trim()) ? p.image : PLACEHOLDER_IMG;
    img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMG; };
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      if (action === 'add') updateCart(id, 1);
      if (action === 'inc') updateCart(id, (state.cart[id]||0) + 1);
      if (action === 'dec') updateCart(id, (state.cart[id]||0) - 1);
    });
    els.grid.appendChild(el);
  }
}

function updateCart(id, qty) {
  if (qty <= 0) delete state.cart[id];
  else state.cart[id] = qty;
  localStorage.setItem('cart', JSON.stringify(state.cart));
  renderProducts(); renderCart(); updateBadge();
}

function renderCart() {
  els.cartItems.innerHTML = '';
  const ids = Object.keys(state.cart);
  if (!ids.length) {
    els.cartItems.innerHTML = '<div class="card" style="padding:1rem; text-align:center;">Your cart is empty.</div>';
  }
  let subtotal = 0;
  for (const id of ids) {
    const p = PRODUCTS.find(x => x.id === Number(id));
    const qty = state.cart[id];
    const line = p.price * qty;
    subtotal += line;
    const item = document.createElement('div');
    item.className = 'cart-item';
    item.innerHTML = `
      <img alt="${p.name}" loading="lazy" referrerpolicy="no-referrer" crossorigin="anonymous">
      <div>
        <div class="name">${p.name}</div>
        <div class="muted">${formatINR(p.price)} × ${qty}</div>
      </div>
      <div style="display:grid; gap:.4rem; justify-items:end;">
        <div class="price">${formatINR(line)}</div>
        <div class="qty">
          <button data-action="dec" data-id="${p.id}">−</button>
          <span>${qty}</span>
          <button data-action="inc" data-id="${p.id}">+</button>
        </div>
      </div>
    `;
    const img = item.querySelector('img');
    img.src = (p.image && p.image.trim()) ? p.image : PLACEHOLDER_IMG;
    img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMG; };
    item.addEventListener('click', (e) => {
      const btn = e.target.closest('button'); if (!btn) return;
      const id = Number(btn.dataset.id);
      const act = btn.dataset.action;
      if (act === 'inc') updateCart(id, state.cart[id] + 1);
      if (act === 'dec') updateCart(id, state.cart[id] - 1);
    });
    els.cartItems.appendChild(item);
  }
  const delivery = subtotal ? 99 : 0;
  els.subtotal.textContent = formatINR(subtotal);
  els.delivery.textContent = formatINR(delivery);
  els.grandTotal.textContent = formatINR(subtotal + delivery);
}

function updateBadge() {
  const count = Object.values(state.cart).reduce((a,b) => a + b, 0);
  els.cartCount.textContent = count;
}

function openCart(open) {
  els.cartDrawer.classList.toggle('open', open);
  els.overlay.hidden = !open;
  els.cartDrawer.setAttribute('aria-hidden', (!open).toString());
}

function initEvents() {
  els.search.addEventListener('input', e => { state.query = e.target.value; renderProducts(); });
  els.category.addEventListener('change', e => { state.category = e.target.value; renderProducts(); });
  els.sort.addEventListener('change', e => { state.sort = e.target.value; renderProducts(); });
  els.priceRange.addEventListener('input', e => { state.maxPrice = Number(e.target.value); els.priceValue.textContent = ` — ${formatINR(state.maxPrice)}`; renderProducts(); });
  els.cartBtn.addEventListener('click', () => openCart(true));
  els.closeCartBtn.addEventListener('click', () => openCart(false));
  els.overlay.addEventListener('click', () => openCart(false));
  els.clearCartBtn.addEventListener('click', () => { state.cart = {}; localStorage.removeItem('cart'); renderProducts(); renderCart(); updateBadge(); });
  els.checkoutBtn.addEventListener('click', () => alert('Demo checkout — connect to backend for real orders.'));
  els.year.textContent = new Date().getFullYear();
}

(function start(){
  // fill categories
  const cats = new Set(PRODUCTS.map(p => p.category));
  for (const c of cats) {
    const opt = document.createElement('option'); opt.value = c; opt.textContent = c;
    els.category.appendChild(opt);
  }
  renderProducts(); renderCart(); updateBadge(); initEvents();
})();