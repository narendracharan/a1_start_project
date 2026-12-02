const { Types, model, Schema } = require("mongoose");

const schema = new Schema(
  {
    category: {
      type: Types.ObjectId,
      required: false,
      ref: "Category",
    },
    subCategory: {
      type: Types.ObjectId,
      required: false,
      ref: "SubCategory",
    },
    name: {
      type: String,
      required: false,
      default: "",
    },
    image: {
      type: String,
      required: false,
      default: "",
    },
    status: {
      type: Boolean,
      default: true,
    },
    
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
  { collection: "Banner" },
);

const Banner = model("Banner", schema);

module.exports = Banner;
