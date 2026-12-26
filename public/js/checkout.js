const machineId = localStorage.getItem("selectedMachineId");
const cartKey = `vboxCart_${machineId}`;

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

    if (!Array.isArray(cart)) {
        cart = [];
    }
} catch {
    cart = [];
}

let machine = null;

const form = document.getElementById("checkoutForm");
const payButton = document.getElementById("payButton");
const message = document.getElementById("paymentMessage");

function formatPrice(price) {
    return Number(price).toLocaleString("en-US") + " ₸";
}

function calculateTotal() {
    return cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);
}

async function loadMachine() {
    if (!machineId) {
        message.textContent = "Please select a vending machine.";
        return;
    }

    try {
        const response = await fetch(
            `/api/machines/${encodeURIComponent(machineId)}`
        );

        if (!response.ok) {
            throw new Error("Machine not found");
        }

        machine = await response.json();

        document.getElementById("machineName")
            .textContent = machine.name;

        document.getElementById("machineAddress")
            .textContent = machine.address;

        if (machine.status !== "online") {
            message.textContent = "This machine is unavailable.";
            return;
        }

        payButton.disabled = cart.length === 0;

    } catch (error) {
        document.getElementById("machineName")
            .textContent = "Machine unavailable";

        message.textContent = "Unable to load vending machine.";
    }
}

function renderOrder() {
    const container = document.getElementById("orderItems");

    container.replaceChildren();

    if (cart.length === 0) {
        container.textContent = "Your cart is empty.";
        payButton.disabled = true;
    }

    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "order-item";

        const icon = document.createElement("div");
        icon.className = "order-item-icon";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            icon.appendChild(image);
        } else {
            icon.textContent = item.icon;
        }

        const info = document.createElement("div");
        info.className = "order-item-info";

        const name = document.createElement("h4");
        name.textContent = item.name;

        const quantity = document.createElement("p");
        quantity.textContent = `Quantity: ${item.quantity}`;

        const price = document.createElement("span");
        price.className = "order-item-price";
        price.textContent = formatPrice(
            item.price * item.quantity
        );

        info.append(name, quantity);
        row.append(icon, info, price);
        container.append(row);
    });

    const totalItems = cart.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    document.getElementById("totalItems")
        .textContent = totalItems;

    document.getElementById("orderTotal")
        .textContent = formatPrice(calculateTotal());
}

function generatePickupCode() {
    const random = new Uint32Array(1);

    crypto.getRandomValues(random);

    return String(100000 + random[0] % 900000);
}

form.addEventListener("submit", event => {
    event.preventDefault();

    if (!machine || machine.status !== "online" ||
        cart.length === 0) {
        message.textContent = "Unable to complete your order.";
        return;
    }

    const name = document.getElementById("customerName")
        .value.trim();

    const email = document.getElementById("customerEmail")
        .value.trim();

    const payment = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!name || !email || !payment) {
        message.textContent = "Please complete all fields.";
        return;
    }

    payButton.disabled = true;
    payButton.textContent = "Processing payment...";
    message.textContent = "";

    setTimeout(() => {
        const id = Date.now();

        const order = {
            id: id,
            orderNumber: "VB-" + id,
            machineId: machineId,
            machineName: machine.name,
            items: cart,
            total: calculateTotal(),
            paymentMethod: payment.value,
            status: "paid_demo",
            pickupCode: generatePickupCode(),
            pickupStatus: "ready",
            createdAt: new Date().toISOString()
        };

        try {
            localStorage.setItem(
                "vboxLastOrder",
                JSON.stringify(order)
            );

            localStorage.removeItem(cartKey);

            window.location.href = "/order.html";

        } catch (error) {
            message.textContent = "Unable to save your demo order.";
            payButton.disabled = false;
            payButton.textContent = "Confirm demo payment";
        }

    }, 1200);
});

payButton.disabled = true;

renderOrder();
loadMachine();