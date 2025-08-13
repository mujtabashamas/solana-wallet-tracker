const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'Holder',
  tableName: 'holders',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    // Core wallet identifier
    wallet: { type: 'varchar', nullable: false, unique: true, comment: 'Wallet address' },

    // Analytics fields
    totalHoldings: { type: 'int', default: 0, nullable: true, comment: 'Total number of tokens held' },
    totalValue: { type: 'decimal', precision: 30, scale: 10, default: 0, nullable: true, comment: 'Total USD value of all holdings' },

    // Top holder tracking
    isTopHolder: { type: 'boolean', default: false, nullable: true, comment: 'Whether this wallet is a top holder' },
    topHolderRank: { type: 'int', nullable: true, comment: 'Rank among top holders' },

    // Timestamps
    createdAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
  },
  relations: {
    holderTokenHoldings: {
      type: 'one-to-many',
      target: 'HolderTokenHolding',
      inverseSide: 'holder'
    }
  },
  indices: [
    // Core wallet lookup - CRITICAL
    { name: 'IDX_HOLDER_WALLET', columns: ['wallet'] },

    // Top holder queries
    { name: 'IDX_HOLDER_TOP_HOLDER', columns: ['isTopHolder'] },
    { name: 'IDX_HOLDER_TOP_HOLDER_RANK', columns: ['topHolderRank'] },

    // Value-based queries for analytics
    { name: 'IDX_HOLDER_TOTAL_HOLDINGS', columns: ['totalHoldings'] },
    { name: 'IDX_HOLDER_TOTAL_VALUE', columns: ['totalValue'] },

    // Time-based queries
    { name: 'IDX_HOLDER_CREATED_AT', columns: ['createdAt'] },
    { name: 'IDX_HOLDER_UPDATED_AT', columns: ['updatedAt'] },

    // Composite indices for leaderboards and analytics
    {
      name: 'IDX_HOLDER_TOP_BY_VALUE',
      columns: ['isTopHolder', 'totalValue', 'topHolderRank']
    },
    {
      name: 'IDX_HOLDER_VALUE_HOLDINGS',
      columns: ['totalValue', 'totalHoldings']
    },
    {
      name: 'IDX_HOLDER_RANK_VALUE',
      columns: ['topHolderRank', 'totalValue']
    }
  ]
}); 