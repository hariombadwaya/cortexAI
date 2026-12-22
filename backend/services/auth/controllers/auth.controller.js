
import { getAuth } from "firebase-admin/auth";
import { randomUUID } from "node:crypto";

import { app } from "../config/firebase.js";
import User from "../model/user.model.js";
import redis from "../../../shared/redis/redis.js";

const COOKIE_NAME = "session";
const SESSION_EXPIRY = 7 * 24 * 60 * 60;

// ================= LOGIN =================

export const login = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Firebase token is required",
      });
    }

    // Verify Firebase token
    const decoded = await getAuth(app).verifyIdToken(token);

    // Find existing user
    let user = await User.findOne({
      firebaseUid: decoded.uid,
    });

    // Create user if not exists
    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        avatar: decoded.picture,
      });
    } else {
      // Keep profile information updated
      user.name = decoded.name || user.name;
      user.email = decoded.email || user.email;
      user.avatar = decoded.picture || user.avatar;

      await user.save();
    }

    // Generate session
    const sessionId = randomUUID();

    // Save session in Redis
    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      }),
      "EX",
      SESSION_EXPIRY
    );

    // Set HTTP-only cookie
    res.cookie(COOKIE_NAME, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_EXPIRY * 1000,
      path: "/",
    });

    // Return user information
    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};


// ================= LOGOUT =================

export const logOut = async (req, res) => {
  try {
    const sessionId = req.cookies?.[COOKIE_NAME];

    if (sessionId) {
      await redis.del(`session:${sessionId}`);
    }

    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};
