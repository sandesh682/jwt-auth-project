require("dotenv").config();

module.exports = {
  PORT: process.env.PORT || 3000,
  MONGO_URI: process.env.MONGO_URI,
  ACCESS_SECRET: process.env.ACCESS_SECRET,
  ACCESS_EXPIRY: "1m",
  REFRESH_EXPIRY_MS: 7 * 24 * 60 * 60 * 1000,
};
