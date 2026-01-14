const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Employees = sequelize.define(
  "Employee",
  {
    employeeId: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    branchId: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "Branch",
        key: "branchId",
      },
    },
    employeeTypeId: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "employeeType",
        key: "employeeTypeId",
      },
    },
    EmpName: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    EmpDoJ: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    EmpAddress: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    EmpPhone: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    EmpDob: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    Employee_Dob: {
      type: Sequelize.VIRTUAL,
      get() {
        if (this.EmpDob != null) {
          const d = new Date(this.EmpDob);
          return (
            [d.getDate(), d.getMonth() + 1, d.getFullYear()].join("/") +
            " " +
            [
              d.getHours() < 10 ? "0" + d.getHours() : d.getHours(),
              d.getMinutes() < 10 ? "0" + d.getMinutes() : d.getMinutes(),
            ].join(":")
          );
        } else return null;
      },
    },
  },
  {
    paranoid: true,
    indexes: [
      {
        fields: ["branchId"],
      },
      {
        fields: ["employeeTypeId"],
      },
    ],
  }
);

module.exports = Employees;
