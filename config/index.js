require('dotenv').config();

module.exports = {
  DB: {
    POSTGRES_MASTER_URL: process.env.POSTGRES_MASTER_URL,
    POSTGRES_REPLICA_URL: process.env.POSTGRES_REPLICA_URL,
  },
};
