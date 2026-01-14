const InventoriesAssignment = require("../../models/InventoriesAssignment.model.js");
const Employee = require("../../models/Employees.model.js");
const TotalStock = require("../../models/TotalStock.model.js");

/**
 * Create or Update an Inventory Assignment
 */
exports.create = async (req, res) => {
  try {
    if (!req.body.assignmentId || req.body.assignmentId === "") {
      // Create new assignment
      // Validate required fields
      if (!req.body.employeeId || !req.body.stockId || !req.body.assignedQuantity) {
        return res.status(400).send({
          success: false,
          message: "employeeId, stockId, and assignedQuantity are required"
        });
      }

      // Check if stock has enough quantity
      const stock = await TotalStock.findByPk(req.body.stockId);
      if (!stock) {
        return res.status(404).send({
          success: false,
          message: "Stock not found with id " + req.body.stockId
        });
      }

      // Check available quantity
      const availableQty = stock.BalanceQty || stock.TotalQty || 0;
      if (req.body.assignedQuantity > availableQty) {
        return res.status(400).send({
          success: false,
          message: `Insufficient stock. Available: ${availableQty}, Requested: ${req.body.assignedQuantity}`
        });
      }

      // Verify employee exists
      const employee = await Employee.findByPk(req.body.employeeId);
      if (!employee) {
        return res.status(404).send({
          success: false,
          message: "Employee not found with id " + req.body.employeeId
        });
      }

      // Create assignment
      const newAssignment = await InventoriesAssignment.create(req.body);

      // Update stock balance
      const newBalance = availableQty - req.body.assignedQuantity;
      await TotalStock.update(
        { BalanceQty: newBalance },
        { where: { StockId: req.body.stockId } }
      );

      // Fetch created assignment with relations
      const createdAssignment = await InventoriesAssignment.findByPk(newAssignment.assignmentId, {
        include: [
          { model: Employee, as: "Employee" },
          { model: TotalStock, as: "TotalStock" }
        ]
      });

      res.status(201).send(createdAssignment);
    } else {
      // Update existing assignment
      const [updatedRows] = await InventoriesAssignment.update(req.body, {
        where: { assignmentId: req.body.assignmentId }
      });

      if (updatedRows === 0) {
        return res.status(404).send({
          success: false,
          message: "Assignment not found with id " + req.body.assignmentId
        });
      }

      const updatedAssignment = await InventoriesAssignment.findByPk(req.body.assignmentId, {
        include: [
          { model: Employee, as: "Employee" },
          { model: TotalStock, as: "TotalStock" }
        ]
      });
      res.send(updatedAssignment);
    }
  } catch (error) {
    console.error("Error creating/updating inventory assignment:", error);
    res.status(500).send({
      success: false,
      message: "Error creating/updating inventory assignment",
      error: error.message
    });
  }
};

/**
 * Get all Inventory Assignments
 */
exports.findAll = async (req, res) => {
  try {
    const assignments = await InventoriesAssignment.findAll({
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ],
      order: [["assignmentDate", "DESC"]]
    });
    res.send(assignments);
  } catch (error) {
    console.error("Error retrieving inventory assignments:", error);
    res.status(500).send({
      success: false,
      message: "Error retrieving inventory assignments",
      error: error.message
    });
  }
};

/**
 * Find a single Inventory Assignment by ID
 */
exports.findOne = async (req, res) => {
  try {
    const assignment = await InventoriesAssignment.findByPk(req.params.assignmentId, {
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ]
    });

    if (!assignment) {
      return res.status(404).send({
        success: false,
        message: "Assignment not found with id " + req.params.assignmentId
      });
    }

    res.send(assignment);
  } catch (error) {
    console.error("Error retrieving inventory assignment:", error);
    res.status(500).send({
      success: false,
      message: "Error retrieving inventory assignment",
      error: error.message
    });
  }
};

/**
 * Update an Inventory Assignment
 */
