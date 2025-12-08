const { getSession, close } = require('./db');

const PRODUCTS_DATA = [
  { id: 1, name: 'ASUS VivoBook 15', supplier: 'ASUS Suppliers', category: 'Ноутбук', cost: 54999, amount: 24 },
  { id: 2, name: 'Apple MacBook Air 13', supplier: 'Apple Distributors', category: 'Ноутбук', cost: 99990, amount: 12 },
  { id: 3, name: 'Acer Aspire 5', supplier: 'Acer Partners', category: 'Ноутбук', cost: 42999, amount: 24 },
  { id: 4, name: 'Lenovo IdeaPad 3', supplier: 'Lenovo Providers', category: 'Ноутбук', cost: 37990, amount: 12 },
  { id: 5, name: 'HP Pavilion 15', supplier: 'HP Solutions', category: 'Ноутбук', cost: 58900, amount: 24 },
  { id: 6, name: 'Dell XPS 13', supplier: 'Dell Technologies', category: 'Ноутбук', cost: 89990, amount: 24 },
  { id: 7, name: 'Samsung Galaxy A54', supplier: 'Samsung Mobile', category: 'Смартфон', cost: 29999, amount: 18 },
  { id: 8, name: 'Xiaomi Redmi Note 12', supplier: 'Xiaomi Official', category: 'Смартфон', cost: 19999, amount: 12 },
  { id: 9, name: 'iPhone 14', supplier: 'iPhone Center', category: 'Смартфон', cost: 79990, amount: 12 },
  { id: 10, name: 'Realme 10 Pro', supplier: 'Realme Distributors', category: 'Смартфон', cost: 24999, amount: 12 },
  { id: 11, name: 'Google Pixel 7', supplier: 'Google Store', category: 'Смартфон', cost: 59990, amount: 24 },
  { id: 12, name: 'Sony Xperia 10 IV', supplier: 'Sony Mobile', category: 'Смартфон', cost: 44990, amount: 24 },
  { id: 13, name: 'Sony WH-1000XM4', supplier: 'Sony Audio', category: 'Аудиотехника', cost: 19990, amount: 12 },
  { id: 14, name: 'JBL Flip 6', supplier: 'JBL Official', category: 'Аудиотехника', cost: 8990, amount: 12 },
  { id: 15, name: 'Apple AirPods Pro', supplier: 'Apple Audio', category: 'Аудиотехника', cost: 24990, amount: 12 },
  { id: 16, name: 'Marshall Major IV', supplier: 'Marshall Sound', category: 'Аудиотехника', cost: 12990, amount: 12 },
  { id: 17, name: 'Sennheiser HD 450BT', supplier: 'Sennheiser Pro', category: 'Аудиотехника', cost: 14990, amount: 24 },
  { id: 18, name: 'Blue Yeti', supplier: 'Blue Microphones', category: 'Аудиотехника', cost: 15990, amount: 12 },
  { id: 19, name: 'Dell S2721HS', supplier: 'Dell Monitors', category: 'Монитор', cost: 28999, amount: 24 },
  { id: 20, name: 'AOC 24G2U', supplier: 'AOC Displays', category: 'Монитор', cost: 18990, amount: 18 },
  { id: 21, name: 'Samsung Odyssey G5', supplier: 'Samsung Mobile', category: 'Монитор', cost: 32990, amount: 24 },
  { id: 22, name: 'LG UltraGear 27GN800', supplier: 'AOC Displays', category: 'Монитор', cost: 41990, amount: 24 },
  { id: 23, name: 'ASUS TUF Gaming VG249Q', supplier: 'ASUS Suppliers', category: 'Монитор', cost: 23990, amount: 24 },
  { id: 24, name: 'Apple iPad Air', supplier: 'Apple Distributors', category: 'Планшет', cost: 59990, amount: 12 },
  { id: 25, name: 'Samsung Galaxy Tab S9', supplier: 'Samsung Mobile', category: 'Планшет', cost: 79990, amount: 24 },
  { id: 26, name: 'Huawei MatePad Pro', supplier: 'Xiaomi Official', category: 'Планшет', cost: 45990, amount: 12 },
  { id: 27, name: 'Xiaomi Pad 6', supplier: 'Xiaomi Official', category: 'Планшет', cost: 34990, amount: 12 },
  { id: 28, name: 'Lenovo Tab P11 Plus', supplier: 'Lenovo Providers', category: 'Планшет', cost: 27990, amount: 12 },
  { id: 29, name: 'Logitech MX Master 3', supplier: 'Dell Technologies', category: 'Периферия', cost: 8990, amount: 6 },
  { id: 30, name: 'Keychron K8', supplier: 'Acer Partners', category: 'Периферия', cost: 12000, amount: 6 },
  { id: 31, name: 'Razer DeathAdder V2', supplier: 'ASUS Suppliers', category: 'Периферия', cost: 5990, amount: 12 },
  { id: 32, name: 'ASUS ROG Strix Scope', supplier: 'ASUS Suppliers', category: 'Периферия', cost: 10990, amount: 12 },
  { id: 33, name: 'HyperX Cloud II', supplier: 'HP Solutions', category: 'Периферия', cost: 8990, amount: 12 },
  { id: 34, name: 'LG OLED55C2', supplier: 'Sony Audio', category: 'Телевизор', cost: 89999, amount: 36 },
  { id: 35, name: 'Samsung QE55Q70B', supplier: 'Samsung Mobile', category: 'Телевизор', cost: 69999, amount: 24 },
  { id: 36, name: 'Sony XR-55X90K', supplier: 'Sony Mobile', category: 'Телевизор', cost: 79990, amount: 36 },
  { id: 37, name: 'TCL 55C735', supplier: 'Xiaomi Official', category: 'Телевизор', cost: 54990, amount: 24 },
  { id: 38, name: 'Philips 50PUS8807', supplier: 'AOC Displays', category: 'Телевизор', cost: 65990, amount: 24 },
  { id: 39, name: 'Canon EOS R50', supplier: 'Google Store', category: 'Фототехника', cost: 54990, amount: 12 },
  { id: 40, name: 'Sony ZV-1', supplier: 'Sony Mobile', category: 'Фототехника', cost: 69990, amount: 12 },
  { id: 41, name: 'Nikon Z50', supplier: 'Apple Distributors', category: 'Фототехника', cost: 64990, amount: 24 },
  { id: 42, name: 'Fujifilm X-T30 II', supplier: 'Sony Mobile', category: 'Фототехника', cost: 89990, amount: 12 },
  { id: 43, name: 'TP-Link Archer AX73', supplier: 'Dell Technologies', category: 'Сетевое оборудование', cost: 12999, amount: 12 },
  { id: 44, name: 'ASUS RT-AX82U', supplier: 'ASUS Suppliers', category: 'Сетевое оборудование', cost: 15990, amount: 36 },
  { id: 45, name: 'Xiaomi AX6000', supplier: 'Xiaomi Official', category: 'Сетевое оборудование', cost: 8990, amount: 12 },
  { id: 46, name: 'APC Back-UPS 1100', supplier: 'HP Solutions', category: 'Сетевое оборудование', cost: 19990, amount: 12 },
  { id: 47, name: 'Seagate BarraCuda 2TB', supplier: 'Dell Technologies', category: 'Накопитель', cost: 5990, amount: 24 },
  { id: 48, name: 'WD Blue SN570 1TB', supplier: 'Acer Partners', category: 'Накопитель', cost: 7990, amount: 60 },
  { id: 49, name: 'Samsung 870 EVO 500GB', supplier: 'Samsung Mobile', category: 'Накопитель', cost: 5990, amount: 60 },
  { id: 50, name: 'Kingston A400 480GB', supplier: 'Lenovo Providers', category: 'Накопитель', cost: 3490, amount: 36 }
];

