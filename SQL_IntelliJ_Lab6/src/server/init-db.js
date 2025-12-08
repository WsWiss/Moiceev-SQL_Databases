const cassandra = require('cassandra-driver');
const insertData = require('./insert-data');

const adminClient = new cassandra.Client({
  contactPoints: ['localhost'],
  localDataCenter: 'datacenter1'
});

(async () => {
  try {
    console.log('Подключение к Cassandra...');
    
    // Создание keyspace
    console.log('Создание keyspace...');
    await adminClient.execute(`
      CREATE KEYSPACE IF NOT EXISTS shop
      WITH replication = {
        'class': 'SimpleStrategy',
        'replication_factor': 1
      }
    `);
    console.log('Keyspace shop создан');

    // Использование keyspace
    await adminClient.execute('USE shop');

    // Создание таблицы products
    console.log('Создание таблицы products...');
    await adminClient.execute(`
      DROP TABLE IF EXISTS products
    `);
    await adminClient.execute(`
      CREATE TABLE products (
        id INT PRIMARY KEY,
        name TEXT,
        supplier TEXT,
        category TEXT,
        cost DECIMAL,
        amount INT
      )
    `);
    console.log('Таблица products создана');

    // Создание индексов для поиска
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON products (name)
    `);
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON products (supplier)
    `);
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON products (category)
    `);
    console.log('Индексы для products созданы');

    // Создание таблицы suppliers
    console.log('Создание таблицы suppliers...');
    await adminClient.execute(`
      DROP TABLE IF EXISTS suppliers
    `);
    await adminClient.execute(`
      CREATE TABLE suppliers (
        id INT PRIMARY KEY,
        "companyName" TEXT,
        "directorName" TEXT,
        "directorPhone" TEXT,
        "directorEmail" TEXT
      )
    `);
    console.log('Таблица suppliers создана');

    // Создание индексов для поиска
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON suppliers ("companyName")
    `);
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON suppliers ("directorName")
    `);
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON suppliers ("directorPhone")
    `);
    await adminClient.execute(`
      CREATE INDEX IF NOT EXISTS ON suppliers ("directorEmail")
    `);
    console.log('Индексы для suppliers созданы');

    await adminClient.shutdown();
    
    // Инициализация клиента с keyspace
    const client = new cassandra.Client({
      contactPoints: ['localhost'],
      localDataCenter: 'datacenter1',
      keyspace: 'shop'
    });
    
    await client.connect();
    
    await insertData(client);
    
    await client.shutdown();
    
  } catch (error) {
    console.error('Ошибка при инициализации:', error.message);
    process.exit(1);
  }
})();
