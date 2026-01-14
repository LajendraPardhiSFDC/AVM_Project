const Branch = require("../../models/Branch.model.js");
const Employee = require("../../models/Employees.model.js");

/**
 * Create or Update a Branch
 */
exports.create = async (req, res) => {
  try {
    if (!req.body.branchId || req.body.branchId === "") {
      // Create new branch
      const newBranch = await Branch.create(req.body);
      const branchWithRelations = await Branch.findByPk(newBranch.branchId, {
        include: [{ model: Employee, as: "Employees" }]
      });
      res.status(201).send(branchWithRelations);
    } else {
      // Update existing branch
      const [updatedRows] = await Branch.update(req.body, {
        where: { branchId: req.body.branchId }
      });
      
      if (updatedRows === 0) {
        return res.status(404).send({
          success: false,
          message: "Branch not found with id " + req.body.branchId
        });
      }
      
      const updatedBranch = await Branch.findByPk(req.body.branchId, {
        include: [{ model: Employee, as: "Employees" }]
      });
      res.send(updatedBranch);
    }
  } catch (error) {
    console.error('Error creating/updating branch:', error);
    res.status(500).send({
      success: false,
      message: "Error creating/updating branch",
      error: error.message
    });
  }
};

/**
 * Get all Branches with Employees
 */
exports.findAll = async (req, res) => {
  try {
    const branches = await Branch.findAll({
      include: [{ model: Employee, as: "Employees" }],
      order: [["branchId", "DESC"]]
    });
    res.send(branches);
  } catch (error) {
    console.error('Error retrieving branches:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving branches",
      error: error.message
    });
  }
};

/**
 * Find a single Branch by branchId
 */
exports.findOne = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.branchId, {
      include: [{ model: Employee, as: "Employees" }]
    });
    
    if (!branch) {
      return res.status(404).send({
        success: false,
        message: "Branch not found with id " + req.params.branchId
      });
    }
    
    res.send(branch);
  } catch (error) {
    console.error('Error retrieving branch:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving branch",
      error: error.message
    });
  }
};

/**
 * Update a Branch by branchId
 */
exports.update = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).send({
        success: false,
        message: "Content cannot be empty"
      });
    }

    const [updatedRows] = await Branch.update(req.body, {
      where: { branchId: req.params.branchId }
    });

    if (updatedRows === 0) {
      return res.status(404).send({
        success: false,
        message: "Branch not found with id " + req.params.branchId
      });
    }

    const updatedBranch = await Branch.findByPk(req.params.branchId, {
      include: [{ model: Employee, as: "Employees" }]
    });
    
    res.send(updatedBranch);
  } catch (error) {
    console.error('Error updating branch:', error);
    res.status(500).send({
      success: false,
      message: "Error updating branch",
      error: error.message
    });
  }
};

/**
 * Search Branches
 */
exports.search = async (req, res) => {
  try {
    const branches = await Branch.findAll({
      where: req.body,
      include: [{ model: Employee, as: "Employees" }],
      order: [["branchId", "DESC"]]
    });
    res.send(branches);
  } catch (error) {
    console.error('Error searching branches:', error);
    res.status(500).send({
      success: false,
      message: "Error searching branches",
      error: error.message
    });
  }
};

/**
 * Delete a Branch by branchId
 */
exports.delete = async (req, res) => {
  try {
    const branchId = req.params.branchId;
    
    // Check if branch exists
    const branch = await Branch.findByPk(branchId);
    if (!branch) {
      return res.status(404).send({
        success: false,
        message: "Branch not found with id " + branchId
      });
    }

    // Check if branch has associated employees
    const employeeCount = await Employee.count({
      where: { branchId: branchId }
    });

    if (employeeCount > 0) {
      return res.status(400).send({
        success: false,
        message: "Cannot delete branch. It has " + employeeCount + " associated employees. Please reassign or delete the employees first."
      });
    }

    // Delete the branch
    await Branch.destroy({
      where: { branchId: branchId }
    });

    res.status(200).send({
      success: true,
      message: "Branch deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).send({
      success: false,
      message: "Error deleting branch",
      error: error.message
    });
  }
};
