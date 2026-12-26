const machineId = localStorage.getItem("selectedMachineId");
const cartKey = `vboxCart_${machineId}`;

let cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

const cartItems = document.getElementById("cartItems");
const checkoutBtn = document.getElementById("checkoutBtn");

function saveCart() {
    localStorage.setItem(cartKey, JSON.stringify(cart));
}

function formatPrice(price) {
    return price.toLocaleString("en-US") + " ₸";
}

async function loadMachine() {
    const info = document.getElementById("machineInfo");

    if (!machineId) {
        info.textContent = "No vending machine selected.";
        return;
    }

    try {
        const response = await fetch(
            `/api/machines/${encodeURIComponent(machineId)}`
        );

        if (!response.ok) {
            throw new Error("Location not found");
        }

        const machine = await response.json();

        info.textContent =
            `Selected location: ${machine.name} — ${machine.address}`;

    } catch (error) {
        info.textContent = "Unable to load location.";
    }
}

function renderCart() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div style="font-size: 60px">🛒</div>
                <h2>Your cart is empty</h2>
                <p>Add your favorite products to get started.</p>
                <a href="/products.html">Browse products</a>
            </div>
        `;
    }

    cart.forEach(product => {
        const item = document.createElement("div");

        item.className = "cart-item";

        item.innerHTML = `
            <div class="product-icon">
                ${product.image
                    ? `<img src="${product.image}"
                            alt="${product.name}">`
                    : product.icon}
            </div>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.category}</p>

                <span class="product-price">
                    ${formatPrice(product.price * product.quantity)}
                </span>
            </div>

            <div class="quantity">

                <button onclick="changeQuantity(${product.id}, -1)"
                    ${product.quantity <= 1 ? "disabled" : ""}>
                    −
                </button>

                <span>${product.quantity}</span>

                <button onclick="changeQuantity(${product.id}, 1)"
                    ${product.quantity >= product.stock ? "disabled" : ""}>
                    +
                </button>

            </div>

            <button class="remove-btn"
                onclick="removeProduct(${product.id})">
                Remove
            </button>
        `;

        cartItems.appendChild(item);
    });

    updateSummary();
}

function changeQuantity(id, amount) {
    const product = cart.find(item => item.id === id);

    if (!product) return;

    const quantity = product.quantity + amount;

    if (quantity >= 1 && quantity <= product.stock) {
        product.quantity = quantity;
    }

    saveCart();
    renderCart();
}

function removeProduct(id) {
    cart = cart.filter(product => product.id !== id);

    saveCart();
    renderCart();
}

function updateSummary() {
    const quantity = cart.reduce(
        (sum, product) => sum + product.quantity, 0
    );

    const total = cart.reduce(
        (sum, product) => sum + product.price * product.quantity, 0
    );

    document.getElementById("cartCount").textContent = quantity;
    document.getElementById("totalItems").textContent = quantity;
    document.getElementById("subtotal").textContent = formatPrice(total);
    document.getElementById("totalPrice").textContent = formatPrice(total);

    checkoutBtn.disabled = cart.length === 0 || !machineId;
}

checkoutBtn.addEventListener("click", () => {
    if (cart.length > 0 && machineId) {
        window.location.href = "/checkout.html";
    }
});

loadMachine();
renderCart();