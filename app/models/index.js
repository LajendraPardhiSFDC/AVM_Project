const sequelize = require("../util/database");

const User = require("./Users.model");
const Branch = require("./Branch.model");
const Employee = require("./Employees.model");
const EmployeeType = require("./Employeetype.model");
const InventoryAssignment = require("./InventoriesAssignment.model");
const TotalStock = require("./TotalStock.model");
const Work = require("./Work.model");
const WorkAssignment = require("./WorkAssignment.model");

const db = {};

// Sequelize instance
db.sequelize = sequelize;

// Models
db.User = User;
db.Branch = Branch;
db.Employee = Employee;
db.EmployeeType = EmployeeType;
db.InventoryAssignment = InventoryAssignment;
db.TotalStock = TotalStock;
db.Work = Work;
db.WorkAssignment = WorkAssignment;

/* =========================
   EMPLOYEE ↔ USER (1 : 1)
   ========================= */

// One Employee → One User
Employee.hasOne(User, {
  foreignKey: {
    name: "employeeId",
    allowNull: false
  },
//   onDelete: "CASCADE",
//   onUpdate: "CASCADE"
});

// One User → One Employee
User.belongsTo(Employee, {
  foreignKey: "employeeId"
});

/* =========================
   BRANCH ↔ EMPLOYEE (1 : M)
   ========================= */

// One Branch → Many Employees
Branch.hasMany(Employee, {
  foreignKey: {
    name: "branchId",
    allowNull: false
  },
  onDelete: "RESTRICT"
});

// Many Employees → One Branch
Employee.belongsTo(Branch, {
  foreignKey: "branchId"
});

/* =========================
   EMPLOYEE ↔ INVENTORY ASSIGNMENT (1 : M)
   ========================= */

// One Employee → Many Inventory Assignments
Employee.hasMany(InventoryAssignment, {
  foreignKey: {
    name: "employeeId",
    allowNull: false
  },
  onDelete: "CASCADE"
});

// Inventory Assignment → One Employee
InventoryAssignment.belongsTo(Employee, {
  foreignKey: "employeeId"
});

/* =========================
   TOTAL STOCK ↔ INVENTORY ASSIGNMENT (1 : M)
   ========================= */

// One Stock → Many Assignments
TotalStock.hasMany(InventoryAssignment, {
  foreignKey: {
    name: "stockId",
    allowNull: false
  },
  onDelete: "CASCADE"
});

// Assignment → One Stock
InventoryAssignment.belongsTo(TotalStock, {
  foreignKey: "stockId"
});

/* =========================
   EMPLOYEE TYPE ↔ EMPLOYEE (1 : M)
   ========================= */

// One EmployeeType → Many Employees
EmployeeType.hasMany(Employee, {
  foreignKey: {
    name: "employeeTypeId",
    allowNull: false
  }
});

// Employee → One EmployeeType
Employee.belongsTo(EmployeeType, {
  foreignKey: "employeeTypeId"
});

/* =========================
   BRANCH ↔ WORK (1 : M)
   ========================= */

// One Branch → Many Works
Branch.hasMany(Work, {
  foreignKey: {
    name: "branchId",
    allowNull: true
  }
});

// Work → One Branch
Work.belongsTo(Branch, {
  foreignKey: "branchId"
});

/* =========================
   WORK ↔ WORKASSIGNMENT ↔ EMPLOYEE (M : M)
   ========================= */

// One Work → Many WorkAssignments
Work.hasMany(WorkAssignment, {
  foreignKey: {
    name: "workId",
    allowNull: false
  },
  onDelete: "CASCADE"
});

// WorkAssignment → One Work
WorkAssignment.belongsTo(Work, {
  foreignKey: "workId"
});

// One Employee → Many WorkAssignments
Employee.hasMany(WorkAssignment, {
  foreignKey: {
    name: "employeeId",
    allowNull: false
  },
  onDelete: "CASCADE"
});

// WorkAssignment → One Employee
WorkAssignment.belongsTo(Employee, {
  foreignKey: "employeeId"
});

module.exports = db;
