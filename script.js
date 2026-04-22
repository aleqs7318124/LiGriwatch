/* script.js */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

/* Firebase Config */
const firebaseConfig = {
  apiKey: "AIzaSyBHE2gE6F8XcA7NrebWc-n1CQ-R7ovvwnQ",
  authDomain: "ligriwatches.firebaseapp.com",
  projectId: "ligriwatches",
  storageBucket: "ligriwatches.firebasestorage.app",
  messagingSenderId: "475904325154",
  appId: "1:475904325154:web:f7a8f3c243c9939397bc7b"
};

/* Init */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* Variables */
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let discount = 0;
let selectedStars = 5;

/* =========================
   AUTH CHECK
========================= */
onAuthStateChanged(auth, async (user) => {
  const loader = document.getElementById("loader");

  if (user) {
    loadSavedTheme();
    updateCart();
    setStars(5);
    revealOnScroll();
    await loadReviews();

    if (loader) loader.style.display = "none";
  } else {
    window.location.href = "login.html";
  }
});

/* =========================
   TOAST
========================= */
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

/* =========================
   LOGOUT
========================= */
window.logout = async function () {
  await signOut(auth);
  window.location.href = "login.html";
};

/* =========================
   THEME
========================= */
window.toggleTheme = function () {
  const body = document.body;
  const logo = document.getElementById("site-logo");

  body.classList.toggle("dark-mode");
  body.classList.toggle("light-mode");

  if (body.classList.contains("light-mode")) {
    localStorage.setItem("theme", "light");
    logo.src = "images/logo_light.png";
  } else {
    localStorage.setItem("theme", "dark");
    logo.src = "images/logo.png";
  }
};

function loadSavedTheme() {
  const body = document.body;
  const logo = document.getElementById("site-logo");
  const saved = localStorage.getItem("theme");

  if (saved === "light") {
    body.classList.remove("dark-mode");
    body.classList.add("light-mode");
    logo.src = "images/logo_light.png";
  } else {
    body.classList.remove("light-mode");
    body.classList.add("dark-mode");
    logo.src = "images/logo.png";
  }
}

/* =========================
   CART
========================= */
window.addToCart = function (name, price, img) {
  let item = cart.find(i => i.name === name);

  if (item) item.quantity++;
  else cart.push({ name, price, img, quantity: 1 });

  saveCart();
  updateCart();
  showToast("Added to cart ✅");
};

window.changeQuantity = function (name, change) {
  let item = cart.find(i => i.name === name);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(i => i.name !== name);
  }

  saveCart();
  updateCart();
};

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCart() {
  document.getElementById("cart-count").innerText =
    cart.reduce((sum, item) => sum + item.quantity, 0);

  renderCart();
}

function renderCart() {
  const box = document.getElementById("cart-items");
  box.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    box.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  cart.forEach(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    box.innerHTML += `
      <div class="cart-item">
        <img src="${item.img}" class="cart-img">
        <div>
          <p>${item.name}</p>
          <p>$${subtotal}</p>

          <div class="qty-box">
            <button onclick="changeQuantity('${item.name}',-1)">-</button>
            <span>${item.quantity}</span>
            <button onclick="changeQuantity('${item.name}',1)">+</button>
          </div>
        </div>
      </div>
    `;
  });

  if (discount > 0) {
    total -= total * discount / 100;
  }

  box.innerHTML += `<hr><h3 class="cart-total">Total: $${total.toFixed(2)}</h3>`;
}

window.applyDiscount = function () {
  const code = document.getElementById("discount-code").value.trim();

  if (code === "LiGriVach") {
    discount = 10;
    showToast("10% Discount Applied 🎉");
  } else {
    discount = 0;
    showToast("Invalid Code ❌");
  }

  renderCart();
};

window.toggleCart = function () {
  document.getElementById("cart-panel").classList.toggle("open");
};

/* =========================
   SEARCH
========================= */
window.filterProducts = function () {
  const input = document.getElementById("search").value.toLowerCase();
  const cards = document.querySelectorAll("#products .card");

  cards.forEach(card => {
    const name = card.querySelector("h3").innerText.toLowerCase();
    card.style.display = name.includes(input) ? "block" : "none";
  });
};

/* =========================
   MENU
========================= */
window.toggleMenu = function () {
  document.getElementById("nav").classList.toggle("open");
};

/* =========================
   SCROLL
========================= */
window.scrollToSection = function (id) {
  document.getElementById(id).scrollIntoView({
    behavior: "smooth"
  });
};

/* =========================
   STARS
========================= */
window.setStars = function (num) {
  selectedStars = num;

  const stars = document.querySelectorAll("#star-select span");

  stars.forEach((star, index) => {
    star.classList.toggle("active", index < num);
  });
};

/* =========================
   ADD REVIEW
========================= */
window.addReview = async function () {
  const user = auth.currentUser;
  if (!user) return;

  const text = document.getElementById("review-text").value.trim();
  if (text === "") return;

  const ref = doc(db, "reviews", user.uid);
  const existing = await getDoc(ref);

  if (existing.exists()) {
    showToast("You already reviewed ⭐");
    return;
  }

  await setDoc(ref, {
    email: user.email,
    stars: selectedStars,
    text: text
  });

  document.getElementById("review-text").value = "";
  showToast("Review added ✅");
  loadReviews();
};

/* =========================
   DELETE REVIEW
========================= */
window.deleteMyReview = async function () {
  const user = auth.currentUser;
  if (!user) return;

  await deleteDoc(doc(db, "reviews", user.uid));
  showToast("Review deleted ❌");
  loadReviews();
};

/* =========================
   LOAD REVIEWS
========================= */
async function loadReviews() {
  const list = document.getElementById("review-list");
  list.innerHTML = "";

  const snapshot = await getDocs(collection(db, "reviews"));

  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const stars = "★".repeat(data.stars);

    list.innerHTML += `
      <div class="review-item">
        <h3 style="color:gold">${stars}</h3>
        <p>${data.text}</p>
        <small>${data.email}</small>
      </div>
    `;
  });
}

/* =========================
   REVEAL
========================= */
window.addEventListener("scroll", revealOnScroll);

function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");

  items.forEach(item => {
    if (item.getBoundingClientRect().top < window.innerHeight - 100) {
      item.classList.add("active");
    }
  });
}