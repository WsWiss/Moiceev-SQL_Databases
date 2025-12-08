const http = require('http');
const fs = require('fs');
const initDatabase = require('./database-neo');

initDatabase().then((driver) => {
  const html = fs.readFileSync('index.html', 'utf8');
  
  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    }

    if (req.method === 'POST' && req.url === '/filter') {
      let body = '';
      req.on('data', chunk => body += chunk);
      
      req.on('end', async () => {
        const session = driver.session();
        try {
          const { filter = '' } = JSON.parse(body || '{}');
          
          let query, params = {};
          
          if (filter) {
            const searchTerm = filter.toLowerCase();
            const numFilter = parseInt(filter);
            
            query = `
              MATCH (e:Employee) 
              WHERE toLower(e.name) CONTAINS $search 
                 OR toLower(e.position) CONTAINS $search 
                 OR toLower(e.housing) CONTAINS $search 
                 OR toString(e.salary) CONTAINS $search  
                 OR e.salary = $num                      
              RETURN e ORDER BY e.name
            `;
            params.search = searchTerm;
            params.num = isNaN(numFilter) ? -1 : numFilter;
          } else {
            query = 'MATCH (e:Employee) RETURN e ORDER BY e.name';
          }
          
          const result = await session.run(query, params);
          const rows = result.records.map(record => {
            const e = record.get('e').properties;
            return {
              name: e.name,
              position: e.position,
              housing: e.housing,
              salary: e.salary?.toNumber?.() || e.salary
            };
          });
          
          res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ rows }));
          
        } catch (err) {
          console.error('Ошибка:', err);
          res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ error: 'Ошибка сервера' }));
        } finally {
          session.close();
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

}).catch(err => {
  console.error('Ошибка запуска:', err);
});