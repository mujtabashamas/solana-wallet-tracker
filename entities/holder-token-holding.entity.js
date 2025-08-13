const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'HolderTokenHolding',
  tableName: 'holder_token_holdings',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },

    // Foreign keys
    holderId: { type: 'uuid', nullable: false },
    tokenId: { type: 'uuid', nullable: false },

    // Holding specific data
    amount: { type: 'decimal', precision: 30, scale: 10, nullable: true, comment: 'Amount of tokens held' },
    valueQuote: { type: 'decimal', precision: 30, scale: 10, nullable: true, comment: 'Value in quote currency (SOL)' },
    valueUsd: { type: 'decimal', precision: 30, scale: 10, nullable: true, comment: 'Value in USD' },
    percentage: { type: 'decimal', precision: 10, scale: 2, nullable: true, comment: 'Percentage of total supply held' },

    // Top holder tracking for this specific token
    isTopHolderForToken: { type: 'boolean', default: false, nullable: true, comment: 'Whether this wallet is a top holder for this specific token' },
    topHolderRankForToken: { type: 'int', nullable: true, comment: 'Rank among top holders for this specific token' },

    // Timestamps
    createdAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
  },
  relations: {
    holder: {
      type: 'many-to-one',
      target: 'Holder',
      joinColumn: {
        name: 'holder_id',
        referencedColumnName: 'id'
      },
      onDelete: 'CASCADE'
    },
    token: {
      type: 'many-to-one',
      target: 'Token',
      joinColumn: {
        name: 'token_id',
        referencedColumnName: 'id'
      },
      onDelete: 'CASCADE'
    }
  },
  indices: [
    // Unique constraint - CRITICAL
    { name: 'IDX_HOLDER_TOKEN_HOLDING_UNIQUE', columns: ['holderId', 'tokenId'], unique: true },

    // Foreign key lookups - CRITICAL
    { name: 'IDX_HOLDER_TOKEN_HOLDING_HOLDER', columns: ['holderId'] },
    { name: 'IDX_HOLDER_TOKEN_HOLDING_TOKEN', columns: ['tokenId'] },

    // Top holder queries
    { name: 'IDX_HOLDER_TOKEN_HOLDING_TOP', columns: ['isTopHolderForToken'] },
    { name: 'IDX_HOLDER_TOKEN_HOLDING_TOP_RANK', columns: ['topHolderRankForToken'] },

    // Value-based queries for analytics
    { name: 'IDX_HOLDER_TOKEN_HOLDING_AMOUNT', columns: ['amount'] },
    { name: 'IDX_HOLDER_TOKEN_HOLDING_VALUE_USD', columns: ['valueUsd'] },
    { name: 'IDX_HOLDER_TOKEN_HOLDING_VALUE_QUOTE', columns: ['valueQuote'] },
    { name: 'IDX_HOLDER_TOKEN_HOLDING_PERCENTAGE', columns: ['percentage'] },

    // Time-based queries
    { name: 'IDX_HOLDER_TOKEN_HOLDING_CREATED_AT', columns: ['createdAt'] },
    { name: 'IDX_HOLDER_TOKEN_HOLDING_UPDATED_AT', columns: ['updatedAt'] },

    // Composite indices for complex queries
    {
      name: 'IDX_HOLDER_TOKEN_TOP_BY_VALUE',
      columns: ['tokenId', 'isTopHolderForToken', 'valueUsd', 'topHolderRankForToken']
    },
    {
      name: 'IDX_HOLDER_TOKEN_VALUE_RANKING',
      columns: ['tokenId', 'valueUsd', 'percentage']
    },
    {
      name: 'IDX_HOLDER_TOKEN_AMOUNT_RANKING',
      columns: ['tokenId', 'amount', 'percentage']
    },
    {
      name: 'IDX_HOLDER_PORTFOLIO_VALUE',
      columns: ['holderId', 'valueUsd', 'updatedAt']
    },
    {
      name: 'IDX_HOLDER_TOKEN_TOP_HOLDERS',
      columns: ['isTopHolderForToken', 'topHolderRankForToken', 'valueUsd']
    }
  ]
}); 