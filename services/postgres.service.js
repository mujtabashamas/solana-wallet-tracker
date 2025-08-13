const { DataSource } = require('typeorm');
const { Client } = require('pg'); // <-- Add this
const config = require('../config');

// Import entity schemas
const Token = require('../entities/token.entity');
const Holder = require("../entities/holder.entity");
const HolderTokenHolding = require("../entities/holder-token-holding.entity");
const HolderAnalytics = require("../entities/holder-analytics.entity");

// Alpha scanner entities
const Alpha = require('../entities/alpha.entity');
const AlphaToken = require('../entities/alpha-token.entity');
const AlphaTokenSnapshot = require('../entities/alpha-token-snapshot.entity');

const KolsWallets = require('../entities/kols-wallets.entity');
const TokenScan = require('../entities/token-scan.entity');

// Split your env into two URL vars:
const MASTER_URL = config.DB.POSTGRES_MASTER_URL; // e.g. app-aurora-db.cluster-...amazonaws.com
const REPLICA_URL = config.DB.POSTGRES_REPLICA_URL; // e.g. app-aurora-db.cluster-ro-...amazonaws.com

// Normal AppDataSource (used AFTER database exists)
let AppDataSource;

if (config.DB.POSTGRES_REPLICA_URL && config.DB.POSTGRES_REPLICA_URL === "") {
  AppDataSource = new DataSource({
    type: 'postgres',
    replication: {
      master: {
        url: MASTER_URL,
        ssl: { rejectUnauthorized: false },
      },
      slaves: [{
        url: REPLICA_URL,
        ssl: { rejectUnauthorized: false },
      }],
    },
    synchronize: true,
    logging: false,
    ssl: {
      rejectUnauthorized: false,
    },
    entities: [Token, Holder, HolderTokenHolding, HolderAnalytics, Alpha, AlphaToken, AlphaTokenSnapshot, KolsWallets, TokenScan]
  });
} else {
  AppDataSource = new DataSource({
    type: 'postgres',
    url: MASTER_URL,
    synchronize: true,
    logging: false,
    ssl: {
      rejectUnauthorized: false,
    },
    entities: [Token, Holder, HolderTokenHolding, HolderAnalytics, Alpha, AlphaToken, AlphaTokenSnapshot, KolsWallets, TokenScan],
    extra: {
      keepAlive: true, // Keeps TCP socket open
      max: 10, // Max concurrent DB connections
      min: 1, // 👈 Keeps at least one alive
      idleTimeoutMillis: 0, // 👈 Never close idle connections
      connectionTimeoutMillis: 30000, // Wait 30s before failing to connect
    }
  });
}



// Function to create database if it doesn't exist
const createDatabaseIfNotExists = async () => {
  const databaseName = MASTER_URL.split('/').pop();
  const client = new Client({
    connectionString: MASTER_URL.replace(databaseName, 'postgres'),
    ssl: {
      rejectUnauthorized: false,
    },
  });


  try {
    await client.connect();
    console.log('Connected to server. Checking for database...');

    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname='${databaseName}'`);

    if (res.rowCount === 0) {
      console.log(`Database "${databaseName}" does not exist. Creating...`);
      await client.query(`CREATE DATABASE "${databaseName}"`);
      console.log(`Database "${databaseName}" created successfully.`);
    } else {
      console.log(`Database "${databaseName}" already exists.`);
    }
  } catch (error) {
    console.error('Error checking or creating database:', error);
    throw error;
  } finally {
    await client.end();
  }
};

const connectPostgres = async () => {
  try {
    await createDatabaseIfNotExists();
    await AppDataSource.initialize();
    return AppDataSource;
  } catch (err) {
    console.error('PostgreSQL Connection Error:', err);
    process.exit(1);
  }
};

module.exports = { connectPostgres, AppDataSource };
