const express = require("express");
const { KPI, KPIAssignment, KPIEvaluation, User } = require("../models");
const {
  authenticateToken,
  requireRole,
  canManageKPI,
} = require("../middleware/auth");
const {
  validateKPICreation,
  validateKPIAssignment,
  validateKPIEvaluation,
  validatePagination,
  validateId,
} = require("../middleware/validation");

const router = express.Router();

// ==================== KPI Management ====================

// Create new KPI (admin/manager only)
router.post(
  "/",
  authenticateToken,
  canManageKPI,
  validateKPICreation,
  async (req, res) => {
    try {
      const kpiData = {
        ...req.body,
        createdBy: req.user.id,
      };

      const kpi = await KPI.create(kpiData);

      res.status(201).json({
        message: "KPI created successfully",
        kpi,
      });
    } catch (error) {
      console.error("KPI creation error:", error);
      res.status(500).json({ error: "Failed to create KPI" });
    }
  }
);

// Get all KPIs
router.get("/", authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { category, frequency, isActive } = req.query;

    const whereClause = {};
    if (category) whereClause.category = category;
    if (frequency) whereClause.frequency = frequency;
    if (isActive !== undefined) whereClause.isActive = isActive === "true";

    const { count, rows: kpis } = await KPI.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "firstName", "lastName"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      kpis,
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
    console.error("KPIs fetch error:", error);
    res.status(500).json({ error: "Failed to fetch KPIs" });
  }
});

// Get KPI by ID
router.get("/:id", authenticateToken, validateId, async (req, res) => {
  try {
    const kpi = await KPI.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["id", "username", "firstName", "lastName"],
        },
        {
          model: KPIAssignment,
          as: "assignments",
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "username", "firstName", "lastName"],
            },
          ],
        },
      ],
    });

    if (!kpi) {
      return res.status(404).json({ error: "KPI not found" });
    }

    res.json({ kpi });
  } catch (error) {
    console.error("KPI fetch error:", error);
    res.status(500).json({ error: "Failed to fetch KPI" });
  }
});

// Update KPI (admin/manager only)
router.put(
  "/:id",
  authenticateToken,
  canManageKPI,
  validateId,
  async (req, res) => {
    try {
      const kpi = await KPI.findByPk(req.params.id);
      if (!kpi) {
        return res.status(404).json({ error: "KPI not found" });
      }

      await kpi.update(req.body);

      res.json({
        message: "KPI updated successfully",
        kpi,
      });
    } catch (error) {
      console.error("KPI update error:", error);
      res.status(500).json({ error: "Failed to update KPI" });
    }
  }
);

// Delete KPI (admin only)
router.delete(
  "/:id",
  authenticateToken,
  requireRole("admin"),
  validateId,
  async (req, res) => {
    try {
      const kpi = await KPI.findByPk(req.params.id);
      if (!kpi) {
        return res.status(404).json({ error: "KPI not found" });
      }

      // Check if KPI has active assignments
      const activeAssignments = await KPIAssignment.count({
        where: { kpiId: req.params.id, status: "active" },
      });

      if (activeAssignments > 0) {
        return res.status(400).json({
          error: "Cannot delete KPI with active assignments",
          activeAssignments,
        });
      }

      await kpi.destroy();

      res.json({ message: "KPI deleted successfully" });
    } catch (error) {
      console.error("KPI deletion error:", error);
      res.status(500).json({ error: "Failed to delete KPI" });
    }
  }
);

// ==================== KPI Assignment Management ====================

// Assign KPI to user (admin/manager only)
router.post(
  "/assign",
  authenticateToken,
  canManageKPI,
  validateKPIAssignment,
  async (req, res) => {
    try {
      const {
        userId,
        kpiId,
        startDate,
        endDate,
        targetValue,
        priority,
        notes,
      } = req.body;

      // Check if user exists and is active
      const user = await User.findByPk(userId);
      if (!user || !user.isActive) {
        return res.status(400).json({ error: "User not found or inactive" });
      }

      // Check if KPI exists and is active
      const kpi = await KPI.findByPk(kpiId);
      if (!kpi || !kpi.isActive) {
        return res.status(400).json({ error: "KPI not found or inactive" });
      }

      // Check for existing active assignment
      const existingAssignment = await KPIAssignment.findOne({
        where: {
          userId,
          kpiId,
          status: "active",
        },
      });

      if (existingAssignment) {
        return res
          .status(400)
          .json({
            error: "User already has an active assignment for this KPI",
          });
      }

      const assignment = await KPIAssignment.create({
        userId,
        kpiId,
        assignedBy: req.user.id,
        startDate,
        endDate,
        targetValue,
        priority: priority || "medium",
        notes,
      });

      res.status(201).json({
        message: "KPI assigned successfully",
        assignment,
      });
    } catch (error) {
      console.error("KPI assignment error:", error);
      res.status(500).json({ error: "Failed to assign KPI" });
    }
  }
);

