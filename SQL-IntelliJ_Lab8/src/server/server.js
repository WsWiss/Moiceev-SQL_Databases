const express = require('express');
const path = require('path');
const { connect, getSession } = require('./db');

const app = express();
const PORT = 3006;

app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/products', async (req, res) => {
  const q = (req.query.filter || '').trim().toLowerCase();
  const session = getSession();
  
  try {
    let cypherQuery;
    let params = {};
    
    if (q) {
      // Поиск по всем полям товара и связанного поставщика
      cypherQuery = `
        MATCH (p:Product)-[:SUPPLIED_BY]->(s:Supplier)
        WHERE 
          toLower(p.name) CONTAINS $filter OR
          toLower(s.companyName) CONTAINS $filter OR
          toLower(p.category) CONTAINS $filter OR
          toString(p.cost) CONTAINS $filter OR
          toString(p.amount) CONTAINS $filter
        RETURN p.id as id, p.name as name, s.companyName as supplier, 
               p.category as category, p.cost as cost, p.amount as amount
        ORDER BY p.id
      `;
      params = { filter: q };
    } else {
      cypherQuery = `
        MATCH (p:Product)-[:SUPPLIED_BY]->(s:Supplier)
        RETURN p.id as id, p.name as name, s.companyName as supplier, 
               p.category as category, p.cost as cost, p.amount as amount
        ORDER BY p.id
      `;
    }
    
    const result = await session.run(cypherQuery, params);
    const products = result.records.map(record => {
      const id = record.get('id');
      const cost = record.get('cost');
      const amount = record.get('amount');
      return {
        id: typeof id === 'object' && id.toNumber ? id.toNumber() : id,
        name: record.get('name'),
        supplier: record.get('supplier'),
        category: record.get('category'),
        cost: typeof cost === 'object' && cost.toNumber ? cost.toNumber() : cost,
        amount: typeof amount === 'object' && amount.toNumber ? amount.toNumber() : amount
      };
    });
    
    res.json(products);
  } catch (err) {
    console.error('Ошибка при получении товаров:', err);
    res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
});

app.get('/api/suppliers', async (req, res) => {
  const q = (req.query.filter || '').trim().toLowerCase();
  const session = getSession();
  
  try {
    let cypherQuery;
    let params = {};
    
    if (q) {
      cypherQuery = `
        MATCH (s:Supplier)
        WHERE 
          toLower(s.companyName) CONTAINS $filter OR
          toLower(s.directorName) CONTAINS $filter OR
          toLower(s.directorPhone) CONTAINS $filter OR
          toLower(s.directorEmail) CONTAINS $filter
        RETURN s.id as id, s.companyName as companyName, s.directorName as directorName,
               s.directorPhone as directorPhone, s.directorEmail as directorEmail
        ORDER BY s.id
      `;
      params = { filter: q };
    } else {
      cypherQuery = `
        MATCH (s:Supplier)
        RETURN s.id as id, s.companyName as companyName, s.directorName as directorName,
               s.directorPhone as directorPhone, s.directorEmail as directorEmail
        ORDER BY s.id
      `;
    }
    
    const result = await session.run(cypherQuery, params);
    const suppliers = result.records.map(record => {
      const id = record.get('id');
      return {
        id: typeof id === 'object' && id.toNumber ? id.toNumber() : id,
        companyName: record.get('companyName'),
        directorName: record.get('directorName'),
        directorPhone: record.get('directorPhone'),
        directorEmail: record.get('directorEmail')
      };
    });
    
    res.json(suppliers);
  } catch (err) {
    console.error('Ошибка при получении поставщиков:', err);
    res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
});

// Инициализация подключения к БД и запуск сервера
(async () => {
  try {
    await connect();
    app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Ошибка подключения к Neo4j:', err.message);
    process.exit(1);
  }
})();
