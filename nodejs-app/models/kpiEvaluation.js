const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const KPIEvaluation = sequelize.define(
    "KPIEvaluation",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      assignmentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "kpi_assignments",
          key: "id",
        },
      },
      evaluatorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      evaluationDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      period: {
        type: DataTypes.STRING(20),
        allowNull: false,
        comment: "Evaluation period (e.g., Q1 2024, January 2024)",
      },
      actualValue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment: "Actual achieved value for this period",
      },
      score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        validate: {
          min: 0,
          max: 100,
        },
        comment: "Calculated score (0-100)",
      },
      status: {
        type: DataTypes.ENUM(
          "excellent",
          "good",
          "satisfactory",
          "needs_improvement",
          "poor"
        ),
        allowNull: true,
      },
      comments: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Evaluator comments and feedback",
      },
      recommendations: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Suggestions for improvement",
      },
      isFinal: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: "Whether this is the final evaluation for the period",
      },
      approvedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        comment: "Manager who approved the evaluation",
      },
      approvalDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "kpi_evaluations",
      timestamps: true,
      indexes: [
        {
          fields: ["assignmentId"],
        },
        {
          fields: ["evaluatorId"],
        },
        {
          fields: ["evaluationDate"],
        },
        {
          fields: ["period"],
        },
        {
          fields: ["isFinal"],
        },
      ],
    }
  );

  // Instance method to calculate score based on KPI assignment
  KPIEvaluation.prototype.calculateScore = async function () {
    try {
      const assignment = await this.getAssignment({
        include: [{ model: require("./kpi")(sequelize), as: "kpi" }],
      });

      if (assignment && assignment.kpi) {
        this.score = assignment.kpi.calculateScore(this.actualValue);
        this.status = assignment.kpi.getStatus(this.actualValue);
        return this.score;
      }
      return null;
    } catch (error) {
      console.error("Error calculating score:", error);
      return null;
    }
  };

  // Instance method to get performance trend
  KPIEvaluation.prototype.getPerformanceTrend = function () {
    if (this.score === null) return "unknown";

    if (this.score >= 90) return "excellent";
    if (this.score >= 80) return "good";
    if (this.score >= 70) return "satisfactory";
    if (this.score >= 60) return "needs_improvement";
    return "poor";
  };

  // Instance method to check if evaluation is overdue
  KPIEvaluation.prototype.isOverdue = function () {
    const today = new Date();
    const evalDate = new Date(this.evaluationDate);
    const daysDiff = Math.ceil((today - evalDate) / (1000 * 60 * 60 * 24));

    // Consider overdue if more than 7 days past evaluation date
    return daysDiff > 7;
  };

  return KPIEvaluation;
};
