const neo4j = require('neo4j-driver');

// Настройки из переменных окружения или значения по умолчанию
const NEO4J_URI = process.env.NEO4J_URI || 'bolt://localhost:7686';
const NEO4J_USER = process.env.NEO4J_USER || 'neo4j';
const NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || 'password123';

const driver = neo4j.driver(
  NEO4J_URI,
  neo4j.auth.basic(NEO4J_USER, NEO4J_PASSWORD)
);

async function initDatabase() {
  const session = driver.session();
  
  // Очистка старых данных
  await session.run('MATCH (n) DETACH DELETE n');
  
  // Данные сотрудников
  const employees = [
    { name: "Парфенов Сергей", position: "Директор", housing: "Треугольник-1", salary: 4000 },
    { name: "Мараханова Мария", position: "Координатор", housing: "Домик", salary: 6000 },
    { name: "Прянишников Михаил", position: "Ведущий", housing: "Хостел-3", salary: 2000 },
    { name: "Пехтерева Лия", position: "Ведущий", housing: "Домик", salary: 6000 },
    { name: "Глазкова Мария", position: "Координатор", housing: "Хостел-2", salary: 2000 },
    { name: "Лагунова Лилия", position: "Творческая группа", housing: "Хостел-2", salary: 2000 },
    { name: "Токарев Юрий", position: "Творческая группа", housing: "Хостел-3", salary: 2000 },
    { name: "Сахабутдинов Даниэль", position: "Творческая группа", housing: "Хостел-3", salary: 2000 },
    { name: "Козлова Александра", position: "Творческая группа", housing: "Хостел-2", salary: 2000 },
    { name: "Гиндуллин Дамир", position: "Музыкант", housing: "Хостел-3", salary: 2000 },
    { name: "Гиндуллина Карина", position: "Музыкант", housing: "Хостел-2", salary: 2000 },
    { name: "Сальникова Елена", position: "Бухгалтер", housing: "Домик", salary: 6000 },
    { name: "Кацко Егор", position: "Видеооператор", housing: "Лекториум", salary: 1000 },
    { name: "Алиханова Милена", position: "Фотограф", housing: "Домик", salary: 6000 },
    { name: "Громов Иван", position: "Звукооператор", housing: "Хостел-3", salary: 2000 },
    { name: "Краснов Алексей", position: "Спортинструктор", housing: "Хостел-3", salary: 2000 },
    { name: "Пирожок Даниил", position: "Спортинструктор", housing: "Лекториум", salary: 1000 },
    { name: "Парфенова Вилина", position: "Спортинструктор", housing: "Треугольник-1", salary: 4000 },
    { name: "Вачев Владимир", position: "Спикер", housing: "Треугольник-2", salary: 4000 },
    { name: "Вачева Мария", position: "Спикер", housing: "Треугольник-2", salary: 4000 },
    { name: "Лагунов Александр", position: "Наставник", housing: "Хостел-3", salary: 2000 },
    { name: "Коровин Владимир", position: "Наставник", housing: "Хостел-3", salary: 2000 },
    { name: "Рукавишникова Юлия", position: "Наставник", housing: "Хостел-2", salary: 2000 },
    { name: "Озрокова Гадасса", position: "Наставник", housing: "Хостел-2", salary: 2000 },
    { name: "Пирожок Кристина", position: "Наставник", housing: "Хостел-2", salary: 2000 }
  ];

  // Создаем всех сотрудников одним запросом
  await session.run(
    `UNWIND $employees AS emp
     CREATE (e:Employee {name: emp.name, position: emp.position, housing: emp.housing, salary: emp.salary})
     RETURN count(e)`,
    { employees }
  );

  // Создаем связи одним запросом
  await session.run(`
    MATCH (e1:Employee), (e2:Employee)
    WHERE e1.name < e2.name AND (
      e1.housing = e2.housing OR 
      e1.position = e2.position OR 
      e1.salary = e2.salary
    )
    CREATE (e1)-[:RELATED]->(e2)
  `);

  await session.close();
  console.log('✅ База данных создана');
  return driver;
}

module.exports = initDatabase;