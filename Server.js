//console.log("Hello");
const express = require('express');
const app =  express();
const path = require("path");
const bodyParser = require("body-parser");
const session = require("express-session");
const dotenv = require("dotenv").config();
const cors = require('cors');
app.use(cors());
//console.log(__dirname + "/app/public/");

app.use(session({ secret: "XASDASDA" }));
app.use("/", express.static(path.join(__dirname, "/app/public")));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());


reletion = require("./app/models/db_reletion.model");
require("./app/routes/Api.routes.js")(app);
require("./app/routes/web.routes.js")(app);



const Port = process.env.PORT ||3000;

// app.get("/api/contacts", (req,res) => {
//     res.json({message: "Get All Contacts"});
// })
app.listen(Port,() => {console.log(`Server Running on Port ${Port}`);})