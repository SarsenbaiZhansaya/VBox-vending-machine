document.addEventListener("DOMContentLoaded", () => {

    const grid = document.getElementById("machinesGrid");
    const search = document.getElementById("searchInput");
    const filter = document.getElementById("statusFilter");
    const count = document.getElementById("machineCount");

    const selectedBox = document.getElementById("selectedMachine");
    const selectedName = document.getElementById("selectedName");
    const selectedAddress = document.getElementById("selectedAddress");
    const continueBtn = document.getElementById("continueBtn");
    const message = document.getElementById("selectionMessage");

    let machines = [];
    let selectedId = Number(
        localStorage.getItem("selectedMachineId")
    );

    async function loadMachines() {
        try {
            const response = await fetch("/api/machines");

            if (!response.ok) {
                throw new Error("Request failed");
            }

            machines = await response.json();

            renderMachines();
            updateSelection();

        } catch (error) {
            count.textContent = "Unable to load locations";

            grid.innerHTML = `
                <div class="empty-state">
                    Failed to load vending machines.
                    Please refresh the page.
                </div>
            `;
        }
    }

    function renderMachines() {

        const query = search.value.toLowerCase().trim();
        const status = filter.value;

        const filtered = machines.filter(machine => {

            const matchesSearch =
                machine.name.toLowerCase().includes(query) ||
                machine.address.toLowerCase().includes(query);

            const matchesStatus =
                status === "all" ||
                machine.status === status;

            return matchesSearch && matchesStatus;
        });

        count.textContent =
            `${filtered.length} locations found`;

        grid.innerHTML = "";

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    No vending machines found.
                </div>
            `;
            return;
        }

        filtered.forEach(machine => {

            const card = document.createElement("article");

            card.className = "location-card";

            if (machine.id === selectedId) {
                card.classList.add("selected");
            }

            const online = machine.status === "online";

            card.innerHTML = `
                <div class="location-card-top">

                    <div class="location-icon">
                        ${machine.icon}
                    </div>

                    <span class="status ${machine.status}">
                        ${online ? "Online" : "Offline"}
                    </span>

                </div>

                <h3>${machine.name}</h3>

                <p class="location-address">
                    ${machine.address}
                </p>

                <div class="location-details">

                    <p>📍 ${machine.location}</p>

                    <p>🕒 ${machine.hours}</p>

                </div>

                <button class="select-btn"
                        ${online ? "" : "disabled"}>

                    ${
                        !online
                            ? "Unavailable"
                            : machine.id === selectedId
                                ? "Selected"
                                : "Select location"
                    }

                </button>
            `;

            const button = card.querySelector(".select-btn");

            button.addEventListener("click", () => {
                selectMachine(machine.id);
            });

            grid.appendChild(card);
        });
    }

    function selectMachine(id) {

        const machine = machines.find(item => item.id === id);

        if (!machine || machine.status !== "online") {
            return;
        }

        selectedId = id;

        localStorage.setItem(
            "selectedMachineId",
            String(id)
        );

        renderMachines();
        updateSelection();
    }

    function updateSelection() {

        const machine = machines.find(item =>
            item.id === selectedId &&
            item.status === "online"
        );

        if (!machine) {
            selectedBox.hidden = true;
            selectedId = 0;
            localStorage.removeItem("selectedMachineId");
            return;
        }

        selectedBox.hidden = false;
        selectedName.textContent = machine.name;
        selectedAddress.textContent = machine.address;
        message.textContent = "";
    }

    search.addEventListener("input", renderMachines);

    filter.addEventListener("change", renderMachines);

    continueBtn.addEventListener("click", () => {

        const machine = machines.find(item =>
            item.id === selectedId &&
            item.status === "online"
        );

        if (!machine) {
            message.textContent = "Please select a vending machine.";
            return;
        }

        window.location.href = "/products.html";
    });

    loadMachines();
});