//Package :- which is used for creating API
const express = require("express");
const compression = require("compression");
const morgan = require("morgan");
const app = express();
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const routes = require("./routes/routes");
const swaggerJsdoc = require("swagger-jsdoc");

//Middleware: which will execute before getting request to server

app.use(express.json({ limit: "30mb" }));
app.use(cors());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("./public"));
app.use("/notification", routes);

//Use of morgan here below :- which is used for showing response time, status code, method
//For development only
app.use(morgan("tiny"));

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
app.get("/notification", (req, res) => {
  console.log("Welcome In Auto Star || notification service ");
  res.status(200).send("Welcome In Auto Star|| notification service ");
});

//Swagger JSDoc configuration
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Notification Service API",
      version: "1.0.0",
      description: "API documentation for Notification Service",
    },
  },
  tags: [
    {
      name: "Notification",
      description: "API operation related to Notification",
    },
  ],
  apis: ["./routes/*.js"],
};

//To set the routes for swagger
app.get("/swagger.json", (req, res) => {
  const swagger = swaggerJsdoc(options);
  res.json(swagger);
});

module.exports = app;
