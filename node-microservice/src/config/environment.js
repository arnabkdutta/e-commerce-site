const joi = require('joi');

const envSchema = joi.object({
  NODE_ENV: joi.string().valid('development', 'production', 'test').default('development'),
  PORT: joi.number().default(5000),
  MONGODB_URI: joi.string().default('mongodb://localhost:27017/ecommerce'),
  JWT_SECRET: joi.string().required(),
  JWT_EXPIRY: joi.string().default('15m'),
  JWT_REFRESH_SECRET: joi.string().required(),
  JWT_REFRESH_EXPIRY: joi.string().default('7d'),
  GOOGLE_CLIENT_ID: joi.string().allow('').default(''),
}).unknown();

const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Environment validation error: ${error.message}`);
}

module.exports = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  mongodb: {
    uri: envVars.MONGODB_URI,
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    expiry: envVars.JWT_EXPIRY,
    refreshSecret: envVars.JWT_REFRESH_SECRET,
    refreshExpiry: envVars.JWT_REFRESH_EXPIRY,
  },
  google: {
    clientId: envVars.GOOGLE_CLIENT_ID,
  },
};
