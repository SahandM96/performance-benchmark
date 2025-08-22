const { Sequelize } = require("sequelize");

// Database configuration
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
  logging: false, // Set to console.log for debugging
});

// Import models
const User = require("./user");
const KPI = require("./kpi");
const KPIAssignment = require("./kpiAssignment");
const KPIEvaluation = require("./kpiEvaluation");

// Define associations
User.hasMany(KPIAssignment, { foreignKey: "userId", as: "assignments" });
KPIAssignment.belongsTo(User, { foreignKey: "userId", as: "user" });

KPI.hasMany(KPIAssignment, { foreignKey: "kpiId", as: "assignments" });
KPIAssignment.belongsTo(KPI, { foreignKey: "kpiId", as: "kpi" });

KPIAssignment.hasMany(KPIEvaluation, {
  foreignKey: "assignmentId",
  as: "evaluations",
});
KPIEvaluation.belongsTo(KPIAssignment, {
  foreignKey: "assignmentId",
  as: "assignment",
});

User.hasMany(KPIEvaluation, { foreignKey: "evaluatorId", as: "evaluations" });
KPIEvaluation.belongsTo(User, { foreignKey: "evaluatorId", as: "evaluator" });

module.exports = {
  sequelize,
  User,
  KPI,
  KPIAssignment,
  KPIEvaluation,
};
