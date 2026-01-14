const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Users = sequelize.define(
  "users",
  {
    userId: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    userName: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    userAddress: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    stateName: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    userCity: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    userState: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    userUserpassword: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    userUsername: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    },
    user_jwt: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    userMobile: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    userEmail: {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    employeeId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "Employee",
        key: "employeeId",
      },
    },
    fcm_token: {
      type: Sequelize.STRING,
      allowNull: true,
    },
  },
  {
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ["userUsername"],
      },
      {
        fields: ["employeeId"],
      },
    ],
  }
);

module.exports = Users;
