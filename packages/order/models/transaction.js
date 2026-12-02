const { Schema, model, Types } = require("mongoose");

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
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
     orderType:{
        type: String,
      required: true,
     },
    transactionId: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: String,
    //  enum: ["E-Wallet", "Card", "Others", "COD"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Successful", "Failed", "Refund"],
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required: false,
      default: false,
    },
  },
  { timestamps: true },
  { collection: "Transaction" },
);

const Transaction = model("Transaction", schema);
module.exports = Transaction;
