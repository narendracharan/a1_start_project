//Package :- which is used for creating API
const express = require("express");
const compression = require("compression");
const morgan = require("morgan");
const app = express();
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const routes = require("./router/routes");
const swaggerJsdoc = require("swagger-jsdoc");

//Middleware: which will execute before getting request to server
app.use(morgan("tiny"));
app.use(express.json({ limit: "30mb" }));
app.use(cors());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("./public"));
app.use("/user", routes);
 
//Use of morgan here below :- which is used for showing response time, status code, method
//For development only
//To print all log (success and error)
app.use(
  morgan("common", {
    stream: fs.createWriteStream(path.join(__dirname, "access.log"), {
      flags: "a",
    }),
  }),
);

//To print error log
app.use(
  morgan("common", {
    skip: (req, res) => res.statusCode < 400,
    stream: fs.createWriteStream(path.join(__dirname, "error.log"), {
      flags: "a",
    }),
  }),
);

//Base route
app.get("/user", (req, res) => {
  console.log("Welcome In Auto Star|| user service ");
  res.status(200).send("Welcome In Auto Star|| user service ");
});

//Swagger JSDoc configuration
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "User Service API",
      version: "1.0.0",
      description: "API documentation for User Service",
    },
  },
  tags: [{ name: "User", description: "API operation related to Users" }],
  apis: ["./router/*.js"],
};

//To set the routes for swagger
app.get("/swagger.json", (req, res) => {
  const swagger = swaggerJsdoc(options);
  res.json(swagger);
});

module.exports = app;
