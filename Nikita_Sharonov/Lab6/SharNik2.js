const http = require("http");
const cassandra = require("cassandra-driver");
const url = require("url");

// === Настройки Cassandra ===
const client = new cassandra.Client({
  contactPoints: ['localhost', '127.0.0.1'],
  localDataCenter: 'datacenter1',
  socketOptions: {
    connectTimeout: 10000,
    readTimeout: 10000
  },
  queryOptions: {
    consistency: cassandra.types.consistencies.localQuorum
  }
});

const KEYSPACE = "filmsdb";
const TABLE = "films";
const PORT = 3001;

// === 25 фильмов ===
const filmsData = [
  ["матрица", "фантастика", 1999, 8.5],
  ["неваляшка", "комедия", 2007, 6.1],
  ["балерина", "боевик", 2025, 7.2],
  ["пассажиры", "триллер", 2016, 7.0],
  ["трансформеры", "фантастика", 2007, 7.6],
  ["огниво", "приключения", 2024, 7.4],
  ["настройщик", "драма", 2004, 7.7],
  ["куб", "триллер", 1997, 7.2],
  ["поиск", "детектив", 2018, 7.5],
  ["тор", "приключения", 2011, 7.1],
  ["легион", "боевик", 2010, 5.6],
  ["f1", "драма", 2025, 8.3],
  ["тёща", "комедия", 2023, 5.9],
  ["хищники", "фантастика", 2010, 6.5],
  ["гнев", "триллер", 2004, 7.9],
  ["супермен", "фантастика", 2025, 6.8],
  ["рэкетир", "боевик", 2007, 7.5],
  ["ермак", "история", 1996, 7.8],
  ["терминал", "комедия", 2004, 8.1],
  ["экипаж", "драма", 2016, 7.4],
  ["изгой", "приключения", 2000, 8.3],
  ["слендермен", "ужасы", 2018, 4.3],
  ["мстители", "фантастика", 2012, 7.9],
  ["великая", "история", 2023, 8.0],
  ["гаттака", "детектив", 1997, 8.2]
];

