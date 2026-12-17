const { ValidationError } = require('./errorHandler');

const validate = (schema) => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        const errors = error.details.reduce((acc, detail) => {
          acc[detail.path[0]] = detail.message;
          return acc;
        }, {});
        throw new ValidationError('Validation failed', errors);
      }

      req.body = value;
      next();
    } catch (err) {
      next(err);
    }
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req.query, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        const errors = error.details.reduce((acc, detail) => {
          acc[detail.path[0]] = detail.message;
          return acc;
        }, {});
        throw new ValidationError('Query validation failed', errors);
      }

      req.query = value;
      next();
    } catch (err) {
      next(err);
    }
  };
};

const validateParams = (schema) => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req.params, {
        abortEarly: false,
      });

      if (error) {
        const errors = error.details.reduce((acc, detail) => {
          acc[detail.path[0]] = detail.message;
          return acc;
        }, {});
        throw new ValidationError('Parameter validation failed', errors);
      }

      req.params = value;
      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = {
  validate,
  validateQuery,
  validateParams,
};
