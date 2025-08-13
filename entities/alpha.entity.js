const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'Alpha',
  tableName: 'alphas',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    userId: { type: 'varchar', nullable: false, comment: 'Owner user id' },
    presets: {
      type: 'jsonb',
      nullable: true,
      default: [],
      comment: 'Array of preset objects {name, launchpads, wallets, alphaMetrics, tokenMetrics}'
    },
    createdAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' }
  },
  relations: {
    tokens: {
      type: 'one-to-many',
      target: 'AlphaToken',
      inverseSide: 'alpha'
    }
  },
  indices: [
    // Core user lookup - CRITICAL
    { name: 'IDX_ALPHA_USER', columns: ['userId'] },

    // Time-based queries for analytics
    { name: 'IDX_ALPHA_CREATED_AT', columns: ['createdAt'] },
    { name: 'IDX_ALPHA_UPDATED_AT', columns: ['updatedAt'] },

    // Recent activity composite
    {
      name: 'IDX_ALPHA_USER_UPDATED',
      columns: ['userId', 'updatedAt']
    }
  ]
});
