var request = require("request");
const jwt = require("jsonwebtoken");
const { responce } = require("./responce.js");
const Employee = require("../../models/Employees.model");
const Employeetype = require("../../models/Employeetype.model");
const Branche = require("../../models/Branch.model");
const TotalStock = require("../../models/TotalStock.model");
const Users = require("../../models/Users.model");

exports.cross = (req, res, next) => {
  if (req.query.responcetype) {
    req.headers["responcetype"] = req.query.responcetype;
    delete req.query.responcetype;
  }
  // console.log(req.query);
  // console.log(req.param);
  // console.log(req.body);
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  req.get_include = async (name, where) => get_include(req, name, where);
  next();

  // res.setHeader('Access-Control-Allow-Origin', '*');
  // res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  // res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  // res.setHeader('Access-Control-Allow-Credentials', true);
  // req.get_lead = (name)=>{
  //     if(name == "Lead") return {include:[Lead]};
  //     if(name == "Employee") return { model: Employee};
  //     if(name == "Leadtype") return { model: Leadtype};
  //     if(name == "Customer") return { model: Customer};
  // }
  // req.get_Leadaction = (name)=>{
  //     if(name == "Leadaction") return {include:[Leadaction]};
  //     if(name == "Lead") return {model: Lead};
  // }
  // req.get_Customer = (name)=>{
  //     if(name == "Customer") return {include:[Customer]};
  //     if(name == "Branche") return {model: Branche};
  // }


};

exports.ClouldFunction = (req, res, next) => {
  next();
};

// async function get_include(req, name, whereQuery) {
//   if (name == "Employee") {
//     if (req.session.employee != undefined) {
//       // console.log(branche);
//       // var mybranc = {};
//       switch (req.session.employee.employeeTypeEmployeeTypeId) {
//         case 7:
//           var myWhere = {};
//           myWhere.employeeId = req.session.employee.employeeId;
//           if (whereQuery == undefined) whereQuery = {};
//           if (whereQuery.brancheId != undefined && whereQuery.brancheId != "")
//             myWhere.brancheBrancheId = whereQuery.brancheId;
//           return {
//             model: Employee,
//             where: myWhere,
//             include: [Branche],
//           };
//           break;
//         case 1:
//           var myWhere = {};
//           // myWhere.employeeId = req.session.employee.employeeId;
//           if (whereQuery != undefined && whereQuery != "") {
//             if (whereQuery.brancheId != undefined && whereQuery.brancheId != "")
//               myWhere.brancheBrancheId = whereQuery.brancheId;
//             // if (whereQuery.farmId != undefined && whereQuery.farmId != "") myWhere.farmFarmId = whereQuery.farmId;
//             // if (whereQuery.employeeEmployeeId != undefined && whereQuery.employeeEmployeeId != "") myWhere.employeeEmployeeId = whereQuery.employeeEmployeeId;
//           }
//           return {
//             model: Employee,
//             where: myWhere,
//             include: await get_branch(whereQuery),
//           };
//           break;
//         default:
//           return { model: Employee };
//       }
//     } else return { model: Employee };
//   }
//   if (name == "Employeetype") return { model: Employeetype };
//   if (name == "Branche") {
//     // console.log("Branche", whereQuery);
//     // console.log(req.session.employee);
//     // var emp = Employeetype.findOne({ employeeTypeId : employees.brancheBrancheId  });
//     // console.log(req.session.employee.employeeTypeEmployeeTypeId);
//     if (req.session.employee != undefined) {
//       switch (req.session.employee.employeeTypeEmployeeTypeId) {
//         case 2:
//           if (where.brancheId != undefined && where.brancheId != "") {
//             return {
//               model: Branche,
//               where: {
//                 branchId: where.brancheId,
//               },
//             };
//           } else {
//             return {
//               model: Branche,
//               include: [Farm],
//             };
//           }
//           break;
//         case 3:
//           return {
//             model: Branche,
//             include: [Farm],
//             where: { brancheId: req.session.employee.brancheBrancheId },
//           };
//           break;
//         case "4":
//           // var farm = await Branche.findOne({ where :{ brancheId : req.session.employee.brancheBrancheId  }});
//           return {
//             model: Branche,
//             include: [Farm],
//             where: {
//               brancheId: req.session.employee.brancheBrancheId,
//             },
//           };
//           break;
//         case "5":
//           return {
//             model: Branche,
//             include: [Farm],
//             where: {
//               brancheId: req.session.employee.brancheBrancheId,
//             },
//           };
//           break;
//         case "6":
//           return {
//             model: Branche,
//             include: [Farm],
//             where: {
//               brancheId: req.session.employee.brancheBrancheId,
//             },
//           };
//           break;
//         case "7":
//           return {
//             model: Branche,
//             include: [Farm],
//             where: {
//               brancheId: req.session.employee.brancheBrancheId,
//             },
//           };
//           break;
//         default:
//           return { model: Branche, include: [Farm] };
//       }
//     }

//     return { model: Branche, include: [Farm] };

//     // return { model: Branche, include: [Farm] };
//   }
//   if (name == "Customer") return { model: Customer };
//   if (name == "Tahasil") return { model: Tahasil };
//   if (name == "Leadtype") return { model: Leadtype };
//   if (name == "Leadaction") return { model: Leadaction };
//   if (name == "Lead") return { model: Lead };
//   if (name == "Document") return { model: Document, model: LeadGurantorDocument };
// }

