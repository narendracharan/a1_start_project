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
    description_ar: {
      type: String,
    },
    description_en: {
      type: String,
    },
    category: {
      type: Types.ObjectId,
      ref: "Category",
      required: false,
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
  { collection: "Brand" },
);

const Brand = model("Brand", schema);

module.exports = Brand;
