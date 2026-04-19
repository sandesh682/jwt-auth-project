const jwt = require("jsonwebtoken");
const { ACCESS_SECRET } = require("../config/env");

exports.authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check header
    if (!authHeader) {
      return res.sendStatus(401);
    }

    // 2. Extract token
    const token = authHeader.split(" ")[1];

    // 3. Verify token
    const decoded = jwt.verify(token, ACCESS_SECRET);

    // 4. Attach user
    req.user = decoded;

    next();
  } catch (err) {
    // expired or invalid token
    return res.sendStatus(403);
  }
};
