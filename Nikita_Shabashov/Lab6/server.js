const http = require('http');
const url = require('url');
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGODB_DB_NAME || 'catsDB';

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (pathname === '/') {
        // Главная страница (остается без изменений)
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
        res.end(`
<!DOCTYPE html>
<html>
<head>
    <title>Фильтр котов</title>
    <meta charset="UTF-8">
    <style>
        body {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
        }
        .filter-container {
            margin-bottom: 20px;
            text-align: center;
        }
        input {
            padding: 10px;
            font-size: 16px;
            width: 300px;
            margin-right: 10px;
        }
        button {
            padding: 10px 20px;
            font-size: 16px;
            cursor: pointer;
        }
        table {
            border-collapse: collapse;
            margin: 20px 0;
        }
        th, td {
            border: 1px solid #000;
            padding: 8px 12px;
            text-align: center;
        }
        th {
            background-color: #f0f0f0;
        }
        .count {
            margin-top: 10px;
            color: #666;
        }
    </style>
</head>
<body>
    <h1>Поиск котов</h1>

    <div class="filter-container">
        <input type="text" id="filterInput" placeholder="Введите текст для поиска...">
        <button onclick="filterCats()">Найти</button>
    </div>

    <div id="tableContainer">
        <table>
            <thead>
                <tr>
                    <th>Имя</th>
                    <th>Возраст</th>
                    <th>Цвет</th>
                    <th>Порода</th>
                    <th>Дата регистрации</th>
                </tr>
            </thead>
            <tbody id="catsTableBody">
                <!-- Данные будут загружены через AJAX -->
            </tbody>
        </table>
        <div class="count" id="count">Всего записей: 0</div>
    </div>

    <script>
        // Загрузка всех данных при старте
        window.onload = function() {
            filterCats('');
        }

        // Поиск при нажатии Enter
        document.getElementById('filterInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                filterCats();
            }
        });

        function filterCats() {
            const filterValue = document.getElementById('filterInput').value;

            fetch('/search?filter=' + encodeURIComponent(filterValue))
                .then(response => response.json())
                .then(data => {
                    updateTable(data);
                })
                .catch(error => {
                    console.error('Error:', error);
                });
        }

        function updateTable(cats) {
            const tbody = document.getElementById('catsTableBody');
            const countElement = document.getElementById('count');

            tbody.innerHTML = '';

            cats.forEach(cat => {
                const row = document.createElement('tr');
                row.innerHTML = \`
                    <td>\${cat.name}</td>
                    <td>\${cat.age}</td>
                    <td>\${cat.color}</td>
                    <td>\${cat.breed}</td>
                    <td>\${cat.registration_date}</td>
                \`;
                tbody.appendChild(row);
            });

            countElement.textContent = \`Найдено записей: \${cats.length}\`;
        }
    </script>
</body>
</html>
        `);
    } else if (pathname === '/search') {
        // API для поиска с MongoDB
        const filter = parsedUrl.query.filter || '';

        try {
            const client = new MongoClient(uri);
            await client.connect();
            const db = client.db(dbName);
            const collection = db.collection('cats');

            let query = {};

            if (filter) {
                // Создаем запрос для поиска по всем полям
                query = {
                    $or: [
                        { name: { $regex: filter, $options: 'i' } },
                        { color: { $regex: filter, $options: 'i' } },
                        { breed: { $regex: filter, $options: 'i' } },
                        { registration_date: { $regex: filter, $options: 'i' } }
                    ]
                };

                // Для числового поля age проверяем, является ли фильтр числом
                if (!isNaN(filter)) {
                    query.$or.push({ age: parseInt(filter) });
                }
            }

            const cats = await collection.find(query).sort({ name: 1 }).toArray();

            await client.close();

            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify(cats));

        } catch (err) {
            console.error('Database error:', err);
            res.writeHead(500, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({error: 'Database error'}));
        }
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(3003, () => {
    console.log('Сервер запущен: http://localhost:3003');
});