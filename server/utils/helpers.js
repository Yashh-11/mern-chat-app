const jwt = require('jsonwebtoken');

/** Sign a JWT for a given user id. */
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });

/**
 * Wrap an async route handler so any thrown error is forwarded to the
 * central error handler instead of crashing the process.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/** Build a short, URL-safe room id such as `abc-defg-hij`. */
const generateRoomId = () => {
  const part = () => Math.random().toString(36).substring(2, 6);
  return `${part()}-${part()}-${part()}`;
};

module.exports = { generateToken, asyncHandler, generateRoomId };
