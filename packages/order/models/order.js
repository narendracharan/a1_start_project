const { Types, model, Schema } = require("mongoose");


const orderSchema = new Schema(
  {
    vehicles: [
    { 
      vehicle: {type: Types.ObjectId,
       ref: "Vehicle",
      required:true,
    },
    
       quantity: {
        type: Number,
        required: true,
        default: 1,
      },
      amount: {
        type: Number,
        default: 0,
        required: false,
      },
    }
    ],
    amount: {
      type: Number,
      default: 0,
      required: true,
    },
      offerAmount: {
      type: Number,
      default: 0,
      required: true,
    },
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      default: "Pending",
      enum: [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled",
        "Returned",
      ],
    },
    orderId: {
      type: String,
      required: true,
    },
    address: {
      type: Object,
      default: {},
    },
    shippingCharges: {
      type: Number,
      default: 0,
      required: false,
    },
    cashback: {
        type: Number,
        default: 0,
        required: false,
      },
       usedWalletAmount: {
        type: Number,
        default: 0,
        required: false,
      },
    isDeleted: {
      type: Boolean,
      required: false,
      default: false,
    },
    orderType:{
      type:String,
       required: false,
       enum:["Order","Offer"]
    },
    shipping: {
      type: Object,
      default: {},
    },
    tracking: [
      {
        status: {
          type: String,
          required: false,
        },
        message: {
          type: String,
          required: false,
        },
        date: {
          type: Date,
          required: false,
        },
      },
    ],
    name:{
      type: String,
      required: false,
      default:""
    },
    email:{
      type: String,
      required: false,
      default:""
    },
     mobileNumber:{
      type: String,
      required: false,
      default:""
    },
      notes:{
      type: String,
      required: false,
      default:""
    }
  },
  { timestamps: true },
  { collection: "Order" },
);
const Order = model("Order", orderSchema);

module.exports = Order;
