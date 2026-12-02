const mongoose = require("mongoose");
const PushNotificationSchema = new mongoose.Schema(
  {
    title_ar: {
      type: String,
      required: false,
    },
    title_en: {
      type: String,
      required: false,
    },
    description_ar: {
      type: String,
      required: false,
    },
    description_en: {
      type: String,
      required: false,
    },
    isDeleted: {
      type: Boolean,
      required: false,
      default: false,
    },
    status: {
      type: Boolean,
      required: false,
      default: true,
    },
    url: {
      type: String,
    },
    // role: [
    //   {
    //     type: String,
    //     enum: ["User", "Seller", "Affiliate"],
    //   },
    // ],

    schedule: {
      type: Date,
      default: new Date(),
    },
    // timezone: {
    //   type: String,
    // },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
  { collection: "PushNotification" },
);
const PushNotification = mongoose.model(
  "PushNotification",
  PushNotificationSchema,
);

module.exports = PushNotification;
