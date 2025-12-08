const { connect, close } = require('./db');
const insertData = require('./insert-data');

(async () => {
  try {
    console.log('Подключение к MongoDB...');
    const db = await connect();
    
    console.log('Создание коллекций...');
    
    // Удаляем существующие коллекции, если есть
    const collections = await db.listCollections().toArray();
    for (const col of collections) {
      if (col.name === 'products' || col.name === 'suppliers') {
        await db.collection(col.name).drop();
        console.log(`Коллекция ${col.name} удалена`);
      }
    }
    
    // Создаём коллекции
    await db.createCollection('products');
    console.log('Коллекция products создана');
    
    await db.createCollection('suppliers');
    console.log('Коллекция suppliers создана');
    
    // Создаём индексы для поиска
    await db.collection('products').createIndex({ name: 'text', supplier: 'text', category: 'text' });
    await db.collection('suppliers').createIndex({ companyName: 'text', directorName: 'text', directorEmail: 'text' });
    console.log('Индексы созданы');
    
    // Вставляем данные
    await insertData(db);
    
    console.log('Инициализация завершена!');
  } catch (error) {
    console.error('Ошибка при инициализации:', error.message);
    process.exit(1);
  } finally {
    await close();
  }
})();
