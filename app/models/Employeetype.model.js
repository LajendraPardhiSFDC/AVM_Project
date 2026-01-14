const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Employeetype = sequelize.define(
  "employeeType",
  {
    employeeTypeId: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    employeeTypeName: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ["employeeTypeName"],
      },
    ],
  }
);

module.exports = Employeetype;
