const { MongoClient } = require('mongodb');

const uri = 'mongodb://admin:admin@localhost:27016';
const client = new MongoClient(uri);

let db = null;

async function connect() {
  if (db) return db;
  
  await client.connect();
  db = client.db('shop');
  console.log('Подключено к MongoDB');
  return db;
}

async function close() {
  await client.close();
  db = null;
}

module.exports = { connect, close, client };
