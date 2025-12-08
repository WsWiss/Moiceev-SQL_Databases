const express = require('express');
const path = require('path');
const { connect } = require('./db');

const app  = express();
const PORT = 3004;

let db = null;

app.use(express.static(path.join(__dirname,'../public')));

app.get('/api/products', async (req, res) => {
  const q = (req.query.filter || '').trim().toLowerCase();
  
  try {
    let query = {};
    
    if (q) {
      // Поиск по регулярному выражению (регистронезависимый)
      const regex = { $regex: q, $options: 'i' };
      query = {
        $or: [
          { name: regex },
          { supplier: regex },
          { category: regex },
          { $expr: { $regexMatch: { input: { $toString: '$cost' }, regex: q } } },
          { $expr: { $regexMatch: { input: { $toString: '$amount' }, regex: q } } }
        ]
      };
    }
    
    const products = await db.collection('products').find(query).toArray();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/suppliers', async (req, res) => {
  const q = (req.query.filter || '').trim().toLowerCase();
  
  try {
    let query = {};
    
    if (q) {
      const regex = { $regex: q, $options: 'i' };
      query = {
        $or: [
          { companyName: regex },
          { directorName: regex },
          { directorPhone: regex },
          { directorEmail: regex }
        ]
      };
    }
    
    const suppliers = await db.collection('suppliers').find(query).toArray();
    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Инициализация подключения к БД и запуск сервера
(async () => {
  try {
    db = await connect();
    app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Ошибка подключения к MongoDB:', err.message);
    process.exit(1);
  }
})();
