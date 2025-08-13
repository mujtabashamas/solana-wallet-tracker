const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'TokenScan',
  tableName: 'token_scans',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    // Core identifiers
    tokenAddress: { type: 'varchar', nullable: false, unique: true, comment: 'Token mint address' },
    bundleData: { type: 'jsonb', nullable: true, default: null },
    trackedWallets: { type: 'jsonb', nullable: true, default: null },
    kolWallets: { type: 'jsonb', nullable: true, default: null },
    whaleWallets: { type: 'jsonb', nullable: true, default: null },
    freshWallets: { type: 'jsonb', nullable: true, default: null },
    topHolderWallets: { type: 'jsonb', nullable: true, default: null },
    earlyBuyerWallets: { type: 'jsonb', nullable: true, default: null },
    devTokensHistory: { type: 'jsonb', nullable: true, default: null },
    similarTokens: { type: 'jsonb', nullable: true, default: null },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
  },
  relations: {
    token: {
      type: 'one-to-one',
      target: 'Token',
      inverseSide: 'tokenScan'
    }
  },
  indices: [
    // Core lookup - CRITICAL
    { name: 'IDX_TOKEN_SCAN_ADDRESS', columns: ['tokenAddress'] },

    // Time-based queries for cache invalidation and updates
    { name: 'IDX_TOKEN_SCAN_UPDATED_AT', columns: ['updatedAt'] },

    // JSONB indices for complex queries (if supported by your PostgreSQL version)
    // These are partial indices for better performance on large JSONB fields
    {
      name: 'IDX_TOKEN_SCAN_HAS_BUNDLE_DATA',
      columns: ['tokenAddress'],
      where: "bundle_data IS NOT NULL"
    },
    {
      name: 'IDX_TOKEN_SCAN_HAS_KOL_WALLETS',
      columns: ['tokenAddress'],
      where: "kol_wallets IS NOT NULL"
    },
    {
      name: 'IDX_TOKEN_SCAN_HAS_WHALE_WALLETS',
      columns: ['tokenAddress'],
      where: "whale_wallets IS NOT NULL"
    },
    {
      name: 'IDX_TOKEN_SCAN_HAS_TRACKED_WALLETS',
      columns: ['tokenAddress'],
      where: "tracked_wallets IS NOT NULL"
    },

    // Composite index for recent scan lookups
    {
      name: 'IDX_TOKEN_SCAN_RECENT',
      columns: ['tokenAddress', 'updatedAt']
    }
  ]
});
