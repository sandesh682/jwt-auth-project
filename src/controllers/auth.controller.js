const User = require("../models/user.model");
const RefreshToken = require("../models/refreshToken.model");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../services/token.service");

const { REFRESH_EXPIRY_MS } = require("../config/env");

// 🍪 Cookie config
const cookieOptions = {
  httpOnly: true,
  secure: false, // ⚠️ make true in production (HTTPS)
  sameSite: "strict",
};

// 📝 REGISTER
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({ msg: "Email & password required" });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ msg: "User already exists" });
    }

    // 3. Create user (password auto-hashed via pre-save hook)
    const user = await User.create({ email, password });

    // 4. Response (never send password)
    res.status(201).json({
      msg: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// 🔑 LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate
    if (!email || !password) {
      return res.status(400).json({ msg: "Email & password required" });
    }

    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // 3. Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // 4. Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken();

    // 5. Store refresh token in DB
    await RefreshToken.create({
      token: refreshToken,
      userId: user._id,
      expiresAt: Date.now() + REFRESH_EXPIRY_MS,
    });

    // 6. Set cookie
    res.cookie("refreshToken", refreshToken, cookieOptions);

    // 7. Send access token
    res.json({ accessToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.refresh = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    // 1. Check token exists
    if (!token) {
      return res.sendStatus(401);
    }

    // 2. Find token in DB
    const storedToken = await RefreshToken.findOne({ token });

    if (!storedToken) {
      return res.sendStatus(403);
    }

    // 3. Check expiry
    if (storedToken.expiresAt < Date.now()) {
      await RefreshToken.deleteOne({ token });
      return res.sendStatus(403);
    }

    // 🔥 4. ROTATION (VERY IMPORTANT)
    await RefreshToken.deleteOne({ token });

    const newRefreshToken = generateRefreshToken();

    await RefreshToken.create({
      token: newRefreshToken,
      userId: storedToken.userId,
      expiresAt: Date.now() + REFRESH_EXPIRY_MS,
    });

    // 5. Create new access token
    const accessToken = generateAccessToken(storedToken.userId);

    // 6. Set new cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "strict",
    });

    // 7. Send new access token
    res.json({ accessToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};
