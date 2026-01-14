const Employeetype = require("../../models/Employeetype.model.js");
const Employee = require("../../models/Employees.model.js");

/**
 * Create or Update an EmployeeType
 */
exports.create = async (req, res) => {
  try {
    if (!req.body.employeeTypeId || req.body.employeeTypeId === "") {
      // Create new employee type
      const newEmployeeType = await Employeetype.create(req.body);
      const typeWithRelations = await Employeetype.findByPk(newEmployeeType.employeeTypeId, {
        include: [{ model: Employee, as: "Employees" }]
      });
      res.status(201).send(typeWithRelations);
    } else {
      // Update existing employee type
      const [updatedRows] = await Employeetype.update(req.body, {
        where: { employeeTypeId: req.body.employeeTypeId }
      });
      
      if (updatedRows === 0) {
        return res.status(404).send({
          success: false,
          message: "Employee type not found with id " + req.body.employeeTypeId
        });
      }
      
      const updatedEmployeeType = await Employeetype.findByPk(req.body.employeeTypeId, {
        include: [{ model: Employee, as: "Employees" }]
      });
      res.send(updatedEmployeeType);
    }
  } catch (error) {
    console.error('Error creating/updating employee type:', error);
    res.status(500).send({
      success: false,
      message: "Error creating/updating employee type",
      error: error.message
    });
  }
};

/**
 * Get all EmployeeTypes with Employees
 */
exports.findAll = async (req, res) => {
  try {
    const employeeTypes = await Employeetype.findAll({
      include: [{ model: Employee, as: "Employees" }],
      order: [["employeeTypeId", "DESC"]]
    });
    res.send(employeeTypes);
  } catch (error) {
    console.error('Error retrieving employee types:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving employee types",
      error: error.message
    });
  }
};

/**
 * Find a single EmployeeType by employeeTypeId
 */
exports.findOne = async (req, res) => {
  try {
    const employeeType = await Employeetype.findByPk(req.params.employeeTypeId, {
      include: [{ model: Employee, as: "Employees" }]
    });
    
    if (!employeeType) {
      return res.status(404).send({
        success: false,
        message: "Employee type not found with id " + req.params.employeeTypeId
      });
    }
    
    res.send(employeeType);
  } catch (error) {
    console.error('Error retrieving employee type:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving employee type",
      error: error.message
    });
  }
};

/**
 * Update an EmployeeType by employeeTypeId
 */
exports.update = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).send({
        success: false,
        message: "Content cannot be empty"
      });
    }

    const [updatedRows] = await Employeetype.update(req.body, {
      where: { employeeTypeId: req.params.employeeTypeId }
    });

    if (updatedRows === 0) {
      return res.status(404).send({
        success: false,
        message: "Employee type not found with id " + req.params.employeeTypeId
      });
    }

    const updatedEmployeeType = await Employeetype.findByPk(req.params.employeeTypeId, {
      include: [{ model: Employee, as: "Employees" }]
    });
    
    res.send(updatedEmployeeType);
  } catch (error) {
    console.error('Error updating employee type:', error);
    res.status(500).send({
      success: false,
      message: "Error updating employee type",
      error: error.message
    });
  }
};

/**
 * Search EmployeeTypes
 */
exports.search = async (req, res) => {
  try {
    const employeeTypes = await Employeetype.findAll({
      where: req.body,
      include: [{ model: Employee, as: "Employees" }],
      order: [["employeeTypeId", "DESC"]]
    });
    res.send(employeeTypes);
  } catch (error) {
    console.error('Error searching employee types:', error);
    res.status(500).send({
      success: false,
      message: "Error searching employee types",
      error: error.message
    });
  }
};

/**
 * Delete an EmployeeType by employeeTypeId
 */
exports.delete = async (req, res) => {
  try {
    const employeeTypeId = req.params.employeeTypeId;
    
    // Check if employee type exists
    const employeeType = await Employeetype.findByPk(employeeTypeId);
    if (!employeeType) {
      return res.status(404).send({
        success: false,
        message: "Employee type not found with id " + employeeTypeId
      });
    }

    // Check if employee type has associated employees
    const employeeCount = await Employee.count({
      where: { employeeTypeId: employeeTypeId }
    });

    if (employeeCount > 0) {
      return res.status(400).send({
        success: false,
        message: "Cannot delete employee type. It has " + employeeCount + " associated employees. Please reassign or delete the employees first."
      });
    }

    // Delete the employee type
    await Employeetype.destroy({
      where: { employeeTypeId: employeeTypeId }
    });

    res.status(200).send({
      success: true,
      message: "Employee type deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting employee type:', error);
    res.status(500).send({
      success: false,
      message: "Error deleting employee type",
      error: error.message
    });
  }
};
