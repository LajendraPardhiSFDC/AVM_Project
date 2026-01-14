const Employee = require("../../models/Employees.model.js");
const EmployeeType = require("../../models/Employeetype.model.js");
const Branch = require("../../models/Branch.model.js");
const Users = require("../../models/Users.model.js");
const jwt = require("jsonwebtoken");

/**
 * Create or Update an Employee
 */
exports.create = async (req, res) => {
  try {
    if (!req.body.employeeId || req.body.employeeId === "") {
      // Create new employee
      const newEmployee = await Employee.create(req.body);
      
      // Create associated user account (optional)
      try {
        const userData = {
          userUserpassword: String(newEmployee.employeeId),
          userUsername: String(newEmployee.employeeId),
          employeeId: newEmployee.employeeId,
          user_jwt: jwt.sign(
            { employeeId: newEmployee.employeeId },
            process.env.ACCESS_TOKEN_SECRET || 'default-secret'
          )
        };
        await Users.create(userData);
      } catch (userError) {
        console.error('Error creating user for employee:', userError);
        // Continue even if user creation fails
      }
      
      // Fetch employee with relationships
      const employeeWithRelations = await Employee.findByPk(newEmployee.employeeId, {
        include: [
          { model: EmployeeType, as: "EmployeeType" },
          { model: Branch, as: "Branch" },
          { model: Users, as: "User" }
        ]
      });
      
      res.status(201).send(employeeWithRelations);
    } else {
      // Update existing employee
      const [updatedRows] = await Employee.update(req.body, {
        where: { employeeId: req.body.employeeId }
      });
      
      if (updatedRows === 0) {
        return res.status(404).send({
          success: false,
          message: "Employee not found with id " + req.body.employeeId
        });
      }
      
      const updatedEmployee = await Employee.findByPk(req.body.employeeId, {
        include: [
          { model: EmployeeType, as: "EmployeeType" },
          { model: Branch, as: "Branch" },
          { model: Users, as: "User" }
        ]
      });
      res.send(updatedEmployee);
    }
  } catch (error) {
    console.error('Error creating/updating employee:', error);
    res.status(500).send({
      success: false,
      message: "Error creating/updating employee",
      error: error.message
    });
  }
};

/**
 * Get all Employees with relationships
 */
exports.findAll = async (req, res) => {
  try {
    const employees = await Employee.findAll({
      include: [
        { model: EmployeeType, as: "EmployeeType" },
        { model: Branch, as: "Branch" },
        // {
        //   model: Users,
        //   as: "User",
        //   separate: true
        // }
      ],
      order: [["employeeId", "DESC"]]
    });
    res.send(employees);
  } catch (error) {
    console.error('Error retrieving employees:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving employees",
      error: error.message
    });
  }
};

/**
 * Find a single Employee by employeeId
 */
exports.findOne = async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.employeeId, {
      include: [
        { model: EmployeeType, as: "EmployeeType" },
        { model: Branch, as: "Branch" },
        { model: Users, as: "User" }
      ]
    });
    
    if (!employee) {
      return res.status(404).send({
        success: false,
        message: "Employee not found with id " + req.params.employeeId
      });
    }
    
    res.send(employee);
  } catch (error) {
    console.error('Error retrieving employee:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving employee",
      error: error.message
    });
  }
};

/**
 * Update an Employee by employeeId
 */
exports.update = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).send({
        success: false,
        message: "Content cannot be empty"
      });
    }

    const [updatedRows] = await Employee.update(req.body, {
      where: { employeeId: req.params.employeeId }
    });

    if (updatedRows === 0) {
      return res.status(404).send({
        success: false,
        message: "Employee not found with id " + req.params.employeeId
      });
    }

    const updatedEmployee = await Employee.findByPk(req.params.employeeId, {
      include: [
        { model: EmployeeType, as: "EmployeeType" },
        { model: Branch, as: "Branch" },
        { model: Users, as: "User" }
      ]
    });
    
    res.send(updatedEmployee);
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).send({
      success: false,
      message: "Error updating employee",
      error: error.message
    });
  }
};

/**
 * Search Employees
 */
exports.search = async (req, res) => {
  try {
    const employees = await Employee.findAll({
      where: req.body,
      include: [
        { model: EmployeeType, as: "EmployeeType" },
        { model: Branch, as: "Branch" },
        { model: Users, as: "User" }
      ],
      order: [["employeeId", "DESC"]]
    });
    res.send(employees);
  } catch (error) {
    console.error('Error searching employees:', error);
    res.status(500).send({
      success: false,
      message: "Error searching employees",
      error: error.message
    });
  }
};

/**
 * Delete an Employee by employeeId
 */
exports.delete = async (req, res) => {
  try {
    const employeeId = req.params.employeeId;
    
    // Check if employee exists
    const employee = await Employee.findByPk(employeeId);
    if (!employee) {
      return res.status(404).send({
        success: false,
        message: "Employee not found with id " + employeeId
      });
    }

    // Check for associated inventory assignments
    const InventoryAssignment = require("../../models/InventoriesAssignment.model.js");
    const assignmentCount = await InventoryAssignment.count({
      where: { employeeId: employeeId }
    });

    if (assignmentCount > 0) {
      return res.status(400).send({
        success: false,
        message: "Cannot delete employee. They have " + assignmentCount + " associated inventory assignments. Please return or reassign the inventory first."
      });
    }

    // Delete associated user account
    await Users.destroy({
      where: { employeeId: employeeId }
    });

    // Delete the employee
    await Employee.destroy({
      where: { employeeId: employeeId }
    });

    res.status(200).send({
      success: true,
      message: "Employee deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).send({
      success: false,
      message: "Error deleting employee",
      error: error.message
    });
  }
};
