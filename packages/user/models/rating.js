const { Types, model, Schema } = require("mongoose");

const schema = new Schema({
  rating: {
    type: Number,
    required: false,
    default: 0,
  },
  description: {
    type: String,
    required: false,
    default: "",
  },
  user: {
    type: Types.ObjectId,
    ref: "User",
    required: true,
  },
  deals: {
    type: Types.ObjectId,
    ref: "Deals",
    required: true,
  },
  status: {
    type: Boolean,
    default: true,
  },
},
  { timestamps: true, collection: "Rating" },
);
const Rating = model("Rating", schema);
module.exports = Rating;
