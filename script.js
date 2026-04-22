/* script.js */
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let discount = 0;
let selectedStars = 5;

/* Loader */
window.onload = function () {
    setTimeout(() => {
        document.getElementById("loader").style.display = "none";
        updateCart();
        setStars(5);
        revealOnScroll();
    }, 1200);
};

/* Toast */
function showToast(message){
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

/* Cart */
function addToCart(name, price, img){
    let item = cart.find(i => i.name === name);

    if(item){
        item.quantity++;
    }else{
        cart.push({name, price, img, quantity:1});
    }

    saveCart();
    updateCart();
    showToast("Added to cart ✅");
}

function changeQuantity(name, change){
    let item = cart.find(i => i.name === name);
    if(!item) return;

    item.quantity += change;

    if(item.quantity <= 0){
        cart = cart.filter(i => i.name !== name);
    }

    saveCart();
    updateCart();
}

function saveCart(){
    localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCart(){
    document.getElementById("cart-count").innerText =
        cart.reduce((sum, item) => sum + item.quantity, 0);

    renderCart();
}

function renderCart(){
    const box = document.getElementById("cart-items");
    box.innerHTML = "";

    let total = 0;

    if(cart.length === 0){
        box.innerHTML = "<p>Your cart is empty.</p>";
        return;
    }

    cart.forEach(item => {
        let subtotal = item.price * item.quantity;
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

    if(discount > 0){
        total = total - (total * discount / 100);
    }

    box.innerHTML += `<hr><h3 class="cart-total">Total: $${total.toFixed(2)}</h3>`;
}

function applyDiscount(){
    const code = document.getElementById("discount-code").value.trim();

    if(code === "LIGRI10"){
        discount = 10;
        showToast("10% Discount Applied 🎉");
    }else if(code === "VIP20"){
        discount = 20;
        showToast("20% Discount Applied 🎉");
    }else{
        discount = 0;
        showToast("Invalid Code ❌");
    }

    renderCart();
}

function toggleCart(){
    document.getElementById("cart-panel").classList.toggle("open");
}

/* Theme */
function toggleTheme(){
    document.body.classList.toggle("dark-mode");
    document.body.classList.toggle("light-mode");
}

/* Search */
function filterProducts(){
    let input = document.getElementById("search").value.toLowerCase();
    let cards = document.querySelectorAll("#products .card");

    cards.forEach(card => {
        let name = card.querySelector("h3").innerText.toLowerCase();
        card.style.display = name.includes(input) ? "block" : "none";
    });
}

/* Scroll */
function scrollToSection(id){
    document.getElementById(id).scrollIntoView({
        behavior:"smooth"
    });
}

/* Mobile Menu */
function toggleMenu(){
    document.getElementById("nav").classList.toggle("open");
}

/* Reviews */
function setStars(number){
    selectedStars = number;

    let stars = document.querySelectorAll("#star-select span");

    stars.forEach((star,index)=>{
        if(index < number){
            star.classList.add("active");
        }else{
            star.classList.remove("active");
        }
    });
}

function addReview(){
    if(localStorage.getItem("reviewSubmitted") === "true"){
        showToast("You already reviewed ⭐");
        return;
    }

    let text = document.getElementById("review-text").value.trim();
    if(text === "") return;

    let stars = "★".repeat(selectedStars);

    document.getElementById("review-list").innerHTML += `
    <div class="review-item">
        <h3 style="color:gold">${stars}</h3>
        <p>${text}</p>
    </div>
    `;

    localStorage.setItem("reviewSubmitted","true");
    document.getElementById("review-text").disabled = true;
    document.querySelector(".review-box button").disabled = true;
}

/* Reveal on Scroll */
window.addEventListener("scroll", revealOnScroll);

function revealOnScroll(){
    const reveals = document.querySelectorAll(".reveal");

    reveals.forEach(item => {
        const top = item.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;

        if(top < windowHeight - 100){
            item.classList.add("active");
        }
    });
}