exports.update = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).send({
        success: false,
        message: "Content cannot be empty"
      });
    }

    const [updatedRows] = await InventoriesAssignment.update(req.body, {
      where: { assignmentId: req.params.assignmentId }
    });

    if (updatedRows === 0) {
      return res.status(404).send({
        success: false,
        message: "Assignment not found with id " + req.params.assignmentId
      });
    }

    const updatedAssignment = await InventoriesAssignment.findByPk(req.params.assignmentId, {
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ]
    });
    res.send(updatedAssignment);
  } catch (error) {
    console.error("Error updating inventory assignment:", error);
    res.status(500).send({
      success: false,
      message: "Error updating inventory assignment",
      error: error.message
    });
  }
};

/**
 * Search Inventory Assignments
 */
exports.search = async (req, res) => {
  try {
    const assignments = await InventoriesAssignment.findAll({
      where: req.body,
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ],
      order: [["assignmentDate", "DESC"]]
    });
    res.send(assignments);
  } catch (error) {
    console.error("Error searching inventory assignments:", error);
    res.status(500).send({
      success: false,
      message: "Error searching inventory assignments",
      error: error.message
    });
  }
};

/**
 * Return Inventory Assignment
 */
exports.returnInventory = async (req, res) => {
  try {
    const { returnedQuantity, returnDate, remarks } = req.body;

    if (!returnedQuantity) {
      return res.status(400).send({
        success: false,
        message: "returnedQuantity is required"
      });
    }

    const assignment = await InventoriesAssignment.findByPk(req.params.assignmentId);

    if (!assignment) {
      return res.status(404).send({
        success: false,
        message: "Assignment not found with id " + req.params.assignmentId
      });
    }

    // Validate returned quantity
    if (returnedQuantity > assignment.assignedQuantity) {
      return res.status(400).send({
        success: false,
        message: `Returned quantity (${returnedQuantity}) cannot exceed assigned quantity (${assignment.assignedQuantity})`
      });
    }

    // Get current returned quantity
    const currentReturned = assignment.returnedQuantity || 0;
    const totalReturned = currentReturned + returnedQuantity;

    // Validate total returned doesn't exceed assigned
    if (totalReturned > assignment.assignedQuantity) {
      return res.status(400).send({
        success: false,
        message: `Total returned quantity (${totalReturned}) cannot exceed assigned quantity (${assignment.assignedQuantity})`
      });
    }

    // Calculate new status
    const newStatus =
      totalReturned === assignment.assignedQuantity
        ? "returned"
        : totalReturned > 0
        ? "partially_returned"
        : "assigned";

    // Update assignment
    await assignment.update({
      returnedQuantity: totalReturned,
      returnDate: returnDate || new Date(),
      status: newStatus,
      remarks: remarks || assignment.remarks
    });

    // Update stock balance (add returned quantity back)
    const stock = await TotalStock.findByPk(assignment.stockId);
    if (stock) {
      const currentBalance = stock.BalanceQty || 0;
      const newBalance = currentBalance + returnedQuantity;
      await TotalStock.update(
        { BalanceQty: newBalance },
        { where: { StockId: assignment.stockId } }
      );
    }

    // Fetch updated assignment with relations
    const updatedAssignment = await InventoriesAssignment.findByPk(req.params.assignmentId, {
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ]
    });
    res.send(updatedAssignment);
  } catch (error) {
    console.error("Error returning inventory:", error);
    res.status(500).send({
      success: false,
      message: "Error returning inventory",
      error: error.message
    });
  }
};

/**
 * Get assignments by Employee ID
 */
exports.findByEmployee = async (req, res) => {
  try {
    const assignments = await InventoriesAssignment.findAll({
      where: { employeeId: req.params.employeeId },
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ],
      order: [["assignmentDate", "DESC"]]
    });

    res.send(assignments);
  } catch (error) {
    console.error("Error retrieving assignments by employee:", error);
    res.status(500).send({
      success: false,
      message: "Error retrieving assignments by employee",
      error: error.message
    });
  }
};

/**
 * Get assignments by Stock ID
 */
exports.findByStock = async (req, res) => {
  try {
    const assignments = await InventoriesAssignment.findAll({
      where: { stockId: req.params.stockId },
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ],
      order: [["assignmentDate", "DESC"]]
    });

    res.send(assignments);
  } catch (error) {
    console.error("Error retrieving assignments by stock:", error);
    res.status(500).send({
      success: false,
      message: "Error retrieving assignments by stock",
      error: error.message
    });
  }
};

