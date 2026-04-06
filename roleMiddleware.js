const AppError = require('../utils/AppError');

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError(`You do not have permission to perform this action. Required role: ${roles.join(' or ')}`, 403));
    }
    next();
  };
};

const allowIf = (condition) => {
  return (req, res, next) => {
    if (condition(req)) {
      return next();
    }
    return next(new AppError('You do not have permission to perform this action', 403));
  };
};

module.exports = { restrictTo, allowIf };