const { Schema, model, Types } = require("mongoose");
const schema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: false,
    },

    arrError: {
      type: Array,
      required: false,
      default: [],
    },
    strError: {
      type: String,
      required: false,
      default: "",
    },
    objError: {
      type: Object,
      required: false,
      default: {},
    },
    message: {
      type: String,
      required: false,
      default: "",
    },
    route: {
      type: String,
      required: false,
      default: "",
    },
    method: {
      type: String,
      required: false,
      default: "",
    },
  },
  { timestamps: {} },
  { collection: "Error" },
);

const Error = model("Error", schema);

module.exports = Error;