// Get KPI assignments
router.get(
  "/assignments",
  authenticateToken,
  validatePagination,
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;
      const { userId, kpiId, status, priority } = req.query;

      const whereClause = {};
      if (userId) whereClause.userId = userId;
      if (kpiId) whereClause.kpiId = kpiId;
      if (status) whereClause.status = status;
      if (priority) whereClause.priority = priority;

      // Users can only see their own assignments unless they're managers/admins
      if (!req.user.hasPermission("manager")) {
        whereClause.userId = req.user.id;
      }

      const { count, rows: assignments } = await KPIAssignment.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "username", "firstName", "lastName"],
          },
          {
            model: KPI,
            as: "kpi",
            attributes: ["id", "name", "category", "metric"],
          },
          {
            model: User,
            as: "assignedBy",
            attributes: ["id", "username", "firstName", "lastName"],
          },
        ],
        order: [["createdAt", "DESC"]],
        limit,
        offset,
      });

      const totalPages = Math.ceil(count / limit);

      res.json({
        assignments,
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
      console.error("Assignments fetch error:", error);
      res.status(500).json({ error: "Failed to fetch assignments" });
    }
  }
);

// Update KPI assignment
router.put(
  "/assignments/:id",
  authenticateToken,
  validateId,
  async (req, res) => {
    try {
      const assignment = await KPIAssignment.findByPk(req.params.id);
      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      // Check permissions
      if (
        !req.user.hasPermission("manager") &&
        assignment.userId !== req.user.id
      ) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Update assignment
      await assignment.update(req.body);

      // Update status based on new data
      assignment.updateStatus();

      res.json({
        message: "Assignment updated successfully",
        assignment,
      });
    } catch (error) {
      console.error("Assignment update error:", error);
      res.status(500).json({ error: "Failed to update assignment" });
    }
  }
);

// ==================== KPI Evaluation Management ====================

// Create KPI evaluation
router.post(
  "/evaluations",
  authenticateToken,
  validateKPIEvaluation,
  async (req, res) => {
    try {
      const { assignmentId, period, actualValue, comments, recommendations } =
        req.body;

      // Check if assignment exists and user has access
      const assignment = await KPIAssignment.findByPk(assignmentId, {
        include: [{ model: User, as: "user" }],
      });

      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      // Check permissions
      if (
        !req.user.hasPermission("manager") &&
        assignment.userId !== req.user.id
      ) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Check if evaluation already exists for this period
      const existingEvaluation = await KPIEvaluation.findOne({
        where: { assignmentId, period },
      });

      if (existingEvaluation) {
        return res
          .status(400)
          .json({ error: "Evaluation already exists for this period" });
      }

      const evaluation = await KPIEvaluation.create({
        assignmentId,
        evaluatorId: req.user.id,
        period,
        actualValue,
        comments,
        recommendations,
      });

      // Calculate score and status
      await evaluation.calculateScore();

      res.status(201).json({
        message: "Evaluation created successfully",
        evaluation,
      });
    } catch (error) {
      console.error("Evaluation creation error:", error);
      res.status(500).json({ error: "Failed to create evaluation" });
    }
  }
);

// Get KPI evaluations
router.get(
  "/evaluations",
  authenticateToken,
  validatePagination,
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;
      const { assignmentId, period, evaluatorId } = req.query;

      const whereClause = {};
      if (assignmentId) whereClause.assignmentId = assignmentId;
      if (period) whereClause.period = period;
      if (evaluatorId) whereClause.evaluatorId = evaluatorId;

      // Users can only see evaluations for their assignments unless they're managers/admins
      if (!req.user.hasPermission("manager")) {
        const userAssignments = await KPIAssignment.findAll({
          where: { userId: req.user.id },
          attributes: ["id"],
        });
        whereClause.assignmentId = userAssignments.map((a) => a.id);
      }

      const { count, rows: evaluations } = await KPIEvaluation.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: KPIAssignment,
            as: "assignment",
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id", "username", "firstName", "lastName"],
              },
              {
                model: KPI,
                as: "kpi",
                attributes: ["id", "name", "category", "metric"],
              },
            ],
          },
          {
            model: User,
            as: "evaluator",
            attributes: ["id", "username", "firstName", "lastName"],
          },
        ],
        order: [["evaluationDate", "DESC"]],
        limit,
        offset,
      });

      const totalPages = Math.ceil(count / limit);

      res.json({
        evaluations,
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
      console.error("Evaluations fetch error:", error);
      res.status(500).json({ error: "Failed to fetch evaluations" });
    }
  }
);

