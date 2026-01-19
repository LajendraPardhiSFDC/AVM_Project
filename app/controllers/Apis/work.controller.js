const db = require("../../models");
const { Work, WorkAssignment, Employee, Branch } = db;
const { Sequelize } = require("sequelize");
const XLSX = require("xlsx");

// Create a new Work
exports.create = async (req, res) => {
  try {
    const { title, description, status = "PENDING", branchId, employeeIds = [] } = req.body;

    // Create the work
    const work = await Work.create({
      title,
      description,
      status,
      branchId
    });

    // Create work assignments if employees are provided
    if (employeeIds.length > 0) {
      const assignments = employeeIds.map(employeeId => ({
        workId: work.id,
        employeeId,
        status: "ASSIGNED"
      }));
      
      await WorkAssignment.bulkCreate(assignments);
    }

    // Fetch the created work with assignments
    const createdWork = await Work.findByPk(work.id, {
      include: [
        {
          model: WorkAssignment,
          include: [{ model: Employee, attributes: ['employeeId', 'EmpName'] }]
        },
        { model: Branch, attributes: ['branchId', 'BraName'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: "Work created successfully",
      data: createdWork
    });
  } catch (error) {
    console.error("Error creating work:", error);
    res.status(500).json({
      success: false,
      message: "Error creating work",
      error: error.message
    });
  }
};

// Retrieve all Works
exports.findAll = async (req, res) => {
  try {
    const works = await Work.findAll({
      include: [
        {
          model: WorkAssignment,
          include: [{ model: Employee, attributes: ['employeeId', 'EmpName'] }]
        },
        { model: Branch, attributes: ['branchId', 'BraName'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: works
    });
  } catch (error) {
    console.error("Error fetching works:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching works",
      error: error.message
    });
  }
};

// Retrieve a single Work by workId
exports.findOne = async (req, res) => {
  try {
    const { workId } = req.params;
    
    const work = await Work.findByPk(workId, {
      include: [
        {
          model: WorkAssignment,
          include: [{ model: Employee, attributes: ['employeeId', 'EmpName'] }]
        },
        { model: Branch, attributes: ['branchId', 'BraName'] }
      ]
    });

    if (!work) {
      return res.status(404).json({
        success: false,
        message: "Work not found"
      });
    }

    res.status(200).json({
      success: true,
      data: work
    });
  } catch (error) {
    console.error("Error fetching work:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching work",
      error: error.message
    });
  }
};

// Update a Work by workId
exports.update = async (req, res) => {
  try {
    const { workId } = req.params;
    const { title, description, status, branchId, employeeIds = [] } = req.body;

    const work = await Work.findByPk(workId);
    if (!work) {
      return res.status(404).json({
        success: false,
        message: "Work not found"
      });
    }

    // Update work details
    await work.update({ title, description, status, branchId });

    // Update assignments if provided
    if (employeeIds.length > 0) {
      // Remove existing assignments
      await WorkAssignment.destroy({ where: { workId } });
      
      // Create new assignments
      const assignments = employeeIds.map(employeeId => ({
        workId,
        employeeId,
        status: "ASSIGNED"
      }));
      
      await WorkAssignment.bulkCreate(assignments);
    }

    // Fetch updated work with assignments
    const updatedWork = await Work.findByPk(workId, {
      include: [
        {
          model: WorkAssignment,
          include: [{ model: Employee, attributes: ['employeeId', 'EmpName'] }]
        },
        { model: Branch, attributes: ['branchId', 'BraName'] }
      ]
    });

    res.status(200).json({
      success: true,
      message: "Work updated successfully",
      data: updatedWork
    });
  } catch (error) {
    console.error("Error updating work:", error);
    res.status(500).json({
      success: false,
      message: "Error updating work",
      error: error.message
    });
  }
};

// Delete a Work by workId
exports.delete = async (req, res) => {
  try {
    const { workId } = req.params;

    const work = await Work.findByPk(workId);
    if (!work) {
      return res.status(404).json({
        success: false,
        message: "Work not found"
      });
    }

    // Delete associated assignments first
    await WorkAssignment.destroy({ where: { workId } });
    
    // Delete the work
    await work.destroy();

    res.status(200).json({
      success: true,
      message: "Work deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting work:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting work",
      error: error.message
    });
  }
};

// Search Works
exports.search = async (req, res) => {
  try {
    const { title, status, branchId, employeeId, startDate, endDate } = req.body;
    
    const whereConditions = {};
    
    if (title) {
      whereConditions.title = { [Sequelize.Op.like]: `%${title}%` };
    }
    
    if (status) {
      whereConditions.status = status;
    }
    
    if (branchId) {
      whereConditions.branchId = branchId;
    }
    
    if (startDate || endDate) {
      whereConditions.work_date = {};
      if (startDate) whereConditions.work_date[Sequelize.Op.gte] = startDate;
      if (endDate) whereConditions.work_date[Sequelize.Op.lte] = endDate;
    }

    const includeConditions = [
      {
        model: WorkAssignment,
        include: [{ model: Employee, attributes: ['employeeId', 'EmpName'] }]
      },
      { model: Branch, attributes: ['branchId', 'BraName'] }
    ];

    // If searching by employee, add condition to include
    if (employeeId) {
      includeConditions[0].where = { employeeId };
    }

    const works = await Work.findAll({
      where: whereConditions,
      include: includeConditions,
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: works
    });
  } catch (error) {
    console.error("Error searching works:", error);
    res.status(500).json({
      success: false,
      message: "Error searching works",
      error: error.message
    });
  }
};

// Get Works by Employee
exports.findByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    
    const workAssignments = await WorkAssignment.findAll({
      where: { employeeId },
      include: [
        {
          model: Work,
          include: [{ model: Branch, attributes: ['branchId', 'BraName'] }]
        },
        { model: Employee, attributes: ['employeeId', 'EmpName'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: workAssignments
    });
  } catch (error) {
    console.error("Error fetching works by employee:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching works by employee",
      error: error.message
    });
  }
};

// Update Work Assignment Status
exports.updateAssignmentStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status, notes, completionDate } = req.body;

    const assignment = await WorkAssignment.findByPk(assignmentId, {
      include: [{ model: Work }, { model: Employee }]
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Work assignment not found"
      });
    }

    const updateData = { status };
    if (notes) updateData.notes = notes;
    if (completionDate) updateData.completionDate = completionDate;

    await assignment.update(updateData);

    res.status(200).json({
      success: true,
      message: "Assignment status updated successfully",
      data: assignment
    });
  } catch (error) {
    console.error("Error updating assignment status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating assignment status",
      error: error.message
    });
  }
};

