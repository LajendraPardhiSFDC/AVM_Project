const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const WorkAssignment = sequelize.define(
    "WorkAssignment", 
    {
        workId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'workId'
        },
        employeeId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'employeeId'
        },
        assignedDate: {
            type: Sequelize.DATEONLY,
            defaultValue: Sequelize.NOW,
            field: 'assignedDate'
        },
        status: {
            type: Sequelize.ENUM("ASSIGNED", "IN_PROGRESS", "COMPLETED"),
            defaultValue: "ASSIGNED",
            field: 'status'
        },
        notes: {
            type: Sequelize.TEXT,
            allowNull: true,
            field: 'notes'
        }
    },
    {
        tableName: 'WorkAssignments',
        timestamps: true
    }
);

module.exports = WorkAssignment;
