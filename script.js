// List of section/component names
const sections = ["home", "menu", "about", "contact", "cart", "profile", "admin"];

// Load a component into a target container
function loadComponent(targetId, file, callback) {
    fetch(file)
        .then(res => {
            if (!res.ok) throw new Error(`Failed to load ${file}`);
            return res.text();
        })
        .then(html => {
            document.getElementById(targetId).innerHTML = html;
            if (callback) callback();
        })
        .catch(err => {
            document.getElementById(targetId).innerHTML = `<div style="color:red;">${err.message}</div>`;
        });
}

// Load static components
document.addEventListener("DOMContentLoaded", () => {
    loadComponent("header", "components/header.html", setupNavLinks);
    loadComponent("footer", "components/footer.html");
    loadComponent("modals", "components/modals.html", setupModalLogic);
    showSection("home"); // Show home by default on load
});

// Load section into <main>
function showSection(section) {
    if (!sections.includes(section)) section = "home";
    loadComponent("main", `components/${section}.html`, () => {
        if (section === "cart") setupCartLogic();
    });
}

// Navigation links
function setupNavLinks() {
    document.querySelectorAll('.nav-link[data-target]').forEach(link => {
        link.onclick = function(e) {
            e.preventDefault();
            let target = this.getAttribute('data-target');
            showSection(target);
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        };
    });
    // Cart icon
    let cartIcon = document.querySelector('.cart-icon[data-target="cart"]');
    if (cartIcon) cartIcon.onclick = function(e) {
        e.preventDefault();
        showSection("cart");
    };
    // User login
    let userLogin = document.getElementById("user-login-link");
    if (userLogin) userLogin.onclick = function(e) {
        e.preventDefault();
        openModal("user-login-modal");
    };
}

// Modals logic
function setupModalLogic() {
    window.openModal = function(id) {
        let modal = document.getElementById(id);
        if (modal) modal.style.display = "block";
    };
    document.querySelectorAll(".close-modal").forEach(btn => {
        btn.onclick = function() {
            this.closest(".modal").style.display = "none";
        };
    });
    window.onclick = function(event) {
        document.querySelectorAll(".modal").forEach(modal => {
            if (event.target === modal) modal.style.display = "none";
        });
    };
    // Tabs in user modal
    document.querySelectorAll(".modal-tab").forEach(tab => {
        tab.onclick = function() {
            document.querySelectorAll(".modal-tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            document.querySelectorAll(".modal-section").forEach(s => s.classList.remove("active"));
            document.getElementById(tab.dataset.target).classList.add("active");
        };
    });
    // Footer admin login
    let adminLoginLink = document.getElementById("admin-login-link");
    if (adminLoginLink) adminLoginLink.onclick = function(e) {
        e.preventDefault();
        openModal("admin-login-modal");
    };
}

// Dummy cart logic (expand for real use)
let cart = [];
function setupCartLogic() {
    document.querySelectorAll(".add-to-cart").forEach(btn => {
        btn.onclick = function() {
            let id = btn.dataset.id;
            let name = btn.dataset.name;
            let price = parseFloat(btn.dataset.price);
            let image = btn.dataset.image;
            cart.push({id, name, price, image, qty: 1});
            updateCartDisplay();
        };
    });
    updateCartDisplay();
}

function updateCartDisplay() {
    let cartCount = document.querySelector(".cart-count");
    if (cartCount) cartCount.textContent = cart.length;
    let cartItemsDiv = document.getElementById("cart-items");
    if (cartItemsDiv) {
        cartItemsDiv.innerHTML = "";
        if (cart.length === 0) {
            cartItemsDiv.innerHTML = `<p style="text-align:center;padding:2rem;color:var(--text-light);">Your cart is empty. Add some delicious takoyaki!</p>`;
            document.getElementById("cart-total-price").textContent = "P0.00";
            let checkout = document.getElementById("checkout-btn");
            if (checkout) checkout.disabled = true;
            return;
        }
        let total = 0;
        cart.forEach(item => {
            total += item.price * item.qty;
            cartItemsDiv.innerHTML += `
                <div class="cart-item">
                    <img src="images/${item.image}" alt="${item.name}" width="80">
                    <span>${item.name} x${item.qty}</span>
                    <span>P${item.price * item.qty}</span>
                    <button onclick="removeCartItem('${item.id}')">Remove</button>
                </div>
            `;
        });
        document.getElementById("cart-total-price").textContent = "P" + total.toFixed(2);
        let checkout = document.getElementById("checkout-btn");
        if (checkout) checkout.disabled = false;
    }
}
window.removeCartItem = function(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartDisplay();
};

// Continue shopping
document.addEventListener("click", function(e) {
    if (e.target && e.target.id === "continue-shopping") {
        showSection("menu");
    }
});
// Checkout button
document.addEventListener("click", function(e) {
    if (e.target && e.target.id === "checkout-btn") {
        alert("Checkout is not implemented in this demo.");
    }
});