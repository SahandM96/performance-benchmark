const jwt = require("jsonwebtoken");
const { User } = require("../models");

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    );
    const user = await User.findByPk(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid or inactive user" });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }
    return res.status(500).json({ error: "Authentication error" });
  }
};

// Middleware to check if user has required role
const requireRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!req.user.hasPermission(requiredRole)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${requiredRole}`,
      });
    }

    next();
  };
};

// Middleware to check if user can access their own data or has admin privileges
const canAccessUser = (req, res, next) => {
  const targetUserId = parseInt(req.params.id || req.params.userId);

  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }

  // Users can access their own data, admins can access all data
  if (req.user.id === targetUserId || req.user.hasPermission("admin")) {
    return next();
  }

  // Managers can access their team members' data
  if (req.user.hasPermission("manager")) {
    // In a real application, you'd check if the target user is in the manager's team
    // For now, we'll allow managers to access any user data
    return next();
  }

  return res.status(403).json({ error: "Access denied" });
};

// Middleware to check if user can manage KPI assignments
const canManageKPI = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }

  // Admins and managers can manage KPIs
  if (req.user.hasPermission("manager")) {
    return next();
  }

  return res
    .status(403)
    .json({ error: "Access denied. Manager role required." });
};

module.exports = {
  authenticateToken,
  requireRole,
  canAccessUser,
  canManageKPI,
};
