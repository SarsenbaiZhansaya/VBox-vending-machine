let products = [];
let selectedCategory = "All";

const machineId = localStorage.getItem("selectedMachineId");
const cartKey = `vboxCart_${machineId}`;

let cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

const grid = document.getElementById("productGrid");
const search = document.getElementById("productSearch");
const count = document.getElementById("productCount");

async function loadMachine() {
    if (!machineId) return;

    try {
        const response = await fetch(
            `/api/machines/${encodeURIComponent(machineId)}`
        );

        if (!response.ok) {
            throw new Error("Machine not found");
        }

        const machine = await response.json();

        document.getElementById("machineName")
            .textContent = machine.name;

        document.getElementById("machineAddress")
            .textContent = machine.address;

    } catch (error) {
        console.error(error);
    }
}

async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();

        cart = cart.map(item => {
            const product = products.find(p => p.id === item.id);

            return product
                ? { ...item, image: product.image }
                : item;
        });

        saveCart();
        renderProducts();

    } catch (error) {
        grid.innerHTML = `
            <div class="empty-products">
                Failed to load products.
            </div>
        `;
    }
}

function renderProducts() {
    const text = search.value.toLowerCase().trim();

    const filtered = products.filter(product => {
        const categoryMatch =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const searchMatch =
            product.name.toLowerCase().includes(text);

        return categoryMatch && searchMatch;
    });

    count.textContent = `${filtered.length} products found`;

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-products">
                No products found.
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(product => {
        const cartItem = cart.find(item => item.id === product.id);
        const quantity = cartItem ? cartItem.quantity : 0;
        const unavailable = product.stock <= quantity;

        return `
            <article class="product-card">

                <div class="product-image">
                    <img src="${product.image}"
                         alt="${product.name}"
                         loading="lazy">
                </div>

                <div class="product-category">
                    ${product.category}
                </div>

                <h3>${product.name}</h3>

                <div class="product-bottom">

                    <span class="product-price">
                        ${product.price} ₸
                    </span>

                    <span class="stock
                        ${product.stock === 0 ? "unavailable" : ""}">

                        ${product.stock > 0
                            ? "In stock"
                            : "Out of stock"}

                    </span>

                </div>

                <button class="add-to-cart"
                    onclick="addToCart(${product.id})"
                    ${unavailable || !machineId ? "disabled" : ""}>

                    ${product.stock === 0
                        ? "Out of stock"
                        : unavailable
                            ? "Stock limit reached"
                            : "Add to cart"}

                </button>

            </article>
        `;
    }).join("");
}

function addToCart(id) {
    if (!machineId) {
        window.location.href = "/locations.html";
        return;
    }

    const product = products.find(item => item.id === id);

    if (!product || product.stock <= 0) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        if (existing.quantity >= product.stock) {
            showNotification("Stock limit reached.");
            return;
        }

        existing.quantity++;
        existing.image = product.image;

    } else {
        cart.push({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            icon: product.icon,
            image: product.image,
            stock: product.stock,
            quantity: 1
        });
    }

    saveCart();
    updateCartCount();
    renderProducts();

    showNotification(`${product.name} added to cart`);
}

function saveCart() {
    localStorage.setItem(cartKey, JSON.stringify(cart));
}

function updateCartCount() {
    const total = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = total;
    }
}

let notificationTimer;

function showNotification(message) {
    let notification = document.getElementById("notification");

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "notification";
        notification.className = "notification";
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {
        notification.classList.remove("show");
    }, 2500);
}

document.querySelectorAll(".category").forEach(button => {
    button.addEventListener("click", () => {

        document.querySelectorAll(".category")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        renderProducts();
    });
});

search.addEventListener("input", renderProducts);

loadMachine();
loadProducts();
updateCartCount();