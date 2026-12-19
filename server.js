const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/health", (req, res) => {
    res.json({
        application: "VBox Smart Shop",
        status: "ok",
        version: "0.1.0"
    });
});

app.listen(PORT, () => {
    console.log(`VBox Smart Shop is running on port ${PORT}`);
});