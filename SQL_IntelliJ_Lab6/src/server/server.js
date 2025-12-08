const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3002;

app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/products', async (req, res) => {
  const q = (req.query.filter || '').trim();
  
  try {
    const query = 'SELECT * FROM products';
    const result = await db.execute(query, [], { prepare: true });
    
    // Фильтрация результатов на стороне приложения
    let rows = result.rows;
    if (q) {
      const qLower = q.toLowerCase();
      rows = rows.filter(row => {
        const name = (row.name || '').toLowerCase();
        const supplier = (row.supplier || '').toLowerCase();
        const category = (row.category || '').toLowerCase();
        const costStr = row.cost ? row.cost.toString() : '';
        const amountStr = row.amount ? row.amount.toString() : '';
        return name.includes(qLower) || 
               supplier.includes(qLower) || 
               category.includes(qLower) ||
               costStr.includes(q) || 
               amountStr.includes(q);
      });
    }
    
    // Преобразуем данные для фронтенда
    const products = rows.map(row => ({
      id: row.id || null,
      name: row.name,
      supplier: row.supplier,
      category: row.category,
      cost: row.cost ? parseFloat(row.cost.toString()) : 0,
      amount: row.amount || 0
    }))
    .sort((a, b) => (a.id || 0) - (b.id || 0)); // Сортировка по ID
    
    res.json(products);
  } catch (err) {
    console.error('Ошибка при запросе products:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/suppliers', async (req, res) => {
  const q = (req.query.filter || '').trim();
  
  try {
    const query = 'SELECT * FROM suppliers';
    const result = await db.execute(query, [], { prepare: true });
    
    // Фильтрация результатов на стороне приложения
    let rows = result.rows;
    if (q) {
      const qLower = q.toLowerCase();
      rows = rows.filter(row => {
        const companyName = (row.companyName || '').toLowerCase();
        const directorName = (row.directorName || '').toLowerCase();
        const directorPhone = (row.directorPhone || '').toLowerCase();
        const directorEmail = (row.directorEmail || '').toLowerCase();
        return companyName.includes(qLower) || 
               directorName.includes(qLower) || 
               directorPhone.includes(qLower) || 
               directorEmail.includes(qLower);
      });
    }
    
    // Преобразуем данные для фронтенда
    const suppliers = rows.map(row => ({
      id: row.id || null,
      companyName: row.companyName,
      directorName: row.directorName,
      directorPhone: row.directorPhone,
      directorEmail: row.directorEmail
    }))
    .sort((a, b) => (a.id || 0) - (b.id || 0)); // Сортировка по ID
    
    res.json(suppliers);
  } catch (err) {
    console.error('Ошибка при запросе suppliers:', err);
    res.status(500).json({ error: err.message });
  }
});

// Подключение к базе данных при запуске сервера
db.connect()
  .then(() => {
    console.log('Подключено к Cassandra');
    app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Ошибка подключения к Cassandra:', err);
    process.exit(1);
  });