/**
 * Delete an Inventory Assignment by assignmentId
 */
exports.delete = async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId;
    
    // Check if assignment exists
    const assignment = await InventoriesAssignment.findByPk(assignmentId, {
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ]
    });
    
    if (!assignment) {
      return res.status(404).send({
        success: false,
        message: "Assignment not found with id " + assignmentId
      });
    }

    // Calculate quantity to restore to stock
    const assignedQty = assignment.assignedQuantity || 0;
    const returnedQty = assignment.returnedQuantity || 0;
    const qtyToRestore = assignedQty - returnedQty;

    // Start a transaction for data consistency
    const sequelize = require("../../models/database.js");
    const t = await sequelize.transaction();

    try {
      // Delete the assignment
      await InventoriesAssignment.destroy({
        where: { assignmentId: assignmentId },
        transaction: t
      });

      // Restore the quantity to stock if there's unreturned quantity
      if (qtyToRestore > 0 && assignment.TotalStock) {
        const currentBalance = assignment.TotalStock.BalanceQty || 0;
        const newBalance = currentBalance + qtyToRestore;
        
        await TotalStock.update(
          { BalanceQty: newBalance },
          { 
            where: { StockId: assignment.stockId },
            transaction: t
          }
        );
      }

      // Commit the transaction
      await t.commit();

      res.status(200).send({
        success: true,
        message: "Assignment deleted successfully. " + (qtyToRestore > 0 ? `Restored ${qtyToRestore} units to stock.` : '')
      });
    } catch (transactionError) {
      // Rollback the transaction
      await t.rollback();
      throw transactionError;
    }
  } catch (error) {
    console.error('Error deleting assignment:', error);
    res.status(500).send({
      success: false,
      message: "Error deleting assignment",
      error: error.message
    });
  }
};

/**
 * Download Inventory Assignments PDF
 */
exports.downloadAssignmentPDF = async (req, res) => {
  try {
    const assignments = await InventoriesAssignment.findAll({
      include: [
        { model: Employee, as: "Employee" },
        { model: TotalStock, as: "TotalStock" }
      ],
      order: [["assignmentId", "DESC"]]
    });

    // Headers (VERY IMPORTANT)
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=InventoryAssignments_List.pdf"
    );

    const doc = new PDFDocument({ margin: 30, size: "A4" });
    doc.pipe(res);

    // Title
    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("Inventory Assignments Report", { align: "center" })
      .moveDown(1);

    doc.fontSize(10).font("Helvetica");

    // No data case
    if (!assignments || assignments.length === 0) {
      doc.text("No assignment data available.", { align: "center" });
      doc.end();
      return;
    }

    // Table header
    const tableTop = 120;
    let y = tableTop;

    const columns = {
      sr: 30,
      employee: 60,
      stock: 150,
      assigned: 280,
      returned: 340,
      date: 420
    };

    doc.font("Helvetica-Bold");
    doc.text("Sr", columns.sr, y);
    doc.text("Employee", columns.employee, y);
    doc.text("Stock Item", columns.stock, y);
    doc.text("Assigned", columns.assigned, y);
    doc.text("Returned", columns.returned, y);
    doc.text("Date", columns.date, y);

    doc.moveTo(30, y + 15).lineTo(560, y + 15).stroke();

    // Rows
    doc.font("Helvetica");
    y += 25;

    assignments.forEach((assignment, index) => {
      if (y > 750) {
        doc.addPage();
        y = 50;
      }

      doc.text(index + 1, columns.sr, y);
      doc.text(assignment.Employee?.EmpName || "-", columns.employee, y, { width: 80, ellipsis: true });
      doc.text(assignment.TotalStock?.StockName || "-", columns.stock, y, { width: 100, ellipsis: true });
      doc.text(assignment.assignedQuantity || 0, columns.assigned, y);
      doc.text(assignment.returnedQuantity || 0, columns.returned, y);
      doc.text(
        assignment.assignmentDate
          ? new Date(assignment.assignmentDate).toLocaleDateString()
          : "-",
        columns.date,
        y
      );

      y += 20;
    });

    doc.end();
  } catch (error) {
    console.error("PDF Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate PDF",
      error: error.message
    });
  }
};
