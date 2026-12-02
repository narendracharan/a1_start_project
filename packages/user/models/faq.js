const mongoose = require("mongoose");

const schema = mongoose.Schema(
  {
    question_en: {
      type: String,
      required: true,
    },
    question_ar: {
      type: String,
    },
    answer_en: {
      type: String,
      required: true,
    },
    answer_ar: {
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
  { timestamps: true, collection: "FAQ" },
);

schema.index({ question_en: 1, question_ar: 1 });
schema.index({ createdAt: -1 });
const FAQ = mongoose.model("FAQ", schema);
module.exports = FAQ;
