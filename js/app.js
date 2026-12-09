/**
 * AuraGoods — Main Application Logic
 * -----------------------------------
 * Handles rendering product cards, category filtering, mobile navigation,
 * shopping cart state (saved in localStorage), and the slide-out cart drawer.
 */

// 1. State
const CART_STORAGE_KEY = "auragoods_cart";
let activeCategory = "All";
let cart = loadCart();
let toastTimer = null;

// 2. DOM Elements
const productGrid = document.getElementById("productGrid");
const filterBar = document.getElementById("filterBar");
const cartToggleBtn = document.getElementById("cartToggleBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItemsContainer = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const navLinks = document.getElementById("navLinks");
const toastEl = document.getElementById("toast");

// 3. Helper Functions
function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function loadCart() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

// 4. Render Product Cards
function renderProducts() {
  const filteredProducts =
    activeCategory === "All"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === activeCategory);

  productGrid.innerHTML = filteredProducts
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-image-wrap">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          <span class="product-category">${product.category}</span>
        </div>
        <div class="product-body">
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">${formatPrice(product.price)}</span>
            <button
              type="button"
              class="add-to-cart-btn"
              data-id="${product.id}"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// 5. Cart Logic
function addToCart(productId, buttonEl) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  showToast(`Added "${product.name}" to your cart`);

  if (buttonEl) {
    buttonEl.textContent = "Added!";
    buttonEl.classList.add("added");
    setTimeout(() => {
      buttonEl.textContent = "Add to Cart";
      buttonEl.classList.remove("added");
    }, 900);
  }
}

function updateQuantity(productId, change) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  renderCart();
  showToast("Cart cleared");
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  cartCountEl.textContent = totalItems;
  cartSubtotalEl.textContent = formatPrice(subtotal);

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty.</p>
        <p>Click <strong>Add to Cart</strong> on any product to get started.</p>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p class="cart-item-price">${formatPrice(item.price)}</p>
          <div class="qty-controls">
            <button
              type="button"
              class="qty-btn"
              data-action="decrease"
              data-id="${item.id}"
              aria-label="Decrease quantity of ${item.name}"
            >
              &minus;
            </button>
            <span class="qty-value">${item.quantity}</span>
            <button
              type="button"
              class="qty-btn"
              data-action="increase"
              data-id="${item.id}"
              aria-label="Increase quantity of ${item.name}"
            >
              +
            </button>
          </div>
        </div>
        <button
          type="button"
          class="remove-item-btn"
          data-action="remove"
          data-id="${item.id}"
        >
          Remove
        </button>
      </div>
    `
    )
    .join("");
}

// 6. Drawer & Mobile Menu Controls
function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.setAttribute("aria-hidden", "true");
}

function toggleMobileMenu() {
  const isOpen = navLinks.classList.toggle("open");
  menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
}

// 7. Event Listeners
filterBar.addEventListener("click", (event) => {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;

  activeCategory = btn.dataset.category;

  // Update active button styling
  filterBar.querySelectorAll(".filter-btn").forEach((item) => {
    item.classList.toggle("active", item === btn);
  });

  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const addBtn = event.target.closest(".add-to-cart-btn");
  if (!addBtn) return;

  const productId = Number(addBtn.dataset.id);
  addToCart(productId, addBtn);
});

cartItemsContainer.addEventListener("click", (event) => {
  const actionBtn = event.target.closest("[data-action]");
  if (!actionBtn) return;

  const productId = Number(actionBtn.dataset.id);
  const action = actionBtn.dataset.action;

  if (action === "increase") updateQuantity(productId, 1);
  if (action === "decrease") updateQuantity(productId, -1);
  if (action === "remove") removeFromCart(productId);
});

cartToggleBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
clearCartBtn.addEventListener("click", clearCart);

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Add items to your cart before checking out.");
    return;
  }

  cart = [];
  saveCart();
  renderCart();
  closeCart();
  showToast("Order placed! Thank you for shopping with AuraGoods.");
});

menuToggleBtn.addEventListener("click", toggleMobileMenu);

// Close mobile nav after clicking a link
navLinks.addEventListener("click", (event) => {
  if (event.target.classList.contains("nav-link")) {
    navLinks.classList.remove("open");
    menuToggleBtn.setAttribute("aria-expanded", "false");
  }
});

// Close cart drawer when pressing Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCart();
  }
});

// 8. Initialize the Page
renderProducts();
renderCart();