// === Создание Keyspace и Таблицы ===
async function initCassandra() {
  console.log("Инициализация Cassandra...");

  try {
    await client.connect();
    console.log("Подключение к Cassandra установлено.");
  } catch (error) {
    console.error("Ошибка подключения к Cassandra:", error.message);
    console.error("\nУбедитесь, что:");
    console.error("1. Cassandra запущена: docker-compose up -d");
    console.error("2. Порт 9042 доступен");
    console.error("3. Контейнер готов: docker-compose ps");
    console.error("\nДля запуска Cassandra выполните:");
    console.error("  docker-compose up -d");
    process.exit(1);
  }

  await client.execute(`
    CREATE KEYSPACE IF NOT EXISTS ${KEYSPACE}
    WITH replication = { 'class': 'SimpleStrategy', 'replication_factor': '1' }
  `);

  await client.execute(`USE ${KEYSPACE}`);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS ${TABLE} (
      id uuid PRIMARY KEY,
      title text,
      genre text,
      year int,
      rating float
    )
  `);

  console.log("Таблица проверена/создана.");

  // Проверка, есть ли данные
  const result = await client.execute(`SELECT COUNT(*) FROM ${TABLE}`);
  const count = result.rows[0]["count"];

  if (count > 0) {
    console.log("Данные в таблице уже есть:", count);
    return;
  }

  console.log("Таблица пустая — загружаю 25 фильмов...");

  for (const f of filmsData) {
    await client.execute(
      `INSERT INTO ${TABLE} (id, title, genre, year, rating) VALUES (uuid(), ?, ?, ?, ?)`,
      f,
      { prepare: true }
    );
  }

  console.log("Все фильмы загружены.");
}

// === Запрос на фильтрацию ===
async function filterFilms(query) {
  // Получаем все записи через SQL из Cassandra
  const result = await client.execute(
    `SELECT * FROM ${KEYSPACE}.${TABLE}`,
    [],
    { prepare: true }
  );

  if (!query || query.trim() === '') {
    return result.rows;
  }

  const pattern = `%${query}%`.toLowerCase();

  // Применяем SQL-подобную фильтрацию с LIKE логикой для всех полей
  // Эмулируем: WHERE title LIKE '%query%' OR genre LIKE '%query%' OR CAST(year AS text) LIKE '%query%' OR CAST(rating AS text) LIKE '%query%'
  return result.rows.filter(film => {
    const titleMatch = film.title && film.title.toLowerCase().includes(query.toLowerCase());
    const genreMatch = film.genre && film.genre.toLowerCase().includes(query.toLowerCase());
    // Для числовых полей преобразуем в строку и применяем LIKE логику
    const yearMatch = String(film.year).toLowerCase().includes(query.toLowerCase());
    const ratingMatch = String(film.rating).toLowerCase().includes(query.toLowerCase());
    
    return titleMatch || genreMatch || yearMatch || ratingMatch;
  });
}

// === Запуск HTTP-сервера ===
async function startServer() {
  await initCassandra();

  http.createServer(async (req, res) => {
    const parsed = url.parse(req.url, true);

    // API фильтра
    if (parsed.pathname === "/filter") {
      const q = (parsed.query.q || "").toLowerCase().trim();
      const data = await filterFilms(q);
      
      // Округляем рейтинг до одного знака после запятой
      const formattedData = data.map(film => ({
        ...film,
        rating: typeof film.rating === 'number' 
          ? parseFloat(film.rating.toFixed(1)) 
          : parseFloat(parseFloat(film.rating).toFixed(1))
      }));

      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(formattedData));
      return;
    }

    // HTML интерфейс
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>Фильмы (Cassandra)</title>
<style>
  body {
    font-family: Arial;
    background: #243b55;
    color: white;
    text-align: center;
  }
  input {
    width: 60%; padding: 10px; margin-top: 20px;
    font-size: 16px; border-radius: 5px; border: none;
  }
  table {
    width: 90%; margin: 20px auto;
    border-collapse: collapse;
    background: #1e2a38;
  }
  td, th {
    border: 1px solid #555; padding: 10px;
  }
  .highlight { background: yellow; color: black; }
</style>
</head>
<body>

<h1>Фильмы (Cassandra) — динамический фильтр</h1>
<input id="search" placeholder="Введите текст...">
<table>
<thead><tr>
  <th>Название</th><th>Жанр</th><th>Год</th><th>Рейтинг</th>
</tr></thead>
<tbody id="tbody"></tbody>
</table>

<script>
async function load(filter="") {
  const r = await fetch("/filter?q=" + encodeURIComponent(filter));
  const films = await r.json();
  const tb = document.getElementById("tbody");

  const hl = (txt,q) =>
    !q ? txt : txt.replace(new RegExp("(" + q + ")","gi"), "<span class='highlight'>$1</span>");

  tb.innerHTML = films.map(f => {
    const rating = typeof f.rating === 'number' ? f.rating.toFixed(1) : parseFloat(f.rating).toFixed(1);
    return \`<tr>
      <td>\${hl(f.title, filter)}</td>
      <td>\${hl(f.genre, filter)}</td>
      <td>\${hl(String(f.year), filter)}</td>
      <td>\${hl(rating, filter)}</td>
     </tr>\`;
  }).join("");
}

document.getElementById("search").oninput = e => load(e.target.value.toLowerCase());
load();
</script>

</body></html>
`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Порт ${PORT} уже занят. Остановите другой процесс или используйте другой порт.`);
    } else {
      console.error('Ошибка сервера:', err);
    }
    process.exit(1);
  }).listen(PORT);

  console.log(`Сервер запущен: http://localhost:${PORT}`);
}

startServer();