const SUPPLIERS_DATA = [
  { id: 1, companyName: 'ASUS Suppliers', directorName: 'Алексей Иванов', directorPhone: '+7-911-123-4567', directorEmail: 'a.ivanov@asus-suppliers.ru' },
  { id: 2, companyName: 'Apple Distributors', directorName: 'Мария Петрова', directorPhone: '+7-911-234-5678', directorEmail: 'm.petrova@apple-dist.ru' },
  { id: 3, companyName: 'Acer Partners', directorName: 'Сергей Сидоров', directorPhone: '+7-911-345-6789', directorEmail: 's.sidorov@acer-partners.ru' },
  { id: 4, companyName: 'Lenovo Providers', directorName: 'Ольга Кузнецова', directorPhone: '+7-911-456-7890', directorEmail: 'o.kuznetsova@lenovo-prov.ru' },
  { id: 5, companyName: 'HP Solutions', directorName: 'Дмитрий Попов', directorPhone: '+7-911-567-8901', directorEmail: 'd.popov@hp-solutions.ru' },
  { id: 6, companyName: 'Dell Technologies', directorName: 'Екатерина Васильева', directorPhone: '+7-911-678-9012', directorEmail: 'e.vasileva@dell-tech.ru' },
  { id: 7, companyName: 'Samsung Mobile', directorName: 'Андрей Смирнов', directorPhone: '+7-911-789-0123', directorEmail: 'a.smirnov@samsung-mobile.ru' },
  { id: 8, companyName: 'Xiaomi Official', directorName: 'Наталья Морозова', directorPhone: '+7-911-890-1234', directorEmail: 'n.morozova@xiaomi-official.ru' },
  { id: 9, companyName: 'iPhone Center', directorName: 'Игорь Новиков', directorPhone: '+7-911-901-2345', directorEmail: 'i.novikov@iphone-center.ru' },
  { id: 10, companyName: 'Realme Distributors', directorName: 'Анна Федорова', directorPhone: '+7-911-012-3456', directorEmail: 'a.fedorova@realme-dist.ru' },
  { id: 11, companyName: 'Google Store', directorName: 'Павел Волков', directorPhone: '+7-911-123-4567', directorEmail: 'p.volkov@google-store.ru' },
  { id: 12, companyName: 'Sony Mobile', directorName: 'Юлия Алексеева', directorPhone: '+7-911-234-5678', directorEmail: 'y.alekseeva@sony-mobile.ru' },
  { id: 13, companyName: 'Sony Audio', directorName: 'Артем Лебедев', directorPhone: '+7-911-345-6789', directorEmail: 'a.lebedev@sony-audio.ru' },
  { id: 14, companyName: 'JBL Official', directorName: 'Ксения Семенова', directorPhone: '+7-911-456-7890', directorEmail: 'k.semenova@jbl-official.ru' },
  { id: 15, companyName: 'Apple Audio', directorName: 'Владимир Егоров', directorPhone: '+7-911-567-8901', directorEmail: 'v.egorov@apple-audio.ru' },
  { id: 16, companyName: 'Marshall Sound', directorName: 'Татьяна Орлова', directorPhone: '+7-911-678-9012', directorEmail: 't.orlova@marshall-sound.ru' },
  { id: 17, companyName: 'Sennheiser Pro', directorName: 'Максим Козлов', directorPhone: '+7-911-789-0123', directorEmail: 'm.kozlov@sennheiser-pro.ru' },
  { id: 18, companyName: 'Blue Microphones', directorName: 'Елена Павлова', directorPhone: '+7-911-890-1234', directorEmail: 'e.pavlova@blue-mic.ru' },
  { id: 19, companyName: 'Dell Monitors', directorName: 'Александра Николаева', directorPhone: '+7-911-901-2345', directorEmail: 'a.nikolaeva@dell-monitors.ru' },
  { id: 20, companyName: 'AOC Displays', directorName: 'Роман Захаров', directorPhone: '+7-911-012-3456', directorEmail: 'r.zakharov@aoc-displays.ru' }
];

