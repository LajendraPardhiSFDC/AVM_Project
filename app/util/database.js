const Sequelize = require("sequelize");
// const sequelize = new Sequelize("avm_projects", "root", "", {
//   dialect: "mysql",
//   pool: {
//     max: 5,
//     min: 0,
//     idle: 10000,
//   },
//   host: "localhost",
//   timezone: "+05:30",
//   logging: false,
// });

// module.exports = sequelize;

//const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  'avm_01',     // database name
  'root',         // username
  '',     // password
  {
    host: 'localhost',
    dialect: 'mysql'
  }
);

module.exports = sequelize;


// db-initializer.js
// const mysql = require('mysql2');
// const config = {
//     host: 'localhost',
//     user: 'root',
//     password: ''
// };

// const connection = mysql.createConnection(config);

// connection.connect(err => {
//     if (err) throw err;
//     console.log("Connected to MySQL server.");

//     // Create the database if it doesn't exist
//     connection.query(`CREATE DATABASE IF NOT EXISTS \`your_database_name\`;`, (err, result) => {
//         if (err) throw err;
//         console.log("Database created or already exists.");
//         connection.end();
//     });
// });
