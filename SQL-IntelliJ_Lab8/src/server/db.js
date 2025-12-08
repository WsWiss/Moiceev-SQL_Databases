const neo4j = require('neo4j-driver');

const uri = 'bolt://localhost:7687';
const user = 'neo4j';
const password = 'admin123';

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

let isConnected = false;

async function connect() {
  if (isConnected) return driver;
  
  try {
    await driver.verifyConnectivity();
    isConnected = true;
    console.log('Подключено к Neo4j');
    return driver;
  } catch (error) {
    console.error('Ошибка подключения к Neo4j:', error.message);
    throw error;
  }
}

function getSession() {
  return driver.session();
}

async function close() {
  await driver.close();
  isConnected = false;
}

module.exports = { connect, close, getSession, driver };
