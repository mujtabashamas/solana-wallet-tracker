const { connectPostgres } = require('./services/postgres.service');

(async () => {
  await connectPostgres();
  console.log('Connected to Postgres');



})();