const { body, param, query, validationResult } = require("express-validator");

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  next();
};

// User registration validation
const validateUserRegistration = [
  body("username")
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be between 3 and 50 characters")
    .isAlphanumeric()
    .withMessage("Username must contain only letters and numbers"),
  body("email")
    .isEmail()
    .withMessage("Must be a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  body("firstName")
    .isLength({ min: 1, max: 50 })
    .withMessage("First name must be between 1 and 50 characters")
    .trim(),
  body("lastName")
    .isLength({ min: 1, max: 50 })
    .withMessage("Last name must be between 1 and 50 characters")
    .trim(),
  body("role")
    .optional()
    .isIn(["admin", "manager", "employee"])
    .withMessage("Role must be admin, manager, or employee"),
  body("department")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Department must be less than 100 characters"),
  body("position")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Position must be less than 100 characters"),
  handleValidationErrors,
];

// User login validation
const validateUserLogin = [
  body("username").notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidationErrors,
];

// User update validation
const validateUserUpdate = [
  body("firstName")
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage("First name must be between 1 and 50 characters")
    .trim(),
  body("lastName")
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage("Last name must be between 1 and 50 characters")
    .trim(),
  body("email")
    .optional()
    .isEmail()
    .withMessage("Must be a valid email address")
    .normalizeEmail(),
  body("department")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Department must be less than 100 characters"),
  body("position")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Position must be less than 100 characters"),
  body("role")
    .optional()
    .isIn(["admin", "manager", "employee"])
    .withMessage("Role must be admin, manager, or employee"),
  handleValidationErrors,
];

// KPI creation validation
const validateKPICreation = [
  body("name")
    .isLength({ min: 3, max: 200 })
    .withMessage("KPI name must be between 3 and 200 characters"),
  body("description")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Description must be less than 1000 characters"),
  body("category")
    .isIn(["financial", "operational", "customer", "learning", "other"])
    .withMessage(
      "Category must be financial, operational, customer, learning, or other"
    ),
  body("metric")
    .isLength({ min: 1, max: 100 })
    .withMessage("Metric must be between 1 and 100 characters"),
  body("target")
    .isFloat({ min: 0 })
    .withMessage("Target must be a positive number"),
  body("minValue")
    .optional()
    .isFloat()
    .withMessage("Min value must be a number"),
  body("maxValue")
    .optional()
    .isFloat()
    .withMessage("Max value must be a number"),
  body("frequency")
    .isIn(["daily", "weekly", "monthly", "quarterly", "yearly"])
    .withMessage(
      "Frequency must be daily, weekly, monthly, quarterly, or yearly"
    ),
  body("weight")
    .optional()
    .isFloat({ min: 0.01, max: 10.0 })
    .withMessage("Weight must be between 0.01 and 10.00"),
  handleValidationErrors,
];

// KPI assignment validation
const validateKPIAssignment = [
  body("userId")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
  body("kpiId")
    .isInt({ min: 1 })
    .withMessage("KPI ID must be a positive integer"),
  body("startDate").isISO8601().withMessage("Start date must be a valid date"),
  body("endDate")
    .isISO8601()
    .withMessage("End date must be a valid date")
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),
  body("targetValue")
    .isFloat({ min: 0 })
    .withMessage("Target value must be a positive number"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Priority must be low, medium, high, or critical"),
  handleValidationErrors,
];

// KPI evaluation validation
const validateKPIEvaluation = [
  body("assignmentId")
    .isInt({ min: 1 })
    .withMessage("Assignment ID must be a positive integer"),
  body("period")
    .isLength({ min: 1, max: 20 })
    .withMessage("Period must be between 1 and 20 characters"),
  body("actualValue").isFloat().withMessage("Actual value must be a number"),
  body("comments")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Comments must be less than 1000 characters"),
  body("recommendations")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Recommendations must be less than 1000 characters"),
  handleValidationErrors,
];

// Query parameter validation for pagination
const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  query("sortBy").optional().isString().withMessage("Sort by must be a string"),
  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be asc or desc"),
  handleValidationErrors,
];

// ID parameter validation
const validateId = [
  param("id").isInt({ min: 1 }).withMessage("ID must be a positive integer"),
  handleValidationErrors,
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
  validateKPICreation,
  validateKPIAssignment,
  validateKPIEvaluation,
  validatePagination,
  validateId,
  handleValidationErrors,
};
