const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SyncEvent = sequelize.define(
    'SyncEvent',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      idempotencyKey: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      deviceId: {
        type: DataTypes.STRING(64),
        allowNull: false
      },
      actionType: {
        type: DataTypes.ENUM('CREATE_ORDER', 'UPDATE_ORDER'),
        allowNull: false
      },
      orderCode: {
        type: DataTypes.STRING(64),
        allowNull: false
      },
      clientVersion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      status: {
        type: DataTypes.ENUM('SYNCED', 'CONFLICT', 'REJECTED'),
        allowNull: false
      },
      conflictReason: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      payloadSnapshot: {
        type: DataTypes.JSON,
        allowNull: false
      },
      clientCreatedAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    {
      tableName: 'sync_events'
    }
  );

  return SyncEvent;
};