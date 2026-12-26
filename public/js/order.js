const orderKey = "vboxLastOrder";

let order = null;

try {
    order = JSON.parse(
        localStorage.getItem(orderKey) || "null"
    );
} catch {
    order = null;
}

const emptyOrder = document.getElementById("emptyOrder");
const orderContent = document.getElementById("orderContent");
const pickupForm = document.getElementById("pickupForm");
const pickupMessage = document.getElementById("pickupMessage");

function formatPrice(price) {
    return Number(price).toLocaleString("en-US") + " ₸";
}

function generatePickupCode() {
    const random = new Uint32Array(1);

    crypto.getRandomValues(random);

    return String(100000 + random[0] % 900000);
}

function saveOrder() {
    localStorage.setItem(
        orderKey,
        JSON.stringify(order)
    );
}

function initializeOrder() {
    if (!order || !Array.isArray(order.items)) {
        emptyOrder.hidden = false;
        return;
    }

    if (!order.pickupCode) {
        order.pickupCode = generatePickupCode();
    }

    if (!order.orderNumber) {
        order.orderNumber = "VB-" + order.id;
    }

    if (!order.pickupStatus) {
        order.pickupStatus = "ready";
    }

    try {
        saveOrder();
    } catch {
        emptyOrder.hidden = false;

        emptyOrder.querySelector("h1").textContent =
            "Unable to save order";

        return;
    }

    orderContent.hidden = false;

    renderOrder();
}

function renderOrder() {
    document.getElementById("pickupCode")
        .textContent = order.pickupCode;

    document.getElementById("machineName")
        .textContent = order.machineName;

    document.getElementById("orderNumber")
        .textContent = order.orderNumber;

    document.getElementById("orderDate")
        .textContent = new Date(order.createdAt)
        .toLocaleString("en-GB");

    document.getElementById("paymentMethod")
        .textContent = order.paymentMethod;

    document.getElementById("orderTotal")
        .textContent = formatPrice(order.total);

    renderReceiptItems();
    updateStatus();
}

function renderReceiptItems() {
    const container =
        document.getElementById("receiptItems");

    container.replaceChildren();

    order.items.forEach(item => {
        const row = document.createElement("div");
        row.className = "receipt-item";

        const icon = document.createElement("div");
        icon.className = "receipt-icon";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            icon.appendChild(image);
        } else {
            icon.textContent = item.icon;
        }

        const info = document.createElement("div");
        info.className = "receipt-info";

        const name = document.createElement("h4");
        name.textContent = item.name;

        const quantity = document.createElement("p");
        quantity.textContent =
            `Quantity: ${item.quantity}`;

        const price = document.createElement("span");
        price.className = "receipt-price";
        price.textContent = formatPrice(
            item.price * item.quantity
        );

        info.append(name, quantity);
        row.append(icon, info, price);
        container.append(row);
    });
}

function updateStatus() {
    const status = document.getElementById("orderStatus");

    if (order.pickupStatus === "collected") {
        status.textContent = "Order collected";

        pickupForm.hidden = true;

        pickupMessage.textContent =
            "Products collected successfully!";

        pickupMessage.className = "message-success";

    } else {
        status.textContent = "Ready for pickup";
        pickupForm.hidden = false;
    }
}

pickupForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!order || order.pickupStatus === "collected") {
        return;
    }

    const code = document.getElementById("codeInput")
        .value.trim();

    if (code !== order.pickupCode) {
        pickupMessage.textContent =
            "Incorrect pickup code. Please try again.";

        pickupMessage.className = "message-error";

        return;
    }

    order.pickupStatus = "collected";

    order.collectedAt = new Date().toISOString();

    try {
        saveOrder();
        updateStatus();

    } catch {
        order.pickupStatus = "ready";
        delete order.collectedAt;

        pickupMessage.textContent =
            "Unable to save pickup status.";

        pickupMessage.className = "message-error";
    }
});

document.getElementById("printButton")
    .addEventListener("click", () => {
        window.print();
    });

initializeOrder();