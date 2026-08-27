export const notFound = (req, res, next) => {
  // If it's an API route that wasn't found, return JSON
  if (req.originalUrl.startsWith('/api')) {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
  } else {
    next(); // Let Vite handle non-API 404s (SPA fallback)
  }
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
