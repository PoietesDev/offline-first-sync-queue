const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const OrderRecord = sequelize.define(
    'OrderRecord',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      orderCode: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true
      },
      customerName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'Umum'
      },
      itemsSummary: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      totalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false
      },
      paymentStatus: {
        type: DataTypes.ENUM('PAID', 'PENDING', 'VOID'),
        allowNull: false,
        defaultValue: 'PAID'
      },
      version: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      lastDeviceId: {
        type: DataTypes.STRING(64),
        allowNull: false
      }
    },
    {
      tableName: 'order_records'
    }
  );

  return OrderRecord;
};