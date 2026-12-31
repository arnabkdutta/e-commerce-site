const joi = require('joi');

const schemas = {
  register: joi.object({
    email: joi
      .string()
      .email()
      .required()
      .messages({ 'string.email': 'Invalid email format' }),
    password: joi
      .string()
      .min(6)
      .required()
      .messages({ 'string.min': 'Password must be at least 6 characters' }),
    confirmPassword: joi
      .string()
      .required()
      .valid(joi.ref('password'))
      .messages({ 'any.only': 'Passwords do not match' }),
    firstName: joi.string().required().trim(),
    lastName: joi.string().required().trim(),
  }),

  login: joi.object({
    email: joi
      .string()
      .email()
      .required()
      .messages({ 'string.email': 'Invalid email format' }),
    password: joi.string().required(),
  }),

  googleLogin: joi.object({
    credential: joi.string().min(20).max(10000).required(),
  }),

  createProduct: joi.object({
    name: joi.string().required().trim().min(3),
    description: joi.string().required().trim(),
    category: joi.string().required().trim(),
    price: joi.number().required().positive().precision(2),
    cost: joi.number().required().positive().precision(2),
    inventory: joi.object({
      quantity: joi.number().required().integer().min(0),
      reorderLevel: joi.number().integer().default(10),
      sku: joi.string().optional(),
    }),
    images: joi.array().items(
      joi.object({
        url: joi.string().uri().required(),
        altText: joi.string(),
      })
    ),
    tags: joi.array().items(joi.string()),
  }),

  updateProduct: joi.object({
    name: joi.string().optional().trim().min(3),
    description: joi.string().optional().trim(),
    category: joi.string().optional().trim(),
    price: joi.number().optional().positive().precision(2),
    cost: joi.number().optional().positive().precision(2),
    inventory: joi.object({
      quantity: joi.number().optional().integer().min(0),
      reorderLevel: joi.number().optional().integer(),
    }),
    isActive: joi.boolean().optional(),
    tags: joi.array().items(joi.string()).optional(),
  }).min(1),

  createOrder: joi.object({
    items: joi
      .array()
      .items(
        joi.object({
          productId: joi.string().required(),
          quantity: joi.number().required().integer().positive(),
        })
      )
      .required()
      .min(1),
    shippingAddress: joi.object({
      fullName: joi.string().required().trim(),
      street: joi.string().required().trim(),
      city: joi.string().required().trim(),
      state: joi.string().required().trim(),
      zipCode: joi.string().required().trim(),
      country: joi.string().required().trim(),
      phone: joi.string().required().trim(),
    }).required(),
    paymentMethod: joi
      .string()
      .required()
      .valid('credit_card', 'debit_card', 'paypal', 'google_pay', 'bank_transfer'),
  }),

  updateOrderStatus: joi.object({
    status: joi
      .string()
      .required()
      .valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'),
  }),

  pagination: joi.object({
    page: joi.number().integer().min(1).default(1),
    limit: joi.number().integer().min(1).max(100).default(10),
    sortBy: joi.string().optional(),
    sortOrder: joi.string().valid('asc', 'desc').default('desc'),
  }),

  productFilters: joi.object({
    category: joi.string().optional(),
    minPrice: joi.number().optional().min(0),
    maxPrice: joi.number().optional().min(0),
    search: joi.string().optional().trim(),
    page: joi.number().integer().min(1).default(1),
    limit: joi.number().integer().min(1).max(100).default(10),
  }),

  objectId: joi.object({
    id: joi.string().hex().length(24).required(),
  }),
};

module.exports = schemas;
