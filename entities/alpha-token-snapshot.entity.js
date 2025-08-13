const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'AlphaTokenSnapshot',
  tableName: 'alpha_token_snapshots',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    alphaTokenId: { type: 'uuid', nullable: false },
    timestamp: { type: 'bigint', nullable: false },
    feedData: { type: 'jsonb', nullable: true },
    advancedFeedData: { type: 'jsonb', nullable: true },
    createdAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }
  },
  relations: {
    alphaToken: {
      type: 'many-to-one',
      target: 'AlphaToken',
      joinColumn: { name: 'alphaTokenId' },
      nullable: false,
      onDelete: 'CASCADE'
    }
  },
  indices: [
    // Time-based queries - CRITICAL for time series data
    { name: 'IDX_ALPHA_TOKEN_SNAPSHOT_TIME', columns: ['timestamp'] },
    { name: 'IDX_ALPHA_TOKEN_SNAPSHOT_CREATED', columns: ['createdAt'] },

    // Foreign key optimization (alphaToken relationship)
    { name: 'IDX_ALPHA_TOKEN_SNAPSHOT_ALPHA_TOKEN', columns: ['alphaTokenId'] },

    // Composite indices for time-series queries
    {
      name: 'IDX_ALPHA_TOKEN_SNAPSHOT_TOKEN_TIME',
      columns: ['alphaTokenId', 'timestamp']
    },
    {
      name: 'IDX_ALPHA_TOKEN_SNAPSHOT_TIME_RANGE',
      columns: ['timestamp', 'createdAt']
    }
  ]
});
