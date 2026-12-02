const { Types, model, Schema } = require("mongoose");

const schema = new Schema(
  {
    name: {
      type: String,
      required: false,
      default: "",
    },
    email: {
      type: String,
      required: false,
      default: "",
    },
    phoneNumber: {
      type: String,
      required: false,
      default: "",
    },
    defaultAddress:{
      type:Boolean,
      required:false,
    },
    address: {
      type: String,
      required: false,
      default: "",
    },
    pinCode: {
      type: String,
      required: false,
      default: "",
    },
    city: {
      type: String,
      required: false,
      default: "",
    },
    state: {
      type: String,
      required: false,
      default: "",
    },
    country: {
      type: String,
      required: false,
      default: "",
    },
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: false,
    },
    countryCode: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
  { collection: "Address" },
);

const Address = model("Address", schema);
module.exports = Address;
