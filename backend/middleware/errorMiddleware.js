const notFound = (req, res, next) => {
  const error = new Error(`Route Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);

  let message = err.message;

  // Handle invalid MongoDB ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    res.status(404);
    message = 'Resource not found: invalid ID format';
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    res.status(400);
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    res.status(400);
    message = `Duplicate value for field: ${Object.keys(err.keyValue).join(', ')}`;
  }

  res.json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { notFound, errorHandler };
