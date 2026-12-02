const { Schema, Types, model } = require("mongoose");

const schema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    order: {
      type: Types.ObjectId,
      ref: "Order",
      required: false,
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Successful", "Rejected"],
      default: "Pending",
    },
    role:{
      type: String,
      // //enum: ["Pending", "Successful", "Rejected"],
      // default: "",
    },
    type: {
      type: String,
      enum: ["Credit", "Debit"],
      required: true,
    },
    isReward: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
  { collection: "Wallet" },
  //{ timestamps: true, collection: "Wallet" },
);

const Wallet = model("Wallet", schema);
module.exports = Wallet;
