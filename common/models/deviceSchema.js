const { Schema, model, Types } = require("mongoose");
const schema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: false,
    },
    role: {
      type: String,
      required: false,
    },
    deviceId: {
      type: String,
      required: false,
      default: "",
    },
    deviceOS: {
      type: String,
      required: false,
      default: "",
    },
    fcmToken: {
      type: String,
      required: false,
      default: "",
    },
    authToken: {
      type: String,
      required: false,
      default: "",
    },
    deviceName: {
      type: String,
      required: false,
      default: "",
    },
    OSVersion: {
      type: String,
      required: false,
      default: "",
    },

    language: {
      type: String,
      required: false,
      enum: ["English", "Arabic"],
      default: "English",
    },
  },
  { timestamps: {} },
  { collection: "Device" },
);

const Device = model("Device", schema);

module.exports = Device;
