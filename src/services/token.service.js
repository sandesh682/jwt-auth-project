const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { ACCESS_SECRET, ACCESS_EXPIRY } = require("../config/env");

// 🔑 Access Token (JWT)
exports.generateAccessToken = (userId) => {
  return jwt.sign({ userId }, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRY,
  });
};

// 🔁 Refresh Token (random string)
exports.generateRefreshToken = () => {
  return uuidv4();
};
