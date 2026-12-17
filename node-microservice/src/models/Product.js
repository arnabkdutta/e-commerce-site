const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    cost: {
      type: Number,
      required: true,
      min: 0,
    },
    inventory: {
      quantity: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
      },
      reorderLevel: {
        type: Number,
        default: 10,
      },
      sku: {
        type: String,
        unique: true,
        sparse: true,
      },
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    images: [
      {
        url: String,
        altText: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    tags: [String],
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ 'inventory.sku': 1 });

productSchema.virtual('profit').get(function () {
  return this.price - this.cost;
});

productSchema.virtual('profitMargin').get(function () {
  if (this.cost === 0) return 0;
  return ((this.price - this.cost) / this.cost) * 100;
});

productSchema.set('toJSON', { virtuals: true });

productSchema.methods.isLowStock = function () {
  return this.inventory.quantity <= this.inventory.reorderLevel;
};

productSchema.methods.updateInventory = async function (quantity, operation = 'add') {
  if (operation === 'add') {
    this.inventory.quantity += quantity;
  } else if (operation === 'subtract') {
    if (this.inventory.quantity < quantity) {
      throw new Error('Insufficient stock');
    }
    this.inventory.quantity -= quantity;
  }
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);
