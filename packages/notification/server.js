global.__basedir = __dirname;
require("dotenv").config();
const app = require("./App.js");
require("common/databases/mongodb");

const port = process.env.PORT;
app.listen(port, () => {
  console.log(
    `NOTIFICATION ~ Listening on PORT :- http://localhost:${port}/notification `,
  );
});
