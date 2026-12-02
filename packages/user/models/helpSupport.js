const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    fullName: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: false,
    },
    message: {
      type: String,
      required: false,
    },
    replies: [
      {
        message: String,
        sendBy: String,
      },
    ],
    subject: {
      type: String,
      required: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Pending", "Solved"],
      default: "Pending",
    },
    role: {
      type: String,
    },
  },
  { timestamps: true, collection: "HelpSupport" },
);

const HelpSupport = mongoose.model("HelpSupport", schema);
module.exports = HelpSupport;
