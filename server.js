const express = require("express");
const path = require("path");
const machines = require("./src/data/machines");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

app.get("/api/machines", (req, res) => {
    res.json(machines);
});

app.get("/api/machines/:id", (req, res) => {
    const id = Number(req.params.id);

    const machine = machines.find(item => item.id === id);

    if (!machine) {
        return res.status(404).json({
            message: "Machine not found"
        });
    }

    res.json(machine);
});

app.get("/api/health", (req, res) => {
    res.json({
        application: "VBox Smart Shop",
        status: "ok",
        version: "0.2.0"
    });
});

app.listen(PORT, () => {
    console.log(
        `VBox Smart Shop is running on port ${PORT}`
    );
});