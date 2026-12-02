const mongoose = require("mongoose");
const NotificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      // required: true,
    },
    // from: {
    //   type: mongoose.Types.ObjectId,
    //   ref: "User",
    //   // required: true,
    // },
    title_en: {
      type: String,
      required: false,
    },
    description_en: {
      type: String,
      required: false,
    },
    title_ar: {
      type: String,
      required: false,
    },
    description_ar: {
      type: String,
      required: false,
    },
    type: {
      type: String,
      // required: true,
    },
    icon: {
      type: String,
      required: false,
      default: "",
    },
    id: {
      type: String,
      required: false,
    },
 isRead: {
      type: Boolean,
      default: false,
    },
    status: {
      type: Boolean,
      required: false,
      default: true,
    },

    // role: {
    //   type: String,
    //   enum: ["User", "Seller", "Affiliate"],
    // },
    // schedule: {
    //   type: Date,
    //   default: new Date(),
    // },
    // timezone: {
    //   type: String,
    // },

    url: {
      type: String,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    // createdBy: {
    //   type: String,
    //   default: "",
    // },
  },
  { timestamps: true },
  { collection: "Notification" },
);
NotificationSchema.index({ createdAt: -1 });
const Notification = mongoose.model("Notification", NotificationSchema);

module.exports = Notification;
