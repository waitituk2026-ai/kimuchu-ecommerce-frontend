// frontend/store/store.js
const API_BASE = 'http://localhost:3000/api/products';

const productList = document.getElementById('productList');
const cartCount = document.getElementById('cartCount');

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  cartCount.innerText = cart.reduce((s, it) => s + (it.qty || 0), 0);
}

function addToCart(product) {
  const cart = getCart();
  const found = cart.find(i => String(i._id) === String(product._id));
  if (found) found.qty = (found.qty || 0) + 1;
  else {
    // clone product object safely and set qty
    const p = {
      _id: product._id,
      name: product.name,
      price: product.price,
      description: product.description,
      image: product.image,
      category: product.category,
      qty: 1
    };
    cart.push(p);
  }
  saveCart(cart);
  alert('Added to cart ✅');
}

async function fetchProducts() {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    renderProducts(data);
  } catch (err) {
    if (productList) productList.innerHTML = '<p class="error">Failed to load products.</p>';
    console.error(err);
  }
}

function escapeHtml(s = '') {
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function renderProducts(items) {
  if (!productList) return;
  if (!items || items.length === 0) {
    productList.innerHTML = '<p>No products yet.</p>';
    return;
  }
  productList.innerHTML = items.map(p => {
    const imgSrc = p.image && p.image.length ? p.image : 'https://via.placeholder.com/600x400?text=No+Image';
    return `
      <article class="card">
        <div class="img-wrapper">
          <img class="product-img" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" />
        </div>
        <h3>${escapeHtml(p.name)}</h3>
        <p class="price">KES ${Number(p.price || 0).toFixed(2)}</p>
        <p class="desc">${escapeHtml(p.description || '')}</p>
        <div class="actions">
          <button data-id="${p._id}" class="add">Add to cart</button>
        </div>
      </article>
    `;
  }).join('');

  // attach listeners
  document.querySelectorAll('.add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      const product = items.find(x => String(x._id) === String(id));
      if (product) addToCart(product);
      else alert('Product not found');
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  saveCart(getCart()); // init count
  fetchProducts();
});
