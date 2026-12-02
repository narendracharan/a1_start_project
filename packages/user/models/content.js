const mongoose = require("mongoose");

const schema = mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["About Us", "T&C", "Privacy Policy", "Contact-Us"],
      required: true,
    },
    title_en: {
      type: String,
      required: true,
    },
    title_ar: {
      type: String,
    },
    contents_en: {
      type: String,
      required: true,
    },
    contents_ar: {
      type: String,
      required: false,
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
  { timestamps: true, collection: "Content" },
);

const Content = mongoose.model("content", schema);
module.exports = Content;
