const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'Token',
  tableName: 'tokens',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    // Core identifiers
    tokenAddress: { type: 'varchar', nullable: false, unique: true, comment: 'Token mint address' },
    token: { type: 'jsonb', nullable: false },
    background: { type: 'varchar', default: null, nullable: true },
    pools: { type: 'jsonb', nullable: true },
    pool: { type: 'jsonb', nullable: true },
    launchpad: { type: 'jsonb', nullable: true },
    verified: { type: 'boolean', default: false, nullable: true },
    age: { type: 'int', default: 1, nullable: true },
    createdAt: { type: 'bigint', nullable: true },
    tokenSupply: { type: 'varchar', nullable: true },
    priceInSol: { type: 'varchar', nullable: true },
    priceInUsd: { type: 'varchar', nullable: true },
    price: { type: 'jsonb', nullable: true },
    liquidity: { type: 'jsonb', nullable: true },
    volume: { type: 'jsonb', nullable: true },
    marketCap: { type: 'jsonb', nullable: true },
    risk: { type: 'jsonb', nullable: true },
    buys: { type: 'int', default: 0, nullable: true },
    sells: { type: 'int', default: 0, nullable: true },
    txns: { type: 'int', default: 0, nullable: true },
    percentages: { type: 'jsonb', nullable: true },
    devAddress: { type: 'varchar', nullable: true },
    devHoldings: { type: 'jsonb', nullable: true },
    devHoldingsPercentage: { type: 'decimal', precision: 10, scale: 2, default: 0, nullable: true },
    dexScreener: { type: 'jsonb', nullable: true },
    time: { type: 'varchar', nullable: true },
    // Simplified holder analytics
    holdersCount: { type: 'int', default: 0, nullable: true },
    topHoldersCount: { type: 'int', default: 0, nullable: true },
    holdersPercentage: { type: 'decimal', precision: 10, scale: 2, default: 0, nullable: true },
    topTenHoldersPercentage: { type: 'decimal', precision: 10, scale: 2, default: 0, nullable: true },

    volume24h: { type: 'decimal', default: 0, precision: 30, scale: 10, nullable: true },
    snipers: { type: 'jsonb', nullable: true },
    insiders: { type: 'jsonb', nullable: true },
    bundleId: { type: 'varchar', nullable: true },
    bundled: { type: 'int', default: 0, nullable: true },
    risks: { type: 'jsonb', nullable: true },
    rugged: { type: 'boolean', default: false, nullable: true },
    koth: { type: 'boolean', default: false, nullable: true },

    kol: { type: 'int', default: 0, nullable: true },
    bubbleMap: { type: 'jsonb', nullable: true },
    bubbleMapCluster: { type: 'jsonb', nullable: true },
    bundleCount: { type: 'int', default: 0, nullable: true },
    isPaused: { type: 'boolean', default: false, nullable: true },
    isVerified: { type: 'boolean', default: false, nullable: true },
    isNew: { type: 'boolean', default: false, nullable: true },
    isHot: { type: 'boolean', default: false, nullable: true },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
  },
  relations: {
    holderTokenHoldings: {
      type: 'one-to-many',
      target: 'HolderTokenHolding',
      inverseSide: 'token'
    },
    holderAnalytics: {
      type: 'one-to-one',
      target: 'HolderAnalytics',
      inverseSide: 'token'
    },
    tokenScan: {
      type: 'one-to-one',
      target: 'TokenScan',
      inverseSide: 'token'
    }
  },
  // Recommended indices for your Token entity
  indices: [
    // Existing
    { name: 'IDX_TOKEN_ADDRESS', columns: ['tokenAddress'] },

    // Performance queries - most important
    { name: 'IDX_TOKEN_VOLUME_24H', columns: ['volume24h'] },
    { name: 'IDX_TOKEN_MARKET_CAP', columns: ['marketCap'] }, // If you extract numeric value
    { name: 'IDX_TOKEN_PRICE_USD', columns: ['priceInUsd'] },
    { name: 'IDX_TOKEN_AGE', columns: ['age'] },

    // Status and filtering
    { name: 'IDX_TOKEN_VERIFIED', columns: ['verified'] },
    { name: 'IDX_TOKEN_RUGGED', columns: ['rugged'] },
    { name: 'IDX_TOKEN_PAUSED', columns: ['isPaused'] },

    // Hot tokens and trending
    { name: 'IDX_TOKEN_IS_HOT', columns: ['isHot'] },
    { name: 'IDX_TOKEN_IS_NEW', columns: ['isNew'] },
    { name: 'IDX_TOKEN_KOTH', columns: ['koth'] }, // King of the Hill

    // Trading activity
    { name: 'IDX_TOKEN_TXNS', columns: ['txns'] },
    { name: 'IDX_TOKEN_BUYS_SELLS', columns: ['buys', 'sells'] },

    // Holder metrics
    { name: 'IDX_TOKEN_HOLDERS_COUNT', columns: ['holdersCount'] },
    { name: 'IDX_TOKEN_DEV_HOLDINGS_PCT', columns: ['devHoldingsPercentage'] },

    // Risk and security
    { name: 'IDX_TOKEN_BUNDLE_COUNT', columns: ['bundleCount'] },
    { name: 'IDX_TOKEN_KOL', columns: ['kol'] },

    // Time-based queries
    { name: 'IDX_TOKEN_CREATED_AT', columns: ['createdAt'] },
    { name: 'IDX_TOKEN_UPDATED_AT', columns: ['updatedAt'] },

    // Composite indices for common query patterns
    {
      name: 'IDX_TOKEN_HOT_VERIFIED',
      columns: ['isHot', 'verified', 'volume24h']
    },
    {
      name: 'IDX_TOKEN_NEW_ACTIVE',
      columns: ['isNew', 'isPaused', 'rugged']
    },
    {
      name: 'IDX_TOKEN_PERFORMANCE',
      columns: ['volume24h', 'txns', 'age']
    },
    {
      name: 'IDX_TOKEN_SAFETY',
      columns: ['rugged', 'verified', 'devHoldingsPercentage']
    }
  ]
});