// Download Works as Excel
exports.downloadExcel = async (req, res) => {
  try {
    const { title, status, branchId, employeeId, startDate, endDate } = req.query;
    
    const whereConditions = {};
    
    if (title) {
      whereConditions.title = { [Sequelize.Op.like]: `%${title}%` };
    }
    
    if (status) {
      whereConditions.status = status;
    }
    
    if (branchId) {
      whereConditions.branchId = branchId;
    }
    
    if (startDate || endDate) {
      whereConditions.work_date = {};
      if (startDate) whereConditions.work_date[Sequelize.Op.gte] = startDate;
      if (endDate) whereConditions.work_date[Sequelize.Op.lte] = endDate;
    }

    const includeConditions = [
      {
        model: WorkAssignment,
        include: [{ model: Employee, attributes: ['employeeId', 'EmpName'] }]
      },
      { model: Branch, attributes: ['branchId', 'BraName'] }
    ];

    // If searching by employee, add condition to include
    if (employeeId) {
      includeConditions[0].where = { employeeId };
    }

    const works = await Work.findAll({
      where: whereConditions,
      include: includeConditions,
      order: [['createdAt', 'DESC']]
    });

    // Prepare data for Excel with header row
    const headerRow = [
      'Work ID', 'Title', 'Description', 'Status', 'Branch', 'Assigned Employees', 'Work Date', 'Created Date'
    ];
    
    const excelData = works.map(work => {
      const assignedEmployees = work.WorkAssignments && work.WorkAssignments.length > 0
        ? work.WorkAssignments.map(assignment => assignment.Employee?.EmpName).filter(Boolean).join(', ')
        : 'Not Assigned';

      return [
        work.id || '',
        work.title || '',
        work.description || '',
        work.status || '',
        work.Branch?.BraName || 'Not Assigned',
        assignedEmployees,
        work.work_date ? new Date(work.work_date).toLocaleDateString() : '',
        work.createdAt ? new Date(work.createdAt).toLocaleDateString() : ''
      ];
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headerRow, ...excelData]);

    // Set column widths
    const colWidths = [
      { wch: 10 }, // Work ID
      { wch: 30 }, // Title
      { wch: 50 }, // Description
      { wch: 15 }, // Status
      { wch: 20 }, // Branch
      { wch: 30 }, // Assigned Employees
      { wch: 15 }, // Work Date
      { wch: 15 }  // Created Date
    ];
    ws['!cols'] = colWidths;

    // Style the header row (bold and larger font)
    const headerRange = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!ws[cellAddress]) ws[cellAddress] = {};
      ws[cellAddress].s = {
        font: { bold: true, sz: 14 },
        alignment: { vertical: 'center', horizontal: 'center' },
        fill: { fgColor: { rgb: 'E3F2FD' } }, // Light blue background
        border: {
          top: { style: 'thin', color: { auto: 1 } },
          bottom: { style: 'thin', color: { auto: 1 } },
          left: { style: 'thin', color: { auto: 1 } },
          right: { style: 'thin', color: { auto: 1 } }
        }
      };
    }

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Works');

    // Generate filename with date range
    let filenameDate = 'All';
    if (startDate && endDate) {
      filenameDate = `${startDate}_to_${endDate}`;
    } else if (startDate) {
      filenameDate = `From_${startDate}`;
    } else if (endDate) {
      filenameDate = `Until_${endDate}`;
    }

    const filename = `Works_Report_${filenameDate}_${new Date().toISOString().split('T')[0]}.xlsx`;

    // Generate buffer
    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Set headers and send file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', excelBuffer.length);

    res.send(excelBuffer);
  } catch (error) {
    console.error("Error downloading Excel:", error);
    res.status(500).json({
      success: false,
      message: "Error downloading Excel file",
      error: error.message
    });
  }
};
