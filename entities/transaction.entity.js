const EntitySchema = require('typeorm').EntitySchema;

module.exports = new EntitySchema({
  name: 'Transaction',
  tableName: 'transactions',
  columns: {
    id: { primary: true, type: 'uuid', generated: 'uuid' },
    wallet_id: { type: 'uuid', nullable: false },
    from_address: { type: 'varchar', nullable: true },
    to_address: { type: 'varchar', nullable: false },
    amount: { type: 'decimal', precision: 20, scale: 8, nullable: false },
    type: { type: 'varchar', nullable: false }, // Transaction type (deposit/withdraw)
    token_address: {
      type: 'varchar',
      nullable: true,
      comment: 'Token mint address for SPL transactions'
    },
    priority_fee: { type: 'decimal', precision: 20, scale: 8, nullable: true },
    fee_amount: { type: 'decimal', precision: 20, scale: 8, nullable: false },
    status: { type: 'varchar', nullable: false },
    signature: { type: 'varchar', nullable: false },
    metadata: {
      type: 'jsonb',
      nullable: true,
      default: {},
      comment: 'Additional transaction metadata (token info, decimals, etc)'
    },
    error_message: { type: 'text', nullable: true },
    confirmed_at: { type: 'timestamp', nullable: true },
    created_at: { type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' },
  },
  relations: {
    wallet: {
      type: 'many-to-one',
      target: 'Wallet',
      inverseSide: 'transactions',
      joinColumn: { name: 'wallet_id', referencedColumnName: 'id' },
    },
  },
  // Critical indices for transaction performance
  indices: [
    // Core lookups - CRITICAL
    { name: 'IDX_TRANSACTION_SIGNATURE', columns: ['signature'], unique: true },
    { name: 'IDX_TRANSACTION_WALLET_ID', columns: ['wallet_id'] },
    { name: 'IDX_TRANSACTION_FROM_ADDRESS', columns: ['from_address'] },
    { name: 'IDX_TRANSACTION_TO_ADDRESS', columns: ['to_address'] },

    // Token-based queries
    { name: 'IDX_TRANSACTION_TOKEN_ADDRESS', columns: ['token_address'] },

    // Status and type filtering
    { name: 'IDX_TRANSACTION_STATUS', columns: ['status'] },
    { name: 'IDX_TRANSACTION_TYPE', columns: ['type'] },

    // Time-based queries - CRITICAL for analytics
    { name: 'IDX_TRANSACTION_CREATED_AT', columns: ['created_at'] },
    { name: 'IDX_TRANSACTION_CONFIRMED_AT', columns: ['confirmed_at'] },

    // Amount-based queries for analytics
    { name: 'IDX_TRANSACTION_AMOUNT', columns: ['amount'] },
    { name: 'IDX_TRANSACTION_FEE_AMOUNT', columns: ['fee_amount'] },

    // Composite indices for common query patterns
    {
      name: 'IDX_TRANSACTION_TYPE_STATUS',
      columns: ['type', 'status', 'created_at']
    },
    {
      name: 'IDX_TRANSACTION_TOKEN_TIME',
      columns: ['token_address', 'created_at']
    },
    {
      name: 'IDX_TRANSACTION_FROM_TO_TIME',
      columns: ['from_address', 'to_address', 'created_at']
    },
    {
      name: 'IDX_TRANSACTION_AMOUNT_TIME',
      columns: ['amount', 'created_at']
    },
    {
      name: 'IDX_TRANSACTION_STATUS_CONFIRMED',
      columns: ['status', 'confirmed_at']
    }
  ]
}); 