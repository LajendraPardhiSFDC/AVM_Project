const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const InventoriesAssignment = sequelize.define(
  "InventoriesAssignment",
  {
    assignmentId: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    assignmentDate: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW,
    },
    assignedQuantity: {
      type: Sequelize.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    returnDate: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    returnedQuantity: {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    status: {
      type: Sequelize.ENUM("assigned", "returned", "partially_returned"),
      allowNull: false,
      defaultValue: "assigned",
    },
    remarks: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    employeeId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "Employee",
        key: "employeeId",
      },
    },
    stockId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "TotalStock",
        key: "StockId",
      },
    },
  },
  {
    paranoid: true,
    tableName: "inventories_assignments",
    indexes: [
      {
        fields: ["employeeId"],
      },
      {
        fields: ["stockId"],
      },
      {
        fields: ["status"],
      },
    ],
  }
);

module.exports = InventoriesAssignment;
