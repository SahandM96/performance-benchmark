const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const KPI = sequelize.define(
    "KPI",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
          len: [3, 200],
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      category: {
        type: DataTypes.ENUM(
          "financial",
          "operational",
          "customer",
          "learning",
          "other"
        ),
        allowNull: false,
        defaultValue: "other",
      },
      metric: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: "The unit of measurement (e.g., percentage, count, currency)",
      },
      target: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment: "Target value for the KPI",
      },
      minValue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: "Minimum acceptable value",
      },
      maxValue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: "Maximum acceptable value",
      },
      frequency: {
        type: DataTypes.ENUM(
          "daily",
          "weekly",
          "monthly",
          "quarterly",
          "yearly"
        ),
        allowNull: false,
        defaultValue: "monthly",
      },
      formula: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Calculation formula or logic",
      },
      weight: {
        type: DataTypes.DECIMAL(3, 2),
        allowNull: false,
        defaultValue: 1.0,
        validate: {
          min: 0.01,
          max: 10.0,
        },
        comment: "Weight factor for KPI importance (1.00 = standard)",
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
    },
    {
      tableName: "kpis",
      timestamps: true,
      indexes: [
        {
          fields: ["category"],
        },
        {
          fields: ["frequency"],
        },
        {
          fields: ["isActive"],
        },
      ],
    }
  );

  // Instance method to calculate score
  KPI.prototype.calculateScore = function (actualValue) {
    if (actualValue === null || actualValue === undefined) {
      return null;
    }

    let score = 0;

    if (this.minValue !== null && this.maxValue !== null) {
      // Range-based scoring
      if (actualValue >= this.minValue && actualValue <= this.maxValue) {
        score = 100;
      } else if (actualValue < this.minValue) {
        score = Math.max(0, (actualValue / this.minValue) * 100);
      } else {
        score = Math.max(
          0,
          100 - ((actualValue - this.maxValue) / this.maxValue) * 100
        );
      }
    } else {
      // Target-based scoring
      if (actualValue >= this.target) {
        score = 100;
      } else {
        score = Math.max(0, (actualValue / this.target) * 100);
      }
    }

    return Math.round(score * 100) / 100; // Round to 2 decimal places
  };

  // Instance method to get status
  KPI.prototype.getStatus = function (actualValue) {
    const score = this.calculateScore(actualValue);

    if (score === null) return "not_measured";
    if (score >= 90) return "excellent";
    if (score >= 80) return "good";
    if (score >= 70) return "satisfactory";
    if (score >= 60) return "needs_improvement";
    return "poor";
  };

  return KPI;
};
