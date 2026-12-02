const { Types, model, Schema } = require("mongoose");

const schema = new Schema({
  vehicle: {
    type: Types.ObjectId,
    ref: "Vehicle",
    required:false,
  },
  user:{
    type: Types.ObjectId,
    ref: "User",
    required:false,
  },
},
 { timestamps: true },
  { collection: "Wish" },
);

const Wish = model("Wish", schema);
module.exports = Wish;
