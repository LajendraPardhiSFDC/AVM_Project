const Sequelize = require("sequelize");
const sequelize = require("../util/database");


const Work = sequelize.define(
    "Work", 
    {
    title: {
        type: Sequelize.STRING,
        allowNull: false
    },
    description: {type: Sequelize.TEXT,allowNull: true,},

    work_date: {
      type: Sequelize.DATEONLY,
      defaultValue: Sequelize.NOW
    },

    status: {
      type: Sequelize.ENUM("PENDING", "IN_PROGRESS", "COMPLETED"),
      defaultValue: "PENDING"
    },

    branchId: {
      type: Sequelize.INTEGER,
      allowNull: true
    }
  },
  {
    tableName: 'Works',
    timestamps: true
  }
);

    module.exports = Work;
