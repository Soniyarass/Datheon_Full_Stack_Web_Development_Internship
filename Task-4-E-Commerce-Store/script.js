
const loginForm = document.getElementById("loginForm");

let products = [];
let cart = [];

const TAX_RATE = 0.05;
const SHIPPING_FEE = 5;

let users = JSON.parse(localStorage.getItem("shopEasyUsers") || "[]");
let currentUser = JSON.parse(localStorage.getItem("shopEasyCurrentUser") || "null");

// ---------------- STORAGE ----------------

function saveUsers() {
    localStorage.setItem("shopEasyUsers", JSON.stringify(users));
}

function saveSession() {
    localStorage.setItem("shopEasyCurrentUser", JSON.stringify(currentUser));
}

function getUser() {
    return users.find(u => u.phone === currentUser?.phone);
}

function updateUser(updatedUser) {
    users = users.map(u =>
        u.phone === updatedUser.phone ? updatedUser : u
    );
    saveUsers();
}

// ---------------- UI HELPERS ----------------

function showToast(message) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = "✓ " + message;

    toast.style.cssText = `
        position:fixed;
        top:25px;
        left:50%;
        transform:translateX(-50%);
        background:#249b68;
        color:white;
        padding:15px 25px;
        border-radius:10px;
        z-index:999999;
        font-weight:bold;
    `;

    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => toast.remove(), 2500);
}

function playSound() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.frequency.value = 750;
        gain.gain.value = 0.15;

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.2);
        oscillator.onended = () => audio.close();
    } catch (error) {
        console.log(error);
    }
}

// ---------------- LOGIN / SIGNUP UI ----------------

const phoneInput = document.getElementById("phone");

const passwordInput = document.createElement("input");
passwordInput.type = "password";
passwordInput.id = "loginPassword";
passwordInput.placeholder = "Enter password";
passwordInput.required = true;

loginForm.insertBefore(passwordInput, loginForm.querySelector("button"));

const signupLink = document.createElement("p");
signupLink.innerHTML = 'New user? <a href="#" id="showSignup">Create Account</a>';
signupLink.style.cssText = "margin-top:15px;text-align:center";
loginForm.after(signupLink);

const signupForm = document.createElement("form");

signupForm.id = "signupForm";
signupForm.style.cssText = `
    display:none;
    flex-direction:column;
    gap:12px;
    margin-top:20px;
`;

signupForm.innerHTML = `
    <h2>Create Account</h2>
    <input type="text" id="signupName" placeholder="Full Name" required>
    <input type="tel" id="signupPhone" placeholder="Phone Number" maxlength="10" required>
    <input type="password" id="signupPassword" placeholder="Create Password" required>
    <input type="password" id="confirmPassword" placeholder="Confirm Password" required>
    <button type="submit">Create Account</button>
    <p id="signupMessage"></p>
    <p>Already registered? <a href="#" id="showLogin">Login</a></p>
`;

document.getElementById("loginSection").appendChild(signupForm);

document.getElementById("showSignup").addEventListener("click", e => {
    e.preventDefault();

    loginForm.style.display = "none";
    signupLink.style.display = "none";
    signupForm.style.display = "flex";

    document.querySelector("#loginSection h1").textContent = "Create Account";
    document.querySelector("#loginSection > p").textContent = "Join ShopEasy today!";
});

document.getElementById("showLogin").addEventListener("click", e => {
    e.preventDefault();

    signupForm.style.display = "none";
    loginForm.style.display = "flex";
    signupLink.style.display = "block";

    document.querySelector("#loginSection h1").textContent = "Welcome Back!";
    document.querySelector("#loginSection > p").textContent = "Sign in to continue shopping";
});

// ---------------- CREATE ACCOUNT ----------------

signupForm.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const phone = document.getElementById("signupPhone").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("confirmPassword").value;
    const message = document.getElementById("signupMessage");

    if (!/^[6-9]\d{9}$/.test(phone)) {
        message.textContent = "Enter a valid 10-digit phone number!";
        message.style.color = "red";
        return;
    }

    if (password.length < 6) {
        message.textContent = "Password must contain at least 6 characters!";
        message.style.color = "red";
        return;
    }

    if (password !== confirm) {
        message.textContent = "Passwords do not match!";
        message.style.color = "red";
        return;
    }

    if (users.some(u => u.phone === phone)) {
        message.textContent = "Account already exists. Please Login.";
        message.style.color = "red";
        return;
    }

    const user = {
        name,
        phone,
        password,
        address: null,
        orders: [],
        reviews: []
    };

    users.push(user);
    saveUsers();

    signupForm.reset();

    activateUser(user);
});