async function insertData() {
  const session = getSession();
  
  try {
    console.log(' <-Копирование данных ->');
    
    // Создание поставщиков
    console.log(' Копирование поставщиков...');
    for (const supplier of SUPPLIERS_DATA) {
      await session.run(
        `CREATE (s:Supplier {
          id: $id,
          companyName: $companyName,
          directorName: $directorName,
          directorPhone: $directorPhone,
          directorEmail: $directorEmail
        })`,
        {
          id: supplier.id,
          companyName: supplier.companyName,
          directorName: supplier.directorName,
          directorPhone: supplier.directorPhone,
          directorEmail: supplier.directorEmail
        }
      );
    }
    console.log(` Скопировано ${SUPPLIERS_DATA.length} поставщиков`);
    
    // Создание товаров и связей с поставщиками
    console.log(' Копирование товаров...');
    for (const product of PRODUCTS_DATA) {
      await session.run(
        `MATCH (supplier:Supplier {companyName: $supplierName})
         CREATE (p:Product {
           id: $id,
           name: $name,
           category: $category,
           cost: $cost,
           amount: $amount
         })
         CREATE (p)-[:SUPPLIED_BY]->(supplier)`,
        {
          id: product.id,
          name: product.name,
          supplierName: product.supplier,
          category: product.category,
          cost: product.cost,
          amount: product.amount
        }
      );
    }
    console.log(` Скопировано ${PRODUCTS_DATA.length} товаров`);
    
    console.log(' Все данные успешно загружены в базу данных');
  } catch (error) {
    console.error(' Ошибка при вставке данных:', error.message);
    throw error;
  } finally {
    await session.close();
  }
}

if (require.main === module) {
  (async () => {
    try {
      await insertData();
      await close();
      console.log(' Копирование данных завершено!');
      process.exit(0);
    } catch (error) {
      console.error(' Критическая ошибка:', error);
      process.exit(1);
    }
  })();
}

module.exports = insertData;
