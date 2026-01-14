const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Branch = sequelize.define(
  "Branch",
  {
    branchId: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    BraName: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    BraAddress: {
      type: Sequelize.STRING,
      allowNull: true,
    },
  },
  {
    paranoid: true,
  }
);

module.exports = Branch;
