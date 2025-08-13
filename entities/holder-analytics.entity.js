const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'HolderAnalytics',
  tableName: 'holder_analytics',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },

    // Foreign key to token (one-to-one relationship)
    tokenId: { type: 'uuid', nullable: false, unique: true },

    // All time windows analytics stored as JSONB
    analytics: {
      type: 'jsonb',
      nullable: true,
      comment: 'Object with time windows as keys: { "1M": { totalCount, change, percent, chartData }, "5M": {...}, ... }'
    },

    // Timestamps
    createdAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
  },
  relations: {
    token: {
      type: 'one-to-one',
      target: 'Token',
      joinColumn: {
        name: 'tokenId',
        referencedColumnName: 'id'
      },
      onDelete: 'CASCADE'
    }
  },
  indices: [
    // Foreign key - CRITICAL for one-to-one relationship
    { name: 'IDX_HOLDER_ANALYTICS_TOKEN', columns: ['tokenId'] },

    // Time-based queries for analytics updates
    { name: 'IDX_HOLDER_ANALYTICS_CREATED_AT', columns: ['createdAt'] },
    { name: 'IDX_HOLDER_ANALYTICS_UPDATED_AT', columns: ['updatedAt'] },

    // Composite for recent analytics
    {
      name: 'IDX_HOLDER_ANALYTICS_TOKEN_UPDATED',
      columns: ['tokenId', 'updatedAt']
    }
  ]
}); 