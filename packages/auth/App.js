//Package :- which is used for creating API
const express = require("express");
const compression = require("compression");
const morgan = require("morgan");
const app = express();
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const routes = require("./routes/routes");
const axios = require("axios");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const { swaggerServices } = require("./swaggerConfig");

//Middleware: which will execute before getting request to server

app.use(express.json({ limit: "30mb" }));
app.use(cors());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("./public"));
app.use("/auth", routes);

//Use of morgan here below :- which is used for showing response time, status code, method ( HTTP request logger middleware)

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
app.get("/auth", (req, res) => {
  console.log("Welcome In Auto Star || auth service ");
  res.status(200).send("Welcome In Auto Star || auth service ");
});

//Swagger JSDoc configuration

const getSwaggerDocs = async () => {
  const mergedDoc = {
    openapi: "3.0.0",
    info: {
      title: "Auto Star API Documentation",
      version: "1.0.0",
      description: "API documentation for all services of Auto Star",
    },
    servers: [
      {
        url: "http://ec2-3-94-242-1.compute-1.amazonaws.com:2053",
        description: "Production",
      },
    ],
    paths: {},
    components: {
      schemas: {},
      securitySchemes: {
        token: {
          type: "apiKey",
          in: "header",
          name: "x-auth-token-user",
        },
        role: {
          type: "apiKey",
          in: "header",
          name: "x-user-role",
          description: "Possible Role:- User, Employee, Admin,SubAdmin",
        },
        language: {
          type: "apiKey",
          in: "header",
          name: "x-auth-language",
          description: "Possible language:- English, Arabic",
        },
      },
    },
    security: [
      {
        token: [],
        role: [],
        language: [],
      },
    ],
    tags: [],
  };

  for (const service of swaggerServices) {
    try {
      const response = await axios.get(service.url);
      const serviceDoc = response.data;

      // Merge paths
      mergedDoc.paths = { ...mergedDoc.paths, ...serviceDoc.paths };
      mergedDoc.tags = [...mergedDoc.tags, ...serviceDoc.tags];
      // If schemas are defined, merge them as well (optional)
      if (serviceDoc.components && serviceDoc.components.schemas) {
        mergedDoc.components.schemas = {
          ...mergedDoc.components.schemas,
          ...serviceDoc.components.schemas,
        };
      }
    } catch (err) {
      console.error(err.message);
    }
  }
  return mergedDoc;
};

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Auth Service API",
      version: "1.0.0",
      description: "API documentation for Auth Service",
    },
  },
  tags: [
    {
      name: "Auth",
      description: "API operations related to authentication",
    },
  ],
  apis: ["./routes/*.js"],
};

app.use("/api-docs", swaggerUi.serve, async (req, res, next) => {
  const swaggerDocument = await getSwaggerDocs();
  swaggerUi.setup(swaggerDocument)(req, res, next);
});
//To set the routes for swagger
app.get("/swagger.json", (req, res) => {
  const swagger = swaggerJsdoc(options);
  res.json(swagger);
});

module.exports = app;
