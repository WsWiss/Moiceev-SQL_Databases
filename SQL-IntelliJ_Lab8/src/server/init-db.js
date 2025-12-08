const { connect, getSession, close } = require('./db');
const insertData = require('./insert-data');

(async () => {
  try {
    console.log('Подключение к Neo4j...');
    await connect();
    
    const session = getSession();
    
    try {
      console.log('Очистка базы данных...');
      await session.run('MATCH (n) DETACH DELETE n');
      console.log('База данных очищена');
      
      // Создаём индексы для улучшения производительности поиска
      console.log('Создание индексов...');
      
      try {
        await session.run('CREATE INDEX product_id IF NOT EXISTS FOR (p:Product) ON (p.id)');
        await session.run('CREATE INDEX product_name IF NOT EXISTS FOR (p:Product) ON (p.name)');
        await session.run('CREATE INDEX product_category IF NOT EXISTS FOR (p:Product) ON (p.category)');
        await session.run('CREATE INDEX supplier_id IF NOT EXISTS FOR (s:Supplier) ON (s.id)');
        await session.run('CREATE INDEX supplier_companyName IF NOT EXISTS FOR (s:Supplier) ON (s.companyName)');
        console.log('Индексы созданы');
      } catch (error) {
        console.log('Индексы уже существуют или ошибка создания:', error.message);
      }
      
      // Вставляем данные
      await insertData();
      
      console.log('Инициализация завершена!');
    } finally {
      await session.close();
    }
  } catch (error) {
    console.error('Ошибка при инициализации:', error.message);
    process.exit(1);
  } finally {
    await close();
  }
})();
