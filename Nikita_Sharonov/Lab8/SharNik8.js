const http = require("http");
const url = require("url");
const neo4j = require("neo4j-driver");

const PORT = process.env.PORT || 3003;

// Подключение к Neo4j
const NEO4J_URI = process.env.NEO4J_URI || "neo4j://localhost:7684";
const NEO4J_USER = process.env.NEO4J_USER || "neo4j";
const NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || "password";

const driver = neo4j.driver(
  NEO4J_URI,
  neo4j.auth.basic(NEO4J_USER, NEO4J_PASSWORD)
);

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
  ["гаттака", "детектив", 1997, 8.2],
];

async function initNeo4j() {
  const session = driver.session();

  try {
    const result = await session.run("MATCH (f:Film) RETURN count(f) AS c");
    const count = result.records[0].get("c").toInt();

    if (count === 0) {
      console.log("Neo4j пустой — загружаем 25 фильмов...");

      for (const f of filmsData) {
        await session.run(
          `CREATE (:Film {
            title: $title,
            genre: $genre,
            year: $year,
            rating: $rating
          })`,
          {
            title: f[0],
            genre: f[1],
            year: f[2],
            rating: f[3],
          }
        );
      }

      console.log("Фильмы загружены в Neo4j.");
    } else {
      console.log("В базе уже есть данные. Количество вершин:", count);
    }
  } finally {
    await session.close();
  }
}

// Фильтр
async function filterFilms(query) {
  const session = driver.session();

  if (!query || query.trim() === "") {
    const res = await session.run("MATCH (f:Film) RETURN f");
    await session.close();
    return res.records.map(r => r.get("f").properties);
  }

  const q = query.toLowerCase();

  const cypher = `
    MATCH (f:Film)
    WHERE toLower(f.title) CONTAINS $q
       OR toLower(f.genre) CONTAINS $q
       OR toString(f.year) CONTAINS $q
       OR toString(f.rating) CONTAINS $q
    RETURN f
  `;

  const res = await session.run(cypher, { q });
  await session.close();

  return res.records.map(r => r.get("f").properties);
}

// HTTP сервер
async function startServer() {
  await initNeo4j();

  http.createServer(async (req, res) => {
    const parsed = url.parse(req.url, true);

    // API /filter
    if (parsed.pathname === "/filter") {
      const q = (parsed.query.q || "").trim().toLowerCase();
      const data = await filterFilms(q);

      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(data));
      return;
    }

    // HTML интерфейс
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>Таблица фильмов (Neo4j)</title>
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

<h1>Список фильмов (Neo4j)</h1>
<input id="search" placeholder="Введите текст...">
<table>
<thead><tr>
  <th>Название</th><th>Жанр</th><th>Год выхода</th><th>Рейтинг</th>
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
    return \`<tr>
      <td>\${hl(f.title, filter)}</td>
      <td>\${hl(f.genre, filter)}</td>
      <td>\${hl(String(f.year), filter)}</td>
      <td>\${hl(String(f.rating), filter)}</td>
     </tr>\`;
  }).join("");
}

document.getElementById("search").oninput = e => load(e.target.value.toLowerCase());
load();
</script>

</body></html>
`);
  }).listen(PORT);

  console.log("Сервер запущен: http://localhost:" + PORT);
}

startServer();