// ---------------- LOGIN ----------------

loginForm.addEventListener("submit", e => {
    e.preventDefault();

    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    const user = users.find(
        u => u.phone === phone && u.password === password
    );

    if (!user) {
        const message = document.getElementById("message");
        message.textContent = "Invalid phone number or password!";
        message.style.color = "red";
        return;
    }

    activateUser(user);
});

// ---------------- PERSISTENT LOGIN ----------------

function activateUser(user) {
    currentUser = {
        phone: user.phone,
        name: user.name
    };

    saveSession();

    document.getElementById("loginSection").style.display = "none";
    document.getElementById("otpSection").style.display = "none";
    document.getElementById("storeSection").style.display = "block";

    addStoreMenu();
    showToast("Welcome " + user.name + "!");
    loadProducts();
}

function restoreLoginSession() {
    if (!currentUser) return;

    const user = users.find(u => u.phone === currentUser.phone);

    if (user) {
        activateUser(user);
    } else {
        currentUser = null;
        localStorage.removeItem("shopEasyCurrentUser");
    }
}

// ---------------- STORE MENU ----------------

function addStoreMenu() {
    const navbar = document.querySelector(".navbar");

    if (document.getElementById("accountMenu")) return;

    const menu = document.createElement("div");
    menu.id = "accountMenu";

    menu.style.cssText = `
        display:flex;
        gap:8px;
        align-items:center;
        flex-wrap:wrap;
    `;

    menu.innerHTML = `
        <button onclick="showAccount()">My Account</button>
        <button onclick="showOrders()">My Orders</button>
        <button onclick="logout()">Logout</button>
    `;

    navbar.appendChild(menu);
}

// ---------------- LOGOUT ----------------

function logout() {
    currentUser = null;
    cart = [];

    localStorage.removeItem("shopEasyCurrentUser");

    document.getElementById("storeSection").style.display = "none";
    document.getElementById("loginSection").style.display = "block";

    loginForm.reset();
    showToast("Logged out successfully!");
}

// ---------------- ACCOUNT ----------------

function showAccount() {
    const user = getUser();
    if (!user) return;

    let panel = document.getElementById("accountPanel");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "accountPanel";
        document.body.appendChild(panel);
    }

    const address = user.address || {};

    panel.innerHTML = `
        <div class="account-box">
            <button onclick="closeAccount()" style="float:right">✖</button>
            <h2>My Account</h2>

            <h3>Personal Information</h3>
            <p>Name: ${escapeHTML(user.name)}</p>
            <p>Phone: ${escapeHTML(user.phone)}</p>

            <hr>

            <h3>Shipping Address</h3>
            <p>${address.street ? escapeHTML(address.street) + ", " + escapeHTML(address.city || "") + ", " + escapeHTML(address.state || "") + " " + escapeHTML(address.zip || "") + ", " + escapeHTML(address.country || "") : "No address saved yet."}</p>

            <button onclick="editAddress()">Add / Edit Address</button>
        </div>
    `;

    stylePanel(panel);
}

function closeAccount() {
    document.getElementById("accountPanel").remove();
}

