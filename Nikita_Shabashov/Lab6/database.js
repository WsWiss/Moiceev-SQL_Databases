const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);
const dbName = process.env.MONGODB_DB_NAME || 'catsDB';

const cats = [
    { name: "Барсик", age: 3, color: "рыжий", breed: "дворовая", registration_date: "2023-10-26" },
    { name: "Мурка", age: 2, color: "черный", breed: "дворовая", registration_date: "2024-01-15" },
    { name: "Вася", age: 1, color: "белый", breed: "дворовая", registration_date: "2024-02-10" },
    { name: "Леопольд", age: 5, color: "рыжий", breed: "дворовая", registration_date: "2023-05-30" },
    { name: "Снежка", age: 4, color: "белый", breed: "дворовая", registration_date: "2023-11-11" },
    { name: "Зора", age: 2, color: "черный", breed: "дворовая", registration_date: "2024-01-08" },
    { name: "Гарфилд", age: 7, color: "рыжий", breed: "дворовая", registration_date: "2023-03-14" },
    { name: "Луна", age: 1, color: "серый", breed: "дворовая", registration_date: "2024-03-01" },
    { name: "Тучка", age: 3, color: "серый", breed: "дворовая", registration_date: "2023-12-05" },
    { name: "Рысь", age: 2, color: "рыжий", breed: "дворовая", registration_date: "2024-01-22" },
    { name: "Багира", age: 4, color: "черный", breed: "дворовая", registration_date: "2023-09-17" },
    { name: "Персик", age: 1, color: "рыжий", breed: "дворовая", registration_date: "2024-02-28" },
    { name: "Ночка", age: 2, color: "черный", breed: "дворовая", registration_date: "2024-01-30" },
    { name: "Умка", age: 5, color: "белый", breed: "дворовая", registration_date: "2023-08-10" },
    { name: "Клеопатра", age: 3, color: "черепаховый", breed: "дворовая", registration_date: "2023-10-01" },
    { name: "Чарли", age: 2, color: "рыжий", breed: "британская", registration_date: "2024-02-05" },
    { name: "Оливия", age: 4, color: "серый", breed: "британская", registration_date: "2023-07-21" },
    { name: "Амели", age: 1, color: "трехцветный", breed: "шотландская вислоухая", registration_date: "2024-03-10" },
    { name: "Баст", age: 3, color: "черный", breed: "сфинкс", registration_date: "2023-06-18" },
    { name: "Тайсон", age: 2, color: "серый", breed: "мейн-кун", registration_date: "2023-12-20" }
];

async function initializeDatabase() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db(dbName);
        const collection = db.collection('cats');

        // Проверяем, есть ли уже данные
        const count = await collection.countDocuments();

        if (count === 0) {
            // Вставляем данные
            const result = await collection.insertMany(cats);
            console.log(`База заполнена: ${result.insertedCount} котов добавлено`);
        } else {
            console.log('База уже заполнена');
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.close();
        console.log('Connection closed');
    }
}

initializeDatabase();