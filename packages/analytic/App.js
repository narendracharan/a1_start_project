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
app.use("/analytic", routes);

//Use of morgan here below :- which is used for showing response time, status code, method( HTTP request logger middleware)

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
app.get("/analytic", (req, res) => {
  console.log("Welcome In Auto Star || analytic service ");
  res.status(200).send("Welcome In Auto Star|| analytic service ");
});

//Swagger JSDoc configuration
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Analytic Service API",
      version: "1.0.0",
      description: "API documentation for Analytic Service",
    },
  },
  tags: [
    {
      name: "Analytic",
      description: "API operation related to analytic",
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