// function get_branch(whereQuery) {
//   if (whereQuery != undefined && whereQuery != "") {
//     if (whereQuery.brancheId != undefined && whereQuery.brancheId != "") {
//       var myWhere = {};
//       myWhere.brancheId = whereQuery.brancheId;
//       if (whereQuery.farmId != undefined && whereQuery.farmId != "")
//         myWhere.farmFarmId = whereQuery.farmId;
//       return [
//         {
//           model: Branche,
//           include: [Farm],
//           where: myWhere,
//         },
//       ];
//     } else {
//       var myWhere = {};
//       if (whereQuery.farmId != undefined && whereQuery.farmId != "")
//         myWhere.farmFarmId = whereQuery.farmId;
//       return [
//         {
//           model: Branche,
//           include: [Farm],
//           where: myWhere,
//         },
//       ];
//     }
//   } else
//     return [
//       {
//         model: Branche,
//         include: [Farm],
//       },
//     ];
// }

// function get_farm(whereQuery) {
//   if (whereQuery != undefined && whereQuery != "") {
//     if (whereQuery.farmId != undefined && whereQuery.farmId != "")
//       return [
//         {
//           model: Farm,
//           where: {
//             farmId: whereQuery.farmId,
//           },
//         },
//       ];
//     else
//       return [
//         {
//           model: Farm,
//         },
//       ];
//   } else
//     return [
//       {
//         model: Farm,
//       },
//     ];
// }


// exports.check_token = async (req, res, nex) => {
//   req.ShowNotification = async (title, body, token) => {
//     var options = {
//       method: 'POST',
//       url: 'https://fcm.googleapis.com/fcm/send',
//       headers:
//       {
//         authorization: 'key=AAAAhunOfGI:APA91bGYpZIYby83lrOfygnMCy-Fvm8NDLV-X_Z_G-HMjy79CNCTfpN2uU2hn73FgotGC9vV2LxdoGXKoA46wWB9oZWih1ZCFUKpPYH0PEQPv8_QxSjt9KuBH1jmcOgp_dnfCvUDxOFH',
//         'content-type': 'application/json'
//       },
//       body:
//       {
//         to: token,
//         notification:
//         {
//           title: title,
//           body: body,
//           mutable_content: true,
//           sound: 'Tri-tone'
//         },
//         // data:
//         // {
//         //   url: 'https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png',
//         //   dl: '<deeplink action on tap of notification>'
//         // }
//       },
//       json: true
//     };

//     request(options, function (error, response, body) { if (error) throw new Error(error); });
//     // console.log(body);

//   };
//   // req.get_include = async (name, where) => get_include(req, name, where);
//   if (!req.session.users) {
//     // console.log(req.headers["authorization"]);
//     const token = req.headers["authorization"]?.split(" ")[1];
//     if (!token) return res.send(responce(404));
//     jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, user) => {
//       if (err) res.send("Token not found");
//       else {
//         req.user = user;
//         req.employee = await Employee.findOne({ where: { employeeId: req.user?.employeeEmployeeId } });
//         req.get_include = async (name, where) => get_include(req, name, where)
//         nex();
//       }
//       //return res.sensdStatus(403);
//     });
//   } else {
//     req.employee = await Employee.findOne({
//       where: { employeeId: req.session.users?.employeeEmployeeId },
//     });

//     req.get_include = async (name, where) => {
//       return get_include(req, name, where);
//     };


//     nex();
//   }

//   // res.header("Access-Control-Allow-Origin", "*");
//   // res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
//   // // res.setHeader('Access-Control-Allow-Origin', '*');
//   // // res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
//   // // res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
//   // // res.setHeader('Access-Control-Allow-Credentials', true);
//   // nex();
// };
// exports.send_push_noti = async (req, res, nex) => {
//   req.ShowNotification_S = async (title, body, token) => {
//     var options = {
//       method: 'POST',
//       url: 'https://fcm.googleapis.com/fcm/send',
//       headers:
//       {
//         authorization: 'key=AAAAhunOfGI:APA91bGYpZIYby83lrOfygnMCy-Fvm8NDLV-X_Z_G-HMjy79CNCTfpN2uU2hn73FgotGC9vV2LxdoGXKoA46wWB9oZWih1ZCFUKpPYH0PEQPv8_QxSjt9KuBH1jmcOgp_dnfCvUDxOFH',
//         'content-type': 'application/json'
//       },
//       body:
//       {
//         to: token,
//         notification:
//         {
//           title: title,
//           body: body,
//           mutable_content: true,
//           sound: 'Tri-tone'
//         },
//         // data:
//         // {
//         //   url: 'https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png',
//         //   dl: '<deeplink action on tap of notification>'
//         // }
//       },
//       json: true
//     };

//     request(options, function (error, response, body) {
//       if (error) throw new Error(error);
//     });
//     // console.log(body);

//   };
//   // req.get_include = async (name, where) => get_include(req, name, where);
//   if (!req.session.users) {
//     // console.log(req.headers["authorization"]);
//     const token = req.headers["authorization"]?.split(" ")[1];
//     if (!token) return res.send(responce(404));
//     jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, user) => {
//       if (err) res.send("Token not found");
//       else {
//         req.user = user;
//         req.employee = await Employee.findOne({ where: { employeeId: req.user?.employeeEmployeeId } });
//         req.get_include = async (name, where) => get_include(req, name, where)
//         nex();
//       }
//       //return res.sensdStatus(403);
//     });
//   } else {
//     req.employee = await Employee.findOne({
//       where: { employeeId: req.session.users?.employeeEmployeeId },
//     });

//     req.get_include = async (name, where) => {
//       return get_include(req, name, where);
//     };


//     nex();
//   }

// };
