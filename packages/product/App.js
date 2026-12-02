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
const { dynamicLink } = require("./appwrite");
//For development only
app.use(morgan("tiny"));
//Middleware: which will execute before getting request to server
app.use(express.json({ limit: "30mb" }));
app.use(cors());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("./public"));
app.use("/product", routes);

//Use of morgan here below :- which is used for showing response time, status code, method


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
app.get("/product", (req, res) => {
  console.log("Welcome In Auto Star|| product service ");
  res.status(200).send("Welcome In Auto Star|| product service ");
});

// app.get("/products/:id/", async (req, res) => {
//   await dynamicLink(req, res, 1, req.params.id, req.params.code);
// });

// app.get("/apple-app-site-association", (req, res) => {
//   const filePath = path.join("./public/", "apple-app-site-association");
//   fs.readFile(filePath, "utf8", (err, data) => {
//     if (err) {
//       res.status(500).send("Error reading the file");
//       return;
//     }
//     res.header("content-type", "application/json").send(data);
//   });
// });

app.get("/.well-known/apple-app-site-association", (req, res) => {
  const filePath = path.join("./public/", "apple-app-site-association");
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      res.status(500).send("Error reading the file");
      return;
    }
    res.header("content-type", "application/json").send(data);
  });
});

//Swagger JSDoc configuration
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "product Service API",
      version: "1.0.0",
      description: "API documentation for product Service",
    },
  },
  tags: [{ name: "product", description: "API operation related to product" }],
  apis: ["./routes/*.js"],
};

//To set the routes for swagger
app.get("/swagger.json", (req, res) => {
  const swagger = swaggerJsdoc(options);
  res.json(swagger);
});

module.exports = app;