// ==================== KPI Reporting ====================

// Get KPI dashboard data
router.get("/dashboard/overview", authenticateToken, async (req, res) => {
  try {
    const { period = "current" } = req.query;
    let dateFilter = {};

    // Set date range based on period
    const now = new Date();
    if (period === "current") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      dateFilter = {
        [require("sequelize").Op.gte]: startOfMonth,
        [require("sequelize").Op.lte]: now,
      };
    }

    // Get KPI statistics
    const totalKPIs = await KPI.count({ where: { isActive: true } });
    const totalAssignments = await KPIAssignment.count();
    const activeAssignments = await KPIAssignment.count({
      where: { status: "active" },
    });
    const completedAssignments = await KPIAssignment.count({
      where: { status: "completed" },
    });
    const overdueAssignments = await KPIAssignment.count({
      where: { status: "overdue" },
    });

    // Get category distribution
    const categoryStats = await KPI.findAll({
      attributes: [
        "category",
        [
          require("sequelize").fn("COUNT", require("sequelize").col("id")),
          "count",
        ],
      ],
      where: { isActive: true },
      group: ["category"],
    });

    // Get performance trends
    const performanceStats = await KPIEvaluation.findAll({
      attributes: [
        "status",
        [
          require("sequelize").fn("COUNT", require("sequelize").col("id")),
          "count",
        ],
      ],
      where: dateFilter,
      group: ["status"],
    });

    res.json({
      overview: {
        totalKPIs,
        totalAssignments,
        activeAssignments,
        completedAssignments,
        overdueAssignments,
      },
      categoryDistribution: categoryStats.reduce((acc, stat) => {
        acc[stat.category] = parseInt(stat.dataValues.count);
        return acc;
      }, {}),
      performanceDistribution: performanceStats.reduce((acc, stat) => {
        acc[stat.status] = parseInt(stat.dataValues.count);
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

// Get KPI performance report
router.get(
  "/reports/performance",
  authenticateToken,
  requireRole("manager"),
  async (req, res) => {
    try {
      const { startDate, endDate, category, department } = req.query;

      const whereClause = {};
      if (startDate && endDate) {
        whereClause.evaluationDate = {
          [require("sequelize").Op.between]: [startDate, endDate],
        };
      }

      const evaluations = await KPIEvaluation.findAll({
        where: whereClause,
        include: [
          {
            model: KPIAssignment,
            as: "assignment",
            include: [
              {
                model: User,
                as: "user",
                attributes: [
                  "id",
                  "username",
                  "firstName",
                  "lastName",
                  "department",
                ],
              },
              {
                model: KPI,
                as: "kpi",
                attributes: ["id", "name", "category", "metric"],
              },
            ],
          },
        ],
        order: [["evaluationDate", "DESC"]],
      });

      // Filter by category and department if specified
      let filteredEvaluations = evaluations;
      if (category) {
        filteredEvaluations = filteredEvaluations.filter(
          (e) => e.assignment.kpi.category === category
        );
      }
      if (department) {
        filteredEvaluations = filteredEvaluations.filter(
          (e) => e.assignment.user.department === department
        );
      }

      // Calculate performance metrics
      const totalEvaluations = filteredEvaluations.length;
      const averageScore =
        totalEvaluations > 0
          ? filteredEvaluations.reduce((sum, e) => sum + (e.score || 0), 0) /
            totalEvaluations
          : 0;

      const scoreDistribution = filteredEvaluations.reduce(
        (acc, e) => {
          const score = e.score || 0;
          if (score >= 90) acc.excellent++;
          else if (score >= 80) acc.good++;
          else if (score >= 70) acc.satisfactory++;
          else if (score >= 60) acc.needsImprovement++;
          else acc.poor++;
          return acc;
        },
        { excellent: 0, good: 0, satisfactory: 0, needsImprovement: 0, poor: 0 }
      );

      res.json({
        period: { startDate, endDate },
        filters: { category, department },
        metrics: {
          totalEvaluations,
          averageScore: Math.round(averageScore * 100) / 100,
          scoreDistribution,
        },
        evaluations: filteredEvaluations,
      });
    } catch (error) {
      console.error("Performance report error:", error);
      res.status(500).json({ error: "Failed to generate performance report" });
    }
  }
);

module.exports = router;
