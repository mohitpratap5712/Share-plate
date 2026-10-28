import jwt from "jsonwebtoken";
import userModel from "../Models/userModel.js";

export async function authenticate(req, res, next) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "Please log in to continue." });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "Authentication is not configured on the server." });
    }

    const payload = jwt.verify(token, secret);
    const user = await userModel.findById(payload.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Your account could not be found. Please log in again." });
    }
    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: "Your account has been blocked. Contact Shareplate support for help." });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Your session has expired. Please log in again." });
    }
    return res.status(500).json({ success: false, message: "Could not verify your account." });
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "You do not have permission to perform this action." });
    }
    return next();
  };
}
