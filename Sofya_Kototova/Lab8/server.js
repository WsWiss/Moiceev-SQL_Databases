const express = require('express');
const path = require('path');
const { session, initData } = require('./database');

const app = express();
const PORT = 3005;

app.use(express.static(path.join(__dirname, 'public')));

initData().then(() => console.log('Данные инициализированы'));

app.get('/filter', async (req, res) => {
  const search = req.query.q ? req.query.q.toLowerCase() : '';

  const query = search
    ? 'MATCH (p:Product) WHERE toLower(p.name) CONTAINS $q OR toLower(p.type) CONTAINS $q RETURN p'
    : 'MATCH (p:Product) RETURN p';

  try {
    const result = await session.run(query, { q: search });
    const products = result.records.map((r, i) => ({
      id: i + 1,
      name: r.get('p').properties.name,
      price: r.get('p').properties.price,
      type: r.get('p').properties.type,
      stock: r.get('p').properties.stock
    }));

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});