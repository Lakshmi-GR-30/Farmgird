// Vercel Serverless Function entrypoint
// Routes all /api/* requests directly to Express backend
const app = require('../server/src/server');

module.exports = (req, res) => {
  // Ensure req.url starts with /api for Express router matching
  if (req.url && !req.url.startsWith('/api') && !req.url.startsWith('/socket.io')) {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url);
  }
  return app(req, res);
};
