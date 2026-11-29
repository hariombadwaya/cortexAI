
import { getAuth } from "firebase-admin/auth";
import { randomUUID } from "node:crypto";

import { app } from "../config/firebase.js";
import User from "../model/user.model.js";
import redis from "../../../shared/redis/redis.js";

export const login = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Firebase token is required",
      });
    }

    // 1. Verify Firebase ID token
    const decoded = await getAuth(app).verifyIdToken(token);

    // 2. Find existing user
    let user = await User.findOne({
      firebaseUid: decoded.uid,
    });

    // 3. Create user if not exists
    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        avatar: decoded.picture,
      });
    }

    // 4. Generate session ID
    const sessionId = randomUUID();

   const expiresIn = 7 * 24 * 60 * 60;

await redis.set(
  `session:${sessionId}`,
  JSON.stringify({
    userId: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  }),
  "EX",
  expiresIn
);

    // 6. Set HTTP-only cookie
    res.cookie("session", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: expiresIn * 1000,
      path: "/",
    });

    // 7. Send response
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
    console.error("Google login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};



export const logOut = async (req, res) => {
  try {
    const sessionId = req.cookies?.session;

    if (sessionId) {
      await redis.del(`session:${sessionId}`);
    }

    res.clearCookie("session", {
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
