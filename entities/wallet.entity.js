const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'Wallet',
  tableName: 'wallets',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    address: { type: 'varchar', unique: true },
    name: { type: 'varchar', nullable: true },
    balance_sol: { type: 'decimal', default: 0 },
    balance_usd: { type: 'decimal', default: 0 },
    holdings: {
      type: 'jsonb',
      nullable: true,
      default: [],
      comment: 'List of token balances and metadata'
    },
    holdingscount: { type: 'int', default: 0 },
    network: {
      type: 'varchar',
      default: 'solana'
    },
    last_synced: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    created_at: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    updated_at: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
  },
  relations: {
    transactions: {
      type: 'one-to-many',
      target: 'Transaction',
      inverseSide: 'wallet',
    },
  },
  // Recommended indices for your Wallet entity
  indices: [
    // Core lookup - CRITICAL
    { name: 'IDX_WALLET_ADDRESS', columns: ['address'] },

    // Balance queries - for leaderboards and filtering
    { name: 'IDX_WALLET_BALANCE_SOL', columns: ['balance_sol'] },
    { name: 'IDX_WALLET_BALANCE_USD', columns: ['balance_usd'] },

    // Holdings analysis
    { name: 'IDX_WALLET_HOLDINGS_COUNT', columns: ['holdingscount'] },

    // Network filtering (if you expand to multiple chains)
    { name: 'IDX_WALLET_NETWORK', columns: ['network'] },

    // Time-based queries
    { name: 'IDX_WALLET_LAST_SYNCED', columns: ['last_synced'] },
    { name: 'IDX_WALLET_CREATED_AT', columns: ['created_at'] },

    // Composite indices for common query patterns
    {
      name: 'IDX_WALLET_NETWORK_BALANCE',
      columns: ['network', 'balance_usd']
    },
    {
      name: 'IDX_WALLET_ACTIVE_RICH',
      columns: ['last_synced', 'balance_sol']
    },
    {
      name: 'IDX_WALLET_HOLDINGS_BALANCE',
      columns: ['holdingscount', 'balance_usd']
    }
  ]
});
