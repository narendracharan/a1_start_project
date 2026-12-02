const { Types, model, Schema } = require("mongoose");

const schema = new Schema(
  {
    vehicle: {
      type: Types.ObjectId,
      ref: "Vehicle",
      required: false,
    },
    amount: {
      type: Number,
      required: false,
      default: 0,
    },
   type:{
    type:String,
    required:false
   },
    quantity: {
      type: Number,
      required: false,
      default: 0,
    },
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  { timestamps: true },
  { collection: "Cart" },
);

const Cart = model("Cart", schema);
module.exports = Cart;
