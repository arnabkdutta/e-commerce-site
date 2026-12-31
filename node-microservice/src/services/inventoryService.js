const Product = require('../models/Product');
const { NotFoundError, ValidationError } = require('../middleware/errorHandler');

/**
 * Atomically deduct inventory for all order items using conditional updates.
 * Works on both standalone MongoDB and replica sets/Atlas.
 * If any item lacks sufficient stock or is inactive, all previously deducted
 * items in this call are rolled back.
 */
async function deductInventory(items) {
  const deducted = [];

  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          'inventory.quantity': { $gte: item.quantity },
        },
        { $inc: { 'inventory.quantity': -item.quantity } },
        { new: true }
      );

      if (!updated) {
        const product = await Product.findById(item.productId);
        if (!product || !product.isActive) {
          throw new NotFoundError(
            `Product ${item.productName || item.productId} is no longer available`
          );
        }

        throw new ValidationError('Insufficient stock', {
          [item.productId]: `Only ${product.inventory.quantity} items available`,
        });
      }

      deducted.push({ productId: item.productId, quantity: item.quantity });
    }

    return deducted;
  } catch (error) {
    if (deducted.length > 0) {
      await restoreInventory(deducted);
    }
    throw error;
  }
}

async function restoreInventory(items) {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { 'inventory.quantity': item.quantity },
    });
  }
}

module.exports = {
  deductInventory,
  restoreInventory,
};
