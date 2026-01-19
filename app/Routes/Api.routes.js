const Users = require("../controllers/Apis/users.controller.js");
const Employeetype = require("../controllers/Apis/employeeType.controller.js");
const Employee = require("../controllers/Apis/employee.controller.js");
const Branch = require("../controllers/Apis/branch.controller.js");
const TotalStock = require("../controllers/Apis/TotalStock.controller");
const InventoriesAssignment = require("../controllers/Apis/inventoriesAssignment.controller.js");
const Work = require("../controllers/Apis/work.controller.js");

module.exports = (app) => {
  const cross = require("../controllers/Apis/Apis.js");

  // ==================== Authentication Routes ====================
  app.post("/apis/login", cross.cross, Users.login);

  // ==================== Users Routes ====================
  // Create a new User or Update existing User
  app.post("/apis/Users", cross.cross, Users.create);
  app.post("/apis/Users/set", cross.cross, Users.create);

  // Retrieve all Users
  app.get("/apis/Users", cross.cross, Users.findAll);

  // Retrieve a single User by userId
  app.get("/apis/Users/:userId", cross.cross, Users.findOne);

  // Update a User by userId
  app.put("/apis/Users/:userId", cross.cross, Users.update);

  // Search Users
  app.post("/apis/Users/search", cross.cross, Users.search);

  // User specific routes
  app.post("/apis/Users/resetpassword", cross.cross, Users.resetpassword);
  app.post("/apis/Users/get_me", cross.cross, Users.get_me);

  // Delete a User by userId
  app.delete("/apis/Users/:userId", cross.cross, Users.delete);

  // ==================== Employees Routes ====================
  // Create a new Employee or Update existing Employee
  app.post("/apis/Employee", cross.cross, Employee.create);
  app.post("/apis/Employee/set", cross.cross, Employee.create);

  // Retrieve all Employees
  app.get("/apis/Employee", cross.cross, Employee.findAll);

  // Retrieve a single Employee by employeeId
  app.get("/apis/Employee/:employeeId", cross.cross, Employee.findOne);

  // Update an Employee by employeeId
  app.put("/apis/Employee/:employeeId", cross.cross, Employee.update);

  // Search Employees
  app.post("/apis/Employee/search", cross.cross, Employee.search);

  // Delete an Employee by employeeId
  app.delete("/apis/Employee/:employeeId", cross.cross, Employee.delete);

  // ==================== Branch Routes ====================
  // Create a new Branch or Update existing Branch
  app.post("/apis/Branch", cross.cross, Branch.create);
  app.post("/apis/Branch/set", cross.cross, Branch.create);

  // Retrieve all Branches
  app.get("/apis/Branch", cross.cross, Branch.findAll);

  // Retrieve a single Branch by branchId
  app.get("/apis/Branch/:branchId", cross.cross, Branch.findOne);

  // Update a Branch by branchId
  app.put("/apis/Branch/:branchId", cross.cross, Branch.update);

  // Search Branches
  app.post("/apis/Branch/search", cross.cross, Branch.search);

  // Delete a Branch by branchId
  app.delete("/apis/Branch/:branchId", cross.cross, Branch.delete);

  // ==================== EmployeeType Routes ====================
  // Create a new EmployeeType or Update existing EmployeeType
  app.post("/apis/Employeetype", cross.cross, Employeetype.create);
  app.post("/apis/Employeetype/set", cross.cross, Employeetype.create);

  // Retrieve all EmployeeTypes
  app.get("/apis/Employeetype", cross.cross, Employeetype.findAll);

  // Retrieve a single EmployeeType by employeeTypeId
  app.get("/apis/Employeetype/:employeeTypeId", cross.cross, Employeetype.findOne);

  // Update an EmployeeType by employeeTypeId
  app.put("/apis/Employeetype/:employeeTypeId", cross.cross, Employeetype.update);

  // Search EmployeeTypes
  app.post("/apis/Employeetype/search", cross.cross, Employeetype.search);

  // Delete an EmployeeType by employeeTypeId
  app.delete("/apis/Employeetype/:employeeTypeId", cross.cross, Employeetype.delete);

  // ==================== TotalStock Routes ====================
  // Create a new Stock or Update existing Stock
  app.post("/apis/TotalStock", cross.cross, TotalStock.create);
  app.post("/apis/TotalStock/set", cross.cross, TotalStock.create);

  // Retrieve all Stocks
  app.get("/apis/TotalStock", cross.cross, TotalStock.findAll);

  // Download Total Stock PDF
  app.get("/apis/totalstock/pdf", cross.cross, TotalStock.downloadTotalStockPDF);

  // Retrieve a single Stock by StockId
  app.get("/apis/TotalStock/:StockId", cross.cross, TotalStock.findOne);

  // Update a Stock by StockId
  app.put("/apis/TotalStock/:StockId", cross.cross, TotalStock.update);

  // Search Stocks
  app.post("/apis/TotalStock/search", cross.cross, TotalStock.search);

  // Delete a Stock by StockId
  app.delete("/apis/TotalStock/:StockId", cross.cross, TotalStock.delete);

  // ==================== Inventory Assignments Routes ====================
  // Create a new Inventory Assignment or Update existing Assignment
  app.post("/apis/InventoriesAssignment", cross.cross, InventoriesAssignment.create);
  app.post("/apis/InventoriesAssignment/set", cross.cross, InventoriesAssignment.create);

  // Retrieve all Inventory Assignments
  app.get("/apis/InventoriesAssignment", cross.cross, InventoriesAssignment.findAll);

  // Retrieve a single Inventory Assignment by assignmentId
  app.get("/apis/InventoriesAssignment/:assignmentId", cross.cross, InventoriesAssignment.findOne);

  // Update an Inventory Assignment by assignmentId
  app.put("/apis/InventoriesAssignment/:assignmentId", cross.cross, InventoriesAssignment.update);

  // Search Inventory Assignments
  app.post("/apis/InventoriesAssignment/search", cross.cross, InventoriesAssignment.search);

  // Return Inventory
  app.post("/apis/InventoriesAssignment/:assignmentId/return", cross.cross, InventoriesAssignment.returnInventory);

  // Get assignments by Employee ID
  app.get("/apis/InventoriesAssignment/employee/:employeeId", cross.cross, InventoriesAssignment.findByEmployee);

  // Get assignments by Stock ID
  app.get("/apis/InventoriesAssignment/stock/:stockId", cross.cross, InventoriesAssignment.findByStock);

  // Delete an Inventory Assignment by assignmentId
  app.delete("/apis/InventoriesAssignment/:assignmentId", cross.cross, InventoriesAssignment.delete);

  // ==================== Work Routes ====================
  // Create a new Work
  app.post("/apis/Work", cross.cross, Work.create);

  // Retrieve all Works
  app.get("/apis/Work", cross.cross, Work.findAll);

  // Download Works as Excel
  app.get("/apis/Work/excel", cross.cross, Work.downloadExcel);

  // Retrieve a single Work by workId
  app.get("/apis/Work/:workId", cross.cross, Work.findOne);

  // Update a Work by workId
  app.put("/apis/Work/:workId", cross.cross, Work.update);

  // Delete a Work by workId
  app.delete("/apis/Work/:workId", cross.cross, Work.delete);

  // Search Works
  app.post("/apis/Work/search", cross.cross, Work.search);

  // Get Works by Employee
  app.get("/apis/Work/employee/:employeeId", cross.cross, Work.findByEmployee);

  // Update Work Assignment Status
  app.put("/apis/WorkAssignment/:assignmentId/status", cross.cross, Work.updateAssignmentStatus);
};
