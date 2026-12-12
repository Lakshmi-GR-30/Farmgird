/**
 * Centralized Error Handling Middleware
 */
function errorHandler(err, req, res, next) {
  console.error('[Error caught in middleware]:', err);

  let statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);

  let message = err.message || 'An internal server error occurred';
  const rawMsg = err.message || '';

  // Check for Prisma / cloud database connection or tenant/pooler issues
  const isDbConnectionError =
    err.name === 'PrismaClientInitializationError' ||
    err.code === 'P1000' ||
    err.code === 'P1001' ||
    err.code === 'P1002' ||
    rawMsg.includes("Can't reach database server") ||
    rawMsg.includes('ECONNREFUSED') ||
    rawMsg.includes('ENOTFOUND') ||
    rawMsg.includes('tenant/user') ||
    rawMsg.includes('Error querying the database: FATAL');

  if (isDbConnectionError) {
    statusCode = 503;
    message =
      'Database connection failed. Please verify DATABASE_URL points to an active MySQL or PostgreSQL/Supabase instance and that the database schema has been pushed.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || null,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
}

module.exports = errorHandler;