function editAddress() {
    const user = getUser();
    const a = user.address || {};

    const panel = document.getElementById("accountPanel");

    panel.innerHTML = `
        <div class="account-box">
            <h2>Shipping Address</h2>

            <form id="addressForm">
                <input id="addressName" placeholder="Full Name" value="${escapeHTML(user.name)}" required>
                <input id="addressPhone" placeholder="Phone Number" value="${escapeHTML(user.phone)}" required>
                <input id="street" placeholder="Street Address" value="${escapeHTML(a.street || "")}" required>
                <input id="apartment" placeholder="Apartment (Optional)" value="${escapeHTML(a.apartment || "")}">
                <input id="city" placeholder="City" value="${escapeHTML(a.city || "")}" required>
                <input id="state" placeholder="State" value="${escapeHTML(a.state || "")}" required>
                <input id="zip" placeholder="ZIP Code" maxlength="10" value="${escapeHTML(a.zip || "")}" required>
                <input id="country" placeholder="Country" value="${escapeHTML(a.country || "United States")}" required>

                <button type="submit">Save Address</button>
                <button type="button" onclick="showAccount()">Cancel</button>
            </form>
        </div>
    `;

    document.getElementById("addressForm").addEventListener("submit", e => {
        e.preventDefault();

        user.address = {
            name: document.getElementById("addressName").value.trim(),
            phone: document.getElementById("addressPhone").value.trim(),
            street: document.getElementById("street").value.trim(),
            apartment: document.getElementById("apartment").value.trim(),
            city: document.getElementById("city").value.trim(),
            state: document.getElementById("state").value.trim(),
            zip: document.getElementById("zip").value.trim(),
            country: document.getElementById("country").value.trim()
        };

        updateUser(user);
        showAccount();
        showToast("Address Saved Successfully!");
    });
}

// ---------------- ORDERS & TRACKING ----------------

function showOrders() {
    const user = getUser();
    if (!user) return;

    let panel = document.getElementById("ordersPanel");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "ordersPanel";
        document.body.appendChild(panel);
    }

    const orders = user.orders || [];

    panel.innerHTML = `
        <div class="account-box">
            <button onclick="closeOrders()" style="float:right">✖</button>
            <h2>My Orders</h2>

            ${orders.length === 0 ? "<p>No orders yet.</p>" : orders.map(order => `
                <div class="order-card">
                    <h3>Order #${order.id}</h3>
                    <p>Order Date: ${new Date(order.date).toLocaleDateString("en-US")}</p>
                    <p>Total: $${order.total.toFixed(2)}</p>
                    <p>Status: <strong>${escapeHTML(order.status)}</strong></p>
                    <p>Expected Delivery: ${new Date(order.deliveryDate).toLocaleDateString("en-US")}</p>

                    <button onclick="trackOrder('${order.id}')">Track Order</button>
                    <button onclick="reviewOrder('${order.id}')">Write Review</button>
                </div>
                <hr>
            `).join("")}
        </div>
    `;

    stylePanel(panel);
}

function closeOrders() {
    document.getElementById("ordersPanel").remove();
}

function trackOrder(id) {
    const user = getUser();
    const order = user.orders.find(o => String(o.id) === String(id));

    if (!order) return;

    const stages = [
        "Order Placed",
        "Order Confirmed",
        "Shipped",
        "Out for Delivery",
        "Delivered"
    ];

    let panel = document.getElementById("ordersPanel");

    panel.innerHTML = `
        <div class="account-box">
            <button onclick="showOrders()" style="float:right">✖</button>
            <h2>Shipment Tracking</h2>
            <p>Order #${order.id}</p>

            <div class="tracking-timeline">
                ${stages.map((stage, i) => `
                    <p style="
                        padding:12px;
                        border-left:4px solid ${i === 0 ? "#249b68" : "#ccc"};
                    ">
                        ${i === 0 ? "✓" : "○"} ${stage}
                        ${i === 0 ? " - Current Status" : ""}
                    </p>
                `).join("")}
            </div>

            <p>Expected Delivery:
                ${new Date(order.deliveryDate).toLocaleDateString("en-US")}
            </p>

            <p><small>Demo tracking: live carrier updates are not connected.</small></p>
        </div>
    `;

    stylePanel(panel);
}

// ---------------- REVIEWS ----------------

function reviewOrder(id) {
    const user = getUser();
    const order = user.orders.find(o => String(o.id) === String(id));

    if (!order) return;

    const panel = document.getElementById("ordersPanel");

    panel.innerHTML = `
        <div class="account-box">
            <h2>Product Review</h2>

            <form id="reviewForm">
                <select id="reviewRating" required>
                    <option value="">Select Rating</option>
                    <option value="5">★★★★★ - Excellent</option>
                    <option value="4">★★★★ - Very Good</option>
                    <option value="3">★★★ - Good</option>
                    <option value="2">★★ - Fair</option>
                    <option value="1">★ - Poor</option>
                </select>

                <textarea id="reviewText" placeholder="Write your review..." required></textarea>

                <button type="submit">Submit Review</button>
                <button type="button" onclick="showOrders()">Cancel</button>
            </form>
        </div>
    `;

    document.getElementById("reviewForm").addEventListener("submit", e => {
        e.preventDefault();

        user.reviews = user.reviews || [];

        user.reviews.push({
            orderId: order.id,
            rating: Number(document.getElementById("reviewRating").value),
            text: document.getElementById("reviewText").value.trim(),
            date: new Date().toISOString()
        });

        updateUser(user);
        showOrders();
        showToast("Review Submitted Successfully!");
    });

    stylePanel(panel);
}

