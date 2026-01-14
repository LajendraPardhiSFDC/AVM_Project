const TotalStock = require("../../models/TotalStock.model.js");
const InventoryAssignment = require("../../models/InventoriesAssignment.model.js");
const PDFDocument = require("pdfkit");

/**
 * Create or Update a Stock
 */
exports.create = async (req, res) => {
  try {
    if (!req.body.StockId || req.body.StockId === "") {
      // Set default values if not provided
      if (!req.body.TotalQty) req.body.TotalQty = 0;
      if (!req.body.BalanceQty) req.body.BalanceQty = req.body.TotalQty || 0;
      if (!req.body.StockEntryDate) req.body.StockEntryDate = new Date();
      
      // Create new stock
      const newStock = await TotalStock.create(req.body);
      const stockWithRelations = await TotalStock.findByPk(newStock.StockId, {
        include: [{ model: InventoryAssignment, as: "Assignments" }]
      });
      res.status(201).send(stockWithRelations);
    } else {
      // Update existing stock
      const [updatedRows] = await TotalStock.update(req.body, {
        where: { StockId: req.body.StockId }
      });
      
      if (updatedRows === 0) {
        return res.status(404).send({
          success: false,
          message: "Stock not found with id " + req.body.StockId
        });
      }
      
      const updatedStock = await TotalStock.findByPk(req.body.StockId, {
        include: [{ model: InventoryAssignment, as: "Assignments" }]
      });
      res.send(updatedStock);
    }
  } catch (error) {
    console.error('Error creating/updating stock:', error);
    res.status(500).send({
      success: false,
      message: "Error creating/updating stock",
      error: error.message
    });
  }
};

/**
 * Get all Stocks with Assignments
 */
exports.findAll = async (req, res) => {
  try {
    const stocks = await TotalStock.findAll({
      include: [{ model: InventoryAssignment, as: "Assignments" }],
      order: [["StockId", "DESC"]]
    });
    res.send(stocks);
  } catch (error) {
    console.error('Error retrieving stocks:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving stocks",
      error: error.message
    });
  }
};

/**
 * Find a single Stock by StockId
 */
exports.findOne = async (req, res) => {
  try {
    const stock = await TotalStock.findByPk(req.params.StockId, {
      include: [{ model: InventoryAssignment, as: "Assignments" }]
    });
    
    if (!stock) {
      return res.status(404).send({
        success: false,
        message: "Stock not found with id " + req.params.StockId
      });
    }
    
    res.send(stock);
  } catch (error) {
    console.error('Error retrieving stock:', error);
    res.status(500).send({
      success: false,
      message: "Error retrieving stock",
      error: error.message
    });
  }
};

/**
 * Update a Stock by StockId
 */
exports.update = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).send({
        success: false,
        message: "Content cannot be empty"
      });
    }

    const [updatedRows] = await TotalStock.update(req.body, {
      where: { StockId: req.params.StockId }
    });

    if (updatedRows === 0) {
      return res.status(404).send({
        success: false,
        message: "Stock not found with id " + req.params.StockId
      });
    }

    const updatedStock = await TotalStock.findByPk(req.params.StockId, {
      include: [{ model: InventoryAssignment, as: "Assignments" }]
    });
    
    res.send(updatedStock);
  } catch (error) {
    console.error('Error updating stock:', error);
    res.status(500).send({
      success: false,
      message: "Error updating stock",
      error: error.message
    });
  }
};

/**
 * Search Stocks
 */
exports.search = async (req, res) => {
  try {
    const stocks = await TotalStock.findAll({
      where: req.body,
      include: [{ model: InventoryAssignment, as: "Assignments" }],
      order: [["StockId", "DESC"]]
    });
    res.send(stocks);
  } catch (error) {
    console.error('Error searching stocks:', error);
    res.status(500).send({
      success: false,
      message: "Error searching stocks",
      error: error.message
    });
  }
};

exports.downloadTotalStockPDF = async (req, res) => {
  try {
    const stocks = await TotalStock.findAll({
      order: [["StockId", "DESC"]]
    });

    // Headers (VERY IMPORTANT)
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=TotalStock_List.pdf"
    );

    const doc = new PDFDocument({ margin: 30, size: "A4" });
    doc.pipe(res);


    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("Total Stock Report", { align: "center" })
      .moveDown(1);

    doc.fontSize(10).font("Helvetica");

    // No data case
    if (!stocks || stocks.length === 0) {
      doc.text("No stock data available.", { align: "center" });
      doc.end();
      return;
    }

    // Table header
    const tableTop = 120;
    let y = tableTop;

    const columns = {
      sr: 30,
      name: 60,
      total: 230,
      balance: 310,
      date: 420
    };

    doc.font("Helvetica-Bold");
    doc.text("Sr", columns.sr, y);
    doc.text("Stock Name", columns.name, y);
    doc.text("Total Qty", columns.total, y);
    doc.text("Balance Qty", columns.balance, y);
    doc.text("Entry Date", columns.date, y);

    doc.moveTo(30, y + 15).lineTo(560, y + 15).stroke();

    // Rows
    doc.font("Helvetica");
    y += 25;

    stocks.forEach((stock, index) => {
      if (y > 750) {
        doc.addPage();
        y = 50;
      }

      doc.text(index + 1, columns.sr, y);
      doc.text(stock.StockName || "-", columns.name, y, { width: 150, ellipsis: true });
      doc.text(stock.TotalQty ?? 0, columns.total, y);
      doc.text(stock.BalanceQty ?? 0, columns.balance, y);
      doc.text(
        stock.StockEntryDate
          ? new Date(stock.StockEntryDate).toLocaleDateString()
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

/**
 * Delete a Stock by StockId
 */
exports.delete = async (req, res) => {
  try {
    const stockId = req.params.StockId;
    
    // Check if stock exists
    const stock = await TotalStock.findByPk(stockId);
    if (!stock) {
      return res.status(404).send({
        success: false,
        message: "Stock not found with id " + stockId
      });
    }

    // Check for associated inventory assignments
    const assignmentCount = await InventoryAssignment.count({
      where: { stockId: stockId }
    });

    if (assignmentCount > 0) {
      return res.status(400).send({
        success: false,
        message: "Cannot delete stock. It has " + assignmentCount + " associated inventory assignments. Please return or reassign the inventory first."
      });
    }

    // Delete the stock
    await TotalStock.destroy({
      where: { StockId: stockId }
    });

    res.status(200).send({
      success: true,
      message: "Stock deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting stock:', error);
    res.status(500).send({
      success: false,
      message: "Error deleting stock",
      error: error.message
    });
  }
};
