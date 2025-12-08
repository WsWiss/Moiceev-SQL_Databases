const neo4j = require('neo4j-driver');

const driver = neo4j.driver('bolt://localhost:7685',
  neo4j.auth.basic('neo4j', '12345678')
);

const session = driver.session();

async function initData() {
  // Verify connection first
  const testSession = driver.session();
  try {
    await testSession.run('RETURN 1');
    await testSession.close();
  } catch (err) {
    await testSession.close();
    throw err;
  }

  const products = [
    { name: "Toshiba 55C450ME", price: 44999, type: "телевизор", stock: 100 },
            { name: "Honor MagicBook X16", price: 51999, type: "ноутбук", stock: 115 },
            { name: "Indesit MSD 615", price: 20999, type: "стиральная машина", stock: 143 },
            { name: "Grundig 65 GHU 7980", price: 55999, type: "телевизор", stock: 80 },
            { name: "HUAWEI MateView SE", price: 8999, type: "монитор", stock: 97 },
            { name: "HUAWEI MatePad 11.5 2026 TXZ-W09", price: 21999, type: "планшет", stock: 137 },
            { name: "Haier 65 Smart TV AX Pro", price: 69999, type: "телевизор", stock: 139 },
            { name: "TCL 55V6B", price: 29999, type: "телевизор", stock: 60 },
            { name: "Hisense WD3S8042BW1", price: 51999, type: "стиральная машина", stock: 128 },
            { name: "Thunderobot DF27F100", price: 9999, type: "монитор", stock: 96 },
            { name: "Xiaomi Monitor G27i ELA5375EU", price: 14999, type: "монитор", stock: 125 },
            { name: "Haier 55 Smart TV S7", price: 79999, type: "телевизор", stock: 93 },
            { name: "HUAWEI MateBook D 16", price: 45999, type: "ноутбук", stock: 76 },
            { name: "Carrera №561", price: 43999, type: "стиральная машина", stock: 107 },
            { name: "Xiaomi A27i", price: 11499, type: "монитор", stock: 71 },
            { name: "Samsung Galaxy Tab A9+", price: 15499, type: "планшет", stock: 83 },
            { name: "Acer Aspire Go", price: 60999, type: "ноутбук", stock: 147 },
            { name: "Hi WM0R615DEW", price: 32999, type: "стиральная машина", stock: 64 },
            { name: "Samsung S27D300GAI", price: 13999, type: "монитор", stock: 69 },
            { name: "HAUWEI MatePad SE", price: 17399, type: "планшет", stock: 79 },
            { name: "Lenovo IdeaPad 1", price: 29999, type: "ноутбук", stock: 88 },
            { name: "Beko WSPE7612W", price: 25999, type: "стиральная машина", stock: 94 },
            { name: "Honor Pad 9", price: 20999, type: "планшет", stock: 128 },
            { name: "Apple MacBook Air 13", price: 69999, type: "ноутбук", stock: 72 },
            { name: "Xiaomi Redmi Pad SE", price: 13999, type: "планшет", stock: 93 }
  ];

  for (const p of products) {
    await session.run(
      'MERGE (prod:Product {name: $name}) ' +
      'SET prod.price = $price, prod.type = $type, prod.stock = $stock',
      p
    );
  }
}

module.exports = { driver, session, initData };