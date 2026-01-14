const Users = require("../../models/Users.model.js");
const Employee = require("../../models/Employees.model.js");
//const { responce } = require("./Apis/responce.js");
// Create and Save a new
Users;
exports.create = async (req, res) => {
 // console.log(res.body);
  try {
    if (req.body.userId == undefined || req.body.userId == "") {
     // console.log(res.body);
      const newUser = await Users.create(req.body);
      //console.log(newUser);
      res.send(newUser);
    } else {
      //console.log(res.body);
      const [updatedRows] = await Users.update(req.body, { 
        where: { userId: req.body.userId } 
      });
      if (updatedRows === 0) {
        return res.status(404).send({
          message: "User not found with id " + req.body.userId
        });
      }
      const updatedUser = await Users.findByPk(req.body.userId);
      res.send(updatedUser);
    }
  } catch (error) {
   // console.log(res.body);
    res.status(500).send({
      message: "Error creating/updating user",
      error: error.message
    });
  }
};

// Get all record
exports.findAll = async (req, res) => {
  res.send(await Users.findAll({ include: [{model: Employee,as: 'Employee'}] }));
};

exports.get_me = async (req, res) => {
  res.send({ user: req.session.users, employee: req.session.employee });
  // res.send(await Users.findAll({include:[Employee]}));
};

// Find a single Users with a userId
exports.findOne = async (req, res) => {
  res.send(await Users.findByPk(req.params.userId, {include: [{model: Employee,as: 'Employee'}]}));
};

// Update a userId identified by the vehicle_id in the request
exports.update = async (req, res) => {
  if (!req.body) {
    res.status(400).send({
      message: "Content can not be empty!",
    });
    return;
  }
  try {
    const result = await Users.update(req.body, { 
      where: { userId: req.params.userId } 
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: "Error updating user with id " + req.params.userId,
      error: error.message
    });
  }
};
// Get searched record
exports.search = async (req, res) => {
  res.send(await Users.findAll({ where: req.body, include: [{model: Employee,as: 'Employee'}] }));
};

exports.login = async (req, res) => {
  // console.log(req.body);
  
  if (Object.keys(req.body).length == 0) {
  res.send({
      message: "Please enter UserId ",
      error: error.message
    });  // Should return proper error
  return;
}else if (req.body.userUsername == undefined || req.body.userUsername == "") {
    res.send({
      message: "Please enter UserId ",
      error: error.message
    });
    return;
  }else if (req.body.userUserpassword == undefined || req.body.userUserpassword == "") {
    res.send({
      message: "Please enter Password ",
      error: error.message
    });
    return;
  } else{

  // if (req.body.userUserpassword || req.body.userUserpassword) {
  //   res.send(null);
  //   return;
  // }


//const fcm_token = req.body?.fcm_token;
 // fcm_token = req.body?.fcm_token;
  //delete req.body.fcm_token;
  const user =  await Users.findAll({ where: req.body , include: [{model: Employee,as: 'Employee'}]})
  //console.log(user);
  
  if (user.length > 0) {
   // user[0].fcm_token = fcm_token;
   //user[0].update({ fcm_token: fcm_token }, { where: { userId: user[0].userId } });
   //console.log(await Users.findOne({ where: req.body }));
   //console.log(await Users.findOne({ where: req.body, include: [{model: Employee,as: 'employee'   // ✅ MUST MATCH}] }));
   
   res.send(await Users.findOne({ where: req.body, include: [{model: Employee,as: 'Employee' }] }));
  }
  }
  //res.send(user);
}
exports.resetpassword = async (req, res) => {
  try {
    const user = await Users.findOne({
      where: { employeeEmployeeId: req.employee.employeeId },
    });
    
    if (!user) {
      return res.status(404).send({
        message: "User not found for this employee"
      });
    }
    
    user.userUserpassword = req.body.userUserpassword;
    await user.save();
    res.send(user);
  } catch (error) {
    res.status(500).send({
      message: "Error resetting password",
      error: error.message
    });
  }
};

/**
 * Delete a User by userId
 */
exports.delete = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Check if user exists
    const user = await Users.findByPk(userId, {
      include: [{ model: Employee, as: 'Employee' }]
    });
    
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User not found with id " + userId
      });
    }

    // Check if user has associated employee
    if (user.Employee) {
      return res.status(400).send({
        success: false,
        message: "Cannot delete user. It is associated with employee " + user.Employee.EmpName + ". Please delete the employee first."
      });
    }

    // Delete the user
    await Users.destroy({
      where: { userId: userId }
    });

    res.status(200).send({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).send({
      success: false,
      message: "Error deleting user",
      error: error.message
    });
  }
};

// exports.ShowNotification = async (req, res) => {

// };
