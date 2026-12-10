const db = require('../models');

const { OrderRecord, SyncEvent, sequelize } = db;

const processBatchSync = async (req, res, next) => {
  try {
    const { deviceId, events } = req.body;

    if (!deviceId || !Array.isArray(events) || events.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'deviceId and non-empty events array are required.'
      });
    }

    const results = [];

    for (const item of events) {
      const {
        idempotencyKey,
        actionType = 'CREATE_ORDER',
        orderCode,
        customerName = 'Umum',
        itemsSummary,
        totalAmount,
        paymentStatus = 'PAID',
        clientVersion = 1,
        clientCreatedAt
      } = item || {};

      if (!idempotencyKey || !orderCode || !itemsSummary || totalAmount === undefined) {
        results.push({
          idempotencyKey: idempotencyKey || null,
          orderCode: orderCode || null,
          status: 'REJECTED',
          reason: 'Missing required fields (idempotencyKey, orderCode, itemsSummary, totalAmount).'
        });
        continue;
      }

      const existingEvent = await SyncEvent.findOne({ where: { idempotencyKey } });
      if (existingEvent) {
        results.push({
          idempotencyKey,
          orderCode,
          status: 'DUPLICATE_IGNORED',
          originalStatus: existingEvent.status,
          reason: 'Event with this idempotencyKey has already been processed.'
        });
        continue;
      }

      const txResult = await sequelize.transaction(async (t) => {
        const currentOrder = await OrderRecord.findOne({
          where: { orderCode },
          transaction: t,
          lock: t.LOCK.UPDATE
        });

        if (actionType === 'CREATE_ORDER') {
          if (currentOrder) {
            const conflictReason = `Order ${orderCode} already exists at server version ${currentOrder.version}.`;
            await SyncEvent.create(
              {
                idempotencyKey,
                deviceId,
                actionType,
                orderCode,
                clientVersion,
                status: 'CONFLICT',
                conflictReason,
                payloadSnapshot: item,
                clientCreatedAt: clientCreatedAt ? new Date(clientCreatedAt) : new Date()
              },
              { transaction: t }
            );

            return {
              idempotencyKey,
              orderCode,
              status: 'CONFLICT',
              reason: conflictReason,
              serverVersion: currentOrder.version
            };
          }

          const createdOrder = await OrderRecord.create(
            {
              orderCode,
              customerName,
              itemsSummary,
              totalAmount,
              paymentStatus,
              version: 1,
              lastDeviceId: deviceId
            },
            { transaction: t }
          );

          await SyncEvent.create(
            {
              idempotencyKey,
              deviceId,
              actionType,
              orderCode,
              clientVersion,
              status: 'SYNCED',
              conflictReason: null,
              payloadSnapshot: item,
              clientCreatedAt: clientCreatedAt ? new Date(clientCreatedAt) : new Date()
            },
            { transaction: t }
          );

          return {
            idempotencyKey,
            orderCode,
            status: 'SYNCED',
            serverVersion: createdOrder.version
          };
        }

        if (actionType === 'UPDATE_ORDER') {
          if (!currentOrder) {
            const conflictReason = `Cannot update ${orderCode}: order not found on server.`;
            await SyncEvent.create(
              {
                idempotencyKey,
                deviceId,
                actionType,
                orderCode,
                clientVersion,
                status: 'CONFLICT',
                conflictReason,
                payloadSnapshot: item,
                clientCreatedAt: clientCreatedAt ? new Date(clientCreatedAt) : new Date()
              },
              { transaction: t }
            );

            return {
              idempotencyKey,
              orderCode,
              status: 'CONFLICT',
              reason: conflictReason
            };
          }

          if (Number(clientVersion) !== currentOrder.version) {
            const conflictReason = `Version mismatch for ${orderCode}: client v${clientVersion} vs server v${currentOrder.version}.`;
            await SyncEvent.create(
              {
                idempotencyKey,
                deviceId,
                actionType,
                orderCode,
                clientVersion,
                status: 'CONFLICT',
                conflictReason,
                payloadSnapshot: item,
                clientCreatedAt: clientCreatedAt ? new Date(clientCreatedAt) : new Date()
              },
              { transaction: t }
            );

            return {
              idempotencyKey,
              orderCode,
              status: 'CONFLICT',
              reason: conflictReason,
              serverVersion: currentOrder.version
            };
          }

          const nextVersion = currentOrder.version + 1;
          await currentOrder.update(
            {
              customerName: item.customerName ?? currentOrder.customerName,
              itemsSummary: item.itemsSummary ?? currentOrder.itemsSummary,
              totalAmount: item.totalAmount ?? currentOrder.totalAmount,
              paymentStatus: item.paymentStatus ?? currentOrder.paymentStatus,
              version: nextVersion,
              lastDeviceId: deviceId
            },
            { transaction: t }
          );

          await SyncEvent.create(
            {
              idempotencyKey,
              deviceId,
              actionType,
              orderCode,
              clientVersion,
              status: 'SYNCED',
              conflictReason: null,
              payloadSnapshot: item,
              clientCreatedAt: clientCreatedAt ? new Date(clientCreatedAt) : new Date()
            },
            { transaction: t }
          );

          return {
            idempotencyKey,
            orderCode,
            status: 'SYNCED',
            serverVersion: nextVersion
          };
        }

        return {
          idempotencyKey,
          orderCode,
          status: 'REJECTED',
          reason: `Unsupported actionType: ${actionType}`
        };
      });

      results.push(txResult);
    }

    return res.status(200).json({
      success: true,
      deviceId,
      processedCount: results.length,
      results
    });
  } catch (err) {
    next(err);
  }
};

const getSyncStatus = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.deviceId) {
      where.deviceId = req.query.deviceId;
    }
    if (req.query.status) {
      where.status = req.query.status;
    }

    const events = await SyncEvent.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    return res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (err) {
    next(err);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await OrderRecord.findAll({
      order: [['updatedAt', 'DESC']],
      limit: 100
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  processBatchSync,
  getSyncStatus,
  getOrders
};