// ---------------- PRODUCT LOADING ----------------

async function loadProducts() {
    const productList = document.getElementById("productList");
    productList.textContent = "Loading products...";

    try {
        const [a, b] = await Promise.all([
            fetch("https://fakestoreapi.com/products"),
            fetch("https://dummyjson.com/products?limit=100")
        ]);

        if (!a.ok || !b.ok) throw new Error("API error");

        const fake = await a.json();
        const dummy = await b.json();

        const first = fake.map((p, i) => ({
            id: i + 1,
            title: p.title,
            price: Number(p.price),
            image: p.image,
            category: p.category,
            rating: p.rating.rate
        }));

        const second = dummy.products.map((p, i) => ({
            id: first.length + i + 1,
            title: p.title,
            price: Number(p.price),
            image: p.thumbnail,
            category: p.category,
            rating: p.rating?.rate || 4
        }));

        products = [...first, ...second];

        displayProducts(products);
    } catch (error) {
        console.error(error);
        productList.textContent = "Unable to load products. Please refresh.";
    }
}

// ---------------- DISPLAY PRODUCTS ----------------

function displayProducts(items) {
    const productList = document.getElementById("productList");

    productList.innerHTML = "";

    if (!items.length) {
        productList.innerHTML = "<h2>No products found!</h2>";
        return;
    }

    items.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="">
            <h3>${escapeHTML(product.title)}</h3>
            <p>⭐ ${Number(product.rating).toFixed(1)}</p>
            <h3>$${product.price.toFixed(2)}</h3>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
        `;

        productList.appendChild(card);
    });
}

// ---------------- FILTER ----------------

function filterProducts(category) {
    document.getElementById("searchInput").value = "";

    if (category === "all") {
        displayProducts(products);
        return;
    }

    const filtered = products.filter(p => {
        const c = p.category.toLowerCase();

        if (category === "mens-clothing") {
            return c === "men's clothing" || c.startsWith("mens-");
        }

        if (category === "womens-clothing") {
            return c === "women's clothing" || c.startsWith("womens-") || c === "tops";
        }

        if (category === "jewelery") {
            return c === "jewelery" || c === "womens-jewellery";
        }

        return c === category;
    });

    displayProducts(filtered);
}

// ---------------- SEARCH ----------------

document.getElementById("searchInput").addEventListener("input", function() {
    const search = this.value.toLowerCase();

    displayProducts(products.filter(p =>
        p.title.toLowerCase().includes(search)
    ));
});

// ---------------- CART ----------------

function addToCart(id) {
    const item = cart.find(p => p.id === id);

    if (item) {
        item.quantity++;
    } else {
        const product = products.find(p => p.id === id);
        if (!product) return;

        cart.push({...product, quantity: 1});
    }

    updateCart();
    playSound();
    showToast("Added to Cart Successfully!");
}

function updateCart() {
    const count = cart.reduce((sum, p) => sum + p.quantity, 0);

    document.getElementById("cartCount").textContent = count;

    const cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";

    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="">
                <div class="cart-details">
                    <h4>${escapeHTML(item.title)}</h4>
                    <p>$${item.price.toFixed(2)}</p>
                    <button onclick="changeQuantity(${item.id},-1)">-</button>
                    ${item.quantity}
                    <button onclick="changeQuantity(${item.id},1)">+</button>
                    <button onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
            <hr>
        `;
    });

    const tax = subtotal * TAX_RATE;
    const shipping = count === 0 ? 0 : SHIPPING_FEE;
    const total = subtotal + tax + shipping;

    document.getElementById("cartTotal").textContent = subtotal.toFixed(2);

    let summary = document.getElementById("priceSummary");

    if (!summary) {
        summary = document.createElement("div");
        summary.id = "priceSummary";
        cartItems.after(summary);
    }

    summary.innerHTML = `
        <p>Subtotal: $${subtotal.toFixed(2)}</p>
        <p>Tax (5%): $${tax.toFixed(2)}</p>
        <p>Shipping: $${shipping.toFixed(2)}</p>
        <h3>Grand Total: $${total.toFixed(2)}</h3>
        <button onclick="checkout()" ${count === 0 ? "disabled" : ""}>
            Proceed to Checkout
        </button>
    `;
}

