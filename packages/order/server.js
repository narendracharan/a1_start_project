global.__basedir = __dirname;
require("dotenv").config();
const app = require("./App.js");
require("common/databases/mongodb.js");

const port = process.env.PORT;
app.listen(port, () => {
  console.log(`ORDER ~ Listening on PORT :- http://localhost:${port}/order `);
});
