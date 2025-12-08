const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

async function initDatabase() {
  try {
    await client.connect();
    const database = client.db('employeesDB');
    const collection = database.collection('employees');

    await collection.deleteMany({});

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

    await collection.insertMany(employees);
    console.log("База данных создана!");
    
    return client;
  } catch (err) {
    console.error('Ошибка при инициализации базы данных:', err);
    throw err;
  }
}

module.exports = initDatabase;