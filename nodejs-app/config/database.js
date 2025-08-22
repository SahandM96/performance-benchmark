const { Sequelize } = require("sequelize");

const config = {
  development: {
    dialect: "sqlite",
    storage: "./database.sqlite",
    logging: console.log,
    define: {
      timestamps: true,
      underscored: true,
    },
  },
  test: {
    dialect: "sqlite",
    storage: ":memory:",
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  },
  production: {
    dialect: "postgres",
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
};

const env = process.env.NODE_ENV || "development";
const dbConfig = config[env];

module.exports = dbConfig;
