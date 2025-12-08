const express = require("express");
const path = require("path");
const connectDB = require("./database");

const app = express();
const PORT = 3001;

app.use(express.static(path.join(__dirname, "public")));

let collection;

// подключение MongoDB
connectDB().then(col => {
    collection = col;
});

app.get("/filter", async (req, res) => {
    const search = req.query.q ? req.query.q.toLowerCase() : "";

    const query = search
        ? {
              $or: [
                  { name: { $regex: search, $options: "i" } },
                  { type: { $regex: search, $options: "i" } }
              ]
          }
        : {};

    const products = await collection.find(query).toArray();

    const numbered = products.map((p, i) => ({
        _id: i + 1,
        name: p.name,
        price: p.price,
        type: p.type,
        stock: p.stock
    }));

    res.json(numbered);

});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
