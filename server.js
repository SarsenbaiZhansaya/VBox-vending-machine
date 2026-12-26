const express = require("express");
const path = require("path");

const machines = require("./src/data/machines");
const products = require("./src/data/products");
const { version } = require("./package.json");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
    res.json({
        application: "VBox Smart Shop",
        status: "ok",
        version: version
    });
});

app.get("/api/machines", (req, res) => {
    res.json(machines);
});

app.get("/api/machines/:id", (req, res) => {
    const machine = machines.find(
        m => m.id === Number(req.params.id)
    );

    if (!machine) {
        return res.status(404).json({
            message: "Machine not found"
        });
    }

    res.json(machine);
});

app.get("/api/products", (req, res) => {
    res.json(products);
});

app.get("/api/products/:id", (req, res) => {
    const product = products.find(
        p => p.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

app.listen(PORT, () => {
    console.log(`VBox Smart Shop v${version} is running`);
    console.log(`http://localhost:${PORT}`);
});