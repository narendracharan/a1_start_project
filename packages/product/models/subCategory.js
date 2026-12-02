const { Types, model, Schema } = require("mongoose");

const schema = new Schema(
  {
    name_en: {
      type: String,
      required: true,
    },
    name_ar: {
      type: String,
      required: true,
    },
    category: {
      type: Types.ObjectId,
      ref: "Category",
      required: false,
    },
    description_en: {
      type: String,
      required: true,
    },
    description_ar: {
      type: String,
      required: true,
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
    // isTop: {
    //   type: Boolean,
    //   default: false,
    // },
  },
  { timestamps: true },
  { collection: "SubCategory" },
);

const subCategory = model("SubCategory", schema);
module.exports = subCategory;
