const mongoose = require("mongoose");
require("dotenv").config();
mongoose.set("strictQuery", false);
mongoose
  // eslint-disable-next-line no-undef
  .connect("mongodb+srv://support_db_user:TYuWuDR45SQWjf3P@cluster0.3dua1hg.mongodb.net/autoStar", {
   
  })
  .then(() => console.log("connected to MongoDB database"))
  .catch((error) => {
    console.error("There is issue with database connections", error.message);
  });
