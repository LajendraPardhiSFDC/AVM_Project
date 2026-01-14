/**
 * Central place to define all model relationships.
 * All associations are registered here for consistency.
 * 
 * Relationship Summary:
 * 1. Employee ↔ User (1:1) - One Employee has one User account
 * 2. Branch ↔ Employee (1:M) - One Branch has many Employees
 * 3. EmployeeType ↔ Employee (1:M) - One EmployeeType has many Employees
 * 4. Employee ↔ InventoryAssignment (1:M) - One Employee has many Assignments
 * 5. TotalStock ↔ InventoryAssignment (1:M) - One Stock item has many Assignments
 */

const Users = require("./Users.model");
const EmployeeType = require("./Employeetype.model");
const Employee = require("./Employees.model");
const Branch = require("./Branch.model");
const TotalStock = require("./TotalStock.model");
const InventoryAssignment = require("./InventoriesAssignment.model");
const Work = require("./Work.model");
const WorkAssignment = require("./WorkAssignment.model");

/* =========================
   EMPLOYEE ↔ USER (1 : 1)
   ========================= */
// One Employee has one User account
Employee.hasOne(Users, {
  foreignKey: "employeeId",
  as: "User",
  onDelete: "CASCADE",
  onUpdate: "CASCADE"
});

// One User belongs to one Employee
Users.belongsTo(Employee, {
  foreignKey: "employeeId",
  as: "Employee"
});

/* =========================
   BRANCH ↔ EMPLOYEE (1 : M)
   ========================= */
// One Branch has many Employees
Branch.hasMany(Employee, {
  foreignKey: "branchId",
  as: "Employees",
  onDelete: "SET NULL",
  onUpdate: "CASCADE"
});

// Many Employees belong to one Branch
Employee.belongsTo(Branch, {
  foreignKey: "branchId",
  as: "Branch"
});

/* =========================
   EMPLOYEE TYPE ↔ EMPLOYEE (1 : M)
   ========================= */
// One EmployeeType has many Employees
EmployeeType.hasMany(Employee, {
  foreignKey: "employeeTypeId",
  as: "Employees",
  onDelete: "SET NULL",
  onUpdate: "CASCADE"
});

// Employee belongs to one EmployeeType
Employee.belongsTo(EmployeeType, {
  foreignKey: "employeeTypeId",
  as: "EmployeeType"
});

/* =========================
   EMPLOYEE ↔ INVENTORY ASSIGNMENT (1 : M)
   ========================= */
// One Employee has many Inventory Assignments
Employee.hasMany(InventoryAssignment, {
  foreignKey: "employeeId",
  as: "Assignments",
  onDelete: "RESTRICT", // Prevent deletion if employee has assignments
  onUpdate: "CASCADE"
});

// Inventory Assignment belongs to one Employee
InventoryAssignment.belongsTo(Employee, {
  foreignKey: "employeeId",
  as: "Employee"
});

/* =========================
   TOTAL STOCK ↔ INVENTORY ASSIGNMENT (1 : M)
   ========================= */
// One Stock item has many Assignments
TotalStock.hasMany(InventoryAssignment, {
  foreignKey: "stockId",
  as: "Assignments",
  onDelete: "RESTRICT", // Prevent deletion if stock has assignments
  onUpdate: "CASCADE"
});

// Inventory Assignment belongs to one Stock
InventoryAssignment.belongsTo(TotalStock, {
  foreignKey: "stockId",
  as: "TotalStock"
});


// Branch → Work
Branch.hasMany(Work, { foreignKey: "branchId" });
Work.belongsTo(Branch, { foreignKey: "branchId" });

// Work ↔ Employee (Many-to-Many) through WorkAssignment
Work.hasMany(WorkAssignment, { foreignKey: "workId", as: "WorkAssignments" });
WorkAssignment.belongsTo(Work, { foreignKey: "workId" });

Employee.hasMany(WorkAssignment, { foreignKey: "employeeId", as: "WorkAssignments" });
WorkAssignment.belongsTo(Employee, { foreignKey: "employeeId" });

module.exports = {
  Users,
  EmployeeType,
  Employee,
  Branch,
  TotalStock,
  InventoryAssignment,
  Work,
  WorkAssignment
};
