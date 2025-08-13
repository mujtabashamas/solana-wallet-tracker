const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'AlphaToken',
  tableName: 'alpha_tokens',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    tokenAddress: { type: 'varchar', nullable: false, unique: true },
    launchpad: { type: 'varchar', nullable: true },
    metricsCache: { type: 'jsonb', nullable: true, comment: 'Latest computed metrics for quick feed/advanced feed queries' },
    callsCount: { type: 'int', default: 0 },
    lastCalledAt: { type: 'bigint', nullable: true },
    volumes: { type: 'jsonb', nullable: true, default: {}, comment: 'Volume buckets e.g. {"1h":0,"4h":0,"6h":0,"12h":0,"24h":0}' },
    gainCallsUp: { type: 'int', default: 0, comment: 'Number of calls that resulted in positive gain' },
    gainCallsDown: { type: 'int', default: 0, comment: 'Number of calls that resulted in negative gain' },
    createdAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
    updatedAt: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' }
  },
  relations: {
    alpha: {
      type: 'many-to-one',
      target: 'Alpha',
      joinColumn: true,
      nullable: false,
      onDelete: 'CASCADE'
    },
    snapshots: {
      type: 'one-to-many',
      target: 'AlphaTokenSnapshot',
      inverseSide: 'alphaToken'
    }
  },
  indices: [
    // Core lookups - CRITICAL
    { name: 'IDX_ALPHA_TOKEN_ADDR', columns: ['tokenAddress'] },

    // Launchpad filtering
    { name: 'IDX_ALPHA_TOKEN_LAUNCHPAD', columns: ['launchpad'] },

    // Performance metrics
    { name: 'IDX_ALPHA_TOKEN_CALLS_COUNT', columns: ['callsCount'] },
    { name: 'IDX_ALPHA_TOKEN_LAST_CALLED', columns: ['lastCalledAt'] },
    { name: 'IDX_ALPHA_TOKEN_GAIN_CALLS_UP', columns: ['gainCallsUp'] },
    { name: 'IDX_ALPHA_TOKEN_GAIN_CALLS_DOWN', columns: ['gainCallsDown'] },

    // Time-based queries
    { name: 'IDX_ALPHA_TOKEN_CREATED_AT', columns: ['createdAt'] },
    { name: 'IDX_ALPHA_TOKEN_UPDATED_AT', columns: ['updatedAt'] },

    // Composite indices for performance analysis
    {
      name: 'IDX_ALPHA_TOKEN_PERFORMANCE',
      columns: ['callsCount', 'gainCallsUp', 'gainCallsDown']
    },
    {
      name: 'IDX_ALPHA_TOKEN_LAUNCHPAD_PERFORMANCE',
      columns: ['launchpad', 'callsCount', 'lastCalledAt']
    },
    {
      name: 'IDX_ALPHA_TOKEN_RECENT_ACTIVITY',
      columns: ['lastCalledAt', 'callsCount', 'updatedAt']
    }
  ]
});
