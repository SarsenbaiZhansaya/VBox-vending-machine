let products = [];
let selectedCategory = "All";

const grid = document.getElementById("productGrid");
const search = document.getElementById("productSearch");
const count = document.getElementById("productCount");

async function loadMachine() {
    const id = localStorage.getItem("selectedMachineId");

    if (!id) return;

    try {
        const response = await fetch(
            `/api/machines/${encodeURIComponent(id)}`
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

    grid.innerHTML = filtered.map(product => `
        <article class="product-card">

            <div class="product-image">
                ${product.icon}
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

        </article>
    `).join("");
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