function changeQuantity(id, amount) {
    const item = cart.find(p => p.id === id);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCart();
    }
}

function removeFromCart(id) {
    cart = cart.filter(p => p.id !== id);
    updateCart();
    showToast("Product removed from cart!");
}

function showCart() {
    updateCart();

    const section = document.getElementById("cartSection");
    section.style.display = "block";

    section.style.cssText += `
        position:fixed;
        top:50%;
        left:50%;
        transform:translate(-50%,-50%);
        width:90%;
        max-width:600px;
        max-height:80vh;
        overflow-y:auto;
        background:white;
        padding:25px;
        box-sizing:border-box;
        z-index:99998;
        box-shadow:0 10px 40px rgba(0,0,0,0.3);
        border-radius:15px;
    `;
}

function closeCart() {
    document.getElementById("cartSection").style.display = "none";
}

// ---------------- CHECKOUT ----------------

function checkout() {
    if (!cart.length) {
        showToast("Your cart is empty!");
        return;
    }

    const user = getUser();

    if (!user) return;

    if (!user.address) {
        showToast("Please add your shipping address first!");
        closeCart();
        showAccount();
        setTimeout(editAddress, 300);
        return;
    }

    const subtotal = cart.reduce((sum, p) => sum + p.price * p.quantity, 0);
    const quantity = cart.reduce((sum, p) => sum + p.quantity, 0);
    const tax = subtotal * TAX_RATE;
    const shipping = SHIPPING_FEE;
    const total = subtotal + tax + shipping;

    const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        deliveryDate: new Date(Date.now() + 5 * 86400000).toISOString(),
        items: cart.map(p => ({
            id: p.id,
            title: p.title,
            price: p.price,
            quantity: p.quantity
        })),
        quantity,
        subtotal,
        tax,
        shipping,
        total,
        status: "Order Placed",
        address: {...user.address}
    };

    user.orders = user.orders || [];
    user.orders.push(order);
    updateUser(user);

    let modal = document.getElementById("orderModal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "orderModal";
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div style="
            background:white;
            color:#222;
            padding:35px;
            border-radius:18px;
            width:90%;
            max-width:420px;
            text-align:center;
        ">
            <h1 style="color:#249b68">🎉 Order Successfully Placed!</h1>
            <p>Thank you for shopping with ShopEasy!</p>
            <p>Order ID: ${order.id}</p>
            <p>Items: ${quantity}</p>
            <p>Subtotal: $${subtotal.toFixed(2)}</p>
            <p>Tax: $${tax.toFixed(2)}</p>
            <p>Shipping: $${shipping.toFixed(2)}</p>
            <h2>Grand Total: $${total.toFixed(2)}</h2>
            <p>Expected Delivery: ${new Date(order.deliveryDate).toLocaleDateString("en-US")}</p>
            <button onclick="finishOrder()">Continue Shopping</button>
        </div>
    `;

    modal.style.cssText = `
        display:flex;
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.7);
        justify-content:center;
        align-items:center;
        z-index:999999;
    `;

    cart = [];
    updateCart();
    closeCart();
    playSound();
}

function finishOrder() {
    document.getElementById("orderModal").style.display = "none";
    showToast("Happy Shopping!");
}

// ---------------- PANEL STYLE ----------------

function stylePanel(panel) {
    panel.style.cssText = `
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.65);
        z-index:999997;
        display:flex;
        justify-content:center;
        align-items:center;
        overflow-y:auto;
        padding:15px;
    `;

    const box = panel.querySelector(".account-box");

    box.style.cssText = `
        background:white;
        color:#222;
        padding:25px;
        border-radius:15px;
        width:100%;
        max-width:500px;
        max-height:85vh;
        overflow-y:auto;
        box-sizing:border-box;
    `;
}

// ---------------- SAFE TEXT ----------------

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ---------------- START WEBSITE ----------------

restoreLoginSession();
