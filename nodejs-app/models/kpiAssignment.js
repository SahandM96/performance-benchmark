const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const KPIAssignment = sequelize.define(
    "KPIAssignment",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      kpiId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "kpis",
          key: "id",
        },
      },
      assignedBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      endDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      targetValue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment: "Target value for this specific assignment",
      },
      currentValue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: "Current achieved value",
      },
      lastUpdated: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("active", "completed", "overdue", "cancelled"),
        defaultValue: "active",
        allowNull: false,
      },
      priority: {
        type: DataTypes.ENUM("low", "medium", "high", "critical"),
        defaultValue: "medium",
        allowNull: false,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      progress: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        validate: {
          min: 0,
          max: 100,
        },
        comment: "Progress percentage (0-100)",
      },
    },
    {
      tableName: "kpi_assignments",
      timestamps: true,
      indexes: [
        {
          fields: ["userId"],
        },
        {
          fields: ["kpiId"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["startDate", "endDate"],
        },
      ],
    }
  );

  // Instance method to calculate progress
  KPIAssignment.prototype.calculateProgress = function () {
    if (this.currentValue === null || this.targetValue === null) {
      return 0;
    }

    const progress = (this.currentValue / this.targetValue) * 100;
    return Math.min(100, Math.max(0, Math.round(progress * 100) / 100));
  };

  // Instance method to check if overdue
  KPIAssignment.prototype.isOverdue = function () {
    if (this.status === "completed" || this.status === "cancelled") {
      return false;
    }

    const today = new Date();
    const endDate = new Date(this.endDate);
    return today > endDate;
  };

  // Instance method to get days remaining
  KPIAssignment.prototype.getDaysRemaining = function () {
    if (this.status === "completed" || this.status === "cancelled") {
      return 0;
    }

    const today = new Date();
    const endDate = new Date(this.endDate);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return Math.max(0, diffDays);
  };

  // Instance method to update status based on current state
  KPIAssignment.prototype.updateStatus = function () {
    if (this.status === "completed" || this.status === "cancelled") {
      return;
    }

    if (this.progress >= 100) {
      this.status = "completed";
    } else if (this.isOverdue()) {
      this.status = "overdue";
    } else {
      this.status = "active";
    }
  };

  return KPIAssignment;
};
