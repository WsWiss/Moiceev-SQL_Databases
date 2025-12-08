const http = require('http');
const fs = require('fs');
const initDatabase = require('./database-mongo');

initDatabase().then((client) => {
  const htmlTemplate = fs.readFileSync('index.html', 'utf8');
  
  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(htmlTemplate);
    }

    if (req.method === 'POST' && req.url === '/filter') {
      let body = '';
      req.on('data', chunk => body += chunk);
      
      req.on('end', async () => {
        let filter = '';
        try {
          filter = JSON.parse(body || '{}').filter || '';
        } catch {
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          return res.end(JSON.stringify({ error: 'Некорректный JSON-запрос' }));
        }

        try {
          const collection = client.db('employeesDB').collection('employees');
          let query = {};
          
          if (filter) {
            const conditions = [
              { name: { $regex: filter, $options: 'i' } },
              { position: { $regex: filter, $options: 'i' } },
              { housing: { $regex: filter, $options: 'i' } }
            ];
            
            if (!isNaN(filter) && filter.trim() !== '') {
              conditions.push({ salary: parseInt(filter) });
            }
            
            query = { $or: conditions };
          }

          const rows = await collection.find(query).toArray();
          res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ rows }));
          
        } catch (err) {
          res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ error: 'Ошибка чтения базы данных' }));
        }
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 — Страница не найдена");
  });

  server.listen(3000, () => {
    console.log("Сервер запущен: http://localhost:3000/");
  });

  process.on('SIGINT', async () => {
    await client.close();
    process.exit(0);
  });

}).catch(err => {
  console.error('Не удалось запустить сервер:', err);
});