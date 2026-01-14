const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const TotalStock = sequelize.define(
  "TotalStock",
  {
    StockId: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    StockName: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    TotalQty: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    BalanceQty: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    StockAddress: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    StockEntryDate: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW,
    },
  },
  {
    paranoid: true,
  }
);

module.exports = TotalStock;
