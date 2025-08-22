const express = require("express");
const { User, KPIAssignment, KPI } = require("../models");
const {
  authenticateToken,
  requireRole,
  canAccessUser,
} = require("../middleware/auth");
const {
  validateUserUpdate,
  validatePagination,
  validateId,
} = require("../middleware/validation");

const router = express.Router();

// Get all users (admin/manager only)
router.get(
  "/",
  authenticateToken,
  requireRole("manager"),
  validatePagination,
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;
      const sortBy = req.query.sortBy || "createdAt";
      const sortOrder = req.query.sortOrder || "desc";

      // Build where clause based on user role
      let whereClause = {};
      if (req.user.role === "manager" && req.user.role !== "admin") {
        // Managers can only see employees and other managers
        whereClause.role = ["employee", "manager"];
      }

      const { count, rows: users } = await User.findAndCountAll({
        where: whereClause,
        attributes: { exclude: ["password"] },
        order: [[sortBy, sortOrder.toUpperCase()]],
        limit,
        offset,
      });

      const totalPages = Math.ceil(count / limit);

      res.json({
        users,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        },
      });
    } catch (error) {
      console.error("Users fetch error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  }
);

// Get user by ID
router.get(
  "/:id",
  authenticateToken,
  canAccessUser,
  validateId,
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id, {
        attributes: { exclude: ["password"] },
        include: [
          {
            model: KPIAssignment,
            as: "assignments",
            include: [
              {
                model: KPI,
                as: "kpi",
                attributes: ["id", "name", "category", "metric"],
              },
            ],
          },
        ],
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ user });
    } catch (error) {
      console.error("User fetch error:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  }
);

// Update user profile
router.put(
  "/:id",
  authenticateToken,
  canAccessUser,
  validateUserUpdate,
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Only admins can change roles
      if (req.body.role && req.user.role !== "admin") {
        return res
          .status(403)
          .json({ error: "Only admins can change user roles" });
      }

      // Update user
      await user.update(req.body);

      const { password: _, ...userData } = user.toJSON();
      res.json({
        message: "User updated successfully",
        user: userData,
      });
    } catch (error) {
      console.error("User update error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  }
);

// Deactivate user (admin/manager only)
router.patch(
  "/:id/deactivate",
  authenticateToken,
  requireRole("manager"),
  validateId,
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Prevent deactivating own account
      if (user.id === req.user.id) {
        return res
          .status(400)
          .json({ error: "Cannot deactivate your own account" });
      }

      // Prevent deactivating admin accounts (unless current user is admin)
      if (user.role === "admin" && req.user.role !== "admin") {
        return res
          .status(403)
          .json({ error: "Cannot deactivate admin accounts" });
      }

      await user.update({ isActive: false });

      res.json({
        message: "User deactivated successfully",
        user: { id: user.id, username: user.username, isActive: false },
      });
    } catch (error) {
      console.error("User deactivation error:", error);
      res.status(500).json({ error: "Failed to deactivate user" });
    }
  }
);

// Reactivate user (admin/manager only)
router.patch(
  "/:id/reactivate",
  authenticateToken,
  requireRole("manager"),
  validateId,
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      await user.update({ isActive: true });

      res.json({
        message: "User reactivated successfully",
        user: { id: user.id, username: user.username, isActive: true },
      });
    } catch (error) {
      console.error("User reactivation error:", error);
      res.status(500).json({ error: "Failed to reactivate user" });
    }
  }
);

// Search users
router.get(
  "/search",
  authenticateToken,
  requireRole("manager"),
  async (req, res) => {
    try {
      const { q, role, department, isActive } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      // Build where clause
      const whereClause = {};
      const { Op } = require("sequelize");

      if (q) {
        whereClause[Op.or] = [
          { username: { [Op.like]: `%${q}%` } },
          { firstName: { [Op.like]: `%${q}%` } },
          { lastName: { [Op.like]: `%${q}%` } },
          { email: { [Op.like]: `%${q}%` } },
        ];
      }

      if (role) {
        whereClause.role = role;
      }

      if (department) {
        whereClause.department = { [Op.like]: `%${department}%` };
      }

      if (isActive !== undefined) {
        whereClause.isActive = isActive === "true";
      }

      // Managers can only see employees and other managers
      if (req.user.role === "manager" && req.user.role !== "admin") {
        whereClause.role = { [Op.in]: ["employee", "manager"] };
      }

      const { count, rows: users } = await User.findAndCountAll({
        where: whereClause,
        attributes: { exclude: ["password"] },
        order: [["createdAt", "DESC"]],
        limit,
        offset,
      });

      const totalPages = Math.ceil(count / limit);

      res.json({
        users,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        },
      });
    } catch (error) {
      console.error("User search error:", error);
      res.status(500).json({ error: "Failed to search users" });
    }
  }
);

// Get user statistics (admin/manager only)
router.get(
  "/stats/overview",
  authenticateToken,
  requireRole("manager"),
  async (req, res) => {
    try {
      const totalUsers = await User.count();
      const activeUsers = await User.count({ where: { isActive: true } });
      const inactiveUsers = totalUsers - activeUsers;

      const roleStats = await User.findAll({
        attributes: [
          "role",
          [
            require("sequelize").fn("COUNT", require("sequelize").col("id")),
            "count",
          ],
        ],
        group: ["role"],
      });

      const departmentStats = await User.findAll({
        attributes: [
          "department",
          [
            require("sequelize").fn("COUNT", require("sequelize").col("id")),
            "count",
          ],
        ],
        where: { department: { [require("sequelize").Op.ne]: null } },
        group: ["department"],
      });

      res.json({
        totalUsers,
        activeUsers,
        inactiveUsers,
        roleDistribution: roleStats.reduce((acc, stat) => {
          acc[stat.role] = parseInt(stat.dataValues.count);
          return acc;
        }, {}),
        departmentDistribution: departmentStats.reduce((acc, stat) => {
          acc[stat.department] = parseInt(stat.dataValues.count);
          return acc;
        }, {}),
      });
    } catch (error) {
      console.error("User stats error:", error);
      res.status(500).json({ error: "Failed to fetch user statistics" });
    }
  }
);

module.exports = router;
