const { Schema, model, Types } = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const schema = new Schema(
  {
    fullName: {
      type: String,
      required: false,
    },
     lastName: {
      type: String,
      required: false,
    },
    userName: {
      type: String,
      required: false,
    },
    userId:{
       type: String,
      required: false,
      default: "",
    },
    phoneNumber: {
      type: String,
      required: false,
    },
    countryCode: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: false,
      // unique: true,
    },
    profileImage: {
      type: String,
      required: false,
      default: "",
    },
    password: {
      type: String,
      required: false,
      // select: false,
    },
    role: {
      type: String,
      enum: ["User", "Employee", "Admin", "SubAdmin"],
      required: false,
    },
    otp: {
      type: Number,
      required: false,
    },
    expireTime: {
      type: Date,
      required: false,
    },
    otpVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: Boolean,
      required: false,
      default: true,
    },
    joinDate:{
 type:Date,
 required:false
    },
    dateOfBirth:{
    type: Date,
      required: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isProfile:{
        type: Boolean,
      default: false,
    },
    designation: {
      type: String,
      required: false,
      default: "",
    },
    branch: [
      {
        type: Types.ObjectId,
        ref: "Branch",
      },
    ],
    // isApproved: {
    //   type: String,
    //   required: false,
    //   enum: ["Pending", "Approved", "Rejected"],
    //   default: function () {
    //     return this.role === "User" ||
    //       this.role === "Admin" ||
    //       this.role === "SubAdmin"
    //       ? "Approved"
    //       : "Pending";
    //   },
    // },
      address:{
    type: String,
      required: false,
      default: "",
    },
    assignedTasks:{
       type: String,
      required: false,
      default: "",
    },
    employeeType:{
       type: String,
      required: false,
      default: "",
    },
     workLocation:{
       type: String,
      required: false,
      default: "",
    },
    gender:{
       type: String,
      required: false,
      default: "",
    },
     shift:{
       type: String,
      required: false,
      default: "",
    },
    qrCode:{
       type: String,
      required: false,
      default: "",
    },
    twoFASecret:{
       type: String,
      required: false,
      default: "",
    },
    twoFAMethod:{
       type: String,
      required: false,
      default: "",
    },
    is2FAVerified:{
       type: Boolean,
      required: false,
      default:false,
    },
    languages:{
       type: String,
       required: false,
       enum: ["English", "Arabic"],
       default: "English",
    },
    registerWithGoogle: {
      type: Boolean,
      default: false,
    },
    registerWithFacebook: {
      type: Boolean,
      default: false,
    },
    registerWithApple: {
      type: Boolean,
      default: false,
    },
      bankAccountDetails:{
      type:Object,
      required:false
    },
    permission: [
      {
        type: String,
        enum: [
          "dashboard",
          "user",
          "Employee",
          "Vehicle",
          "sub admin",
          "order",
          "banner",
          "promotion",
          "category",
          "notification",
          "transaction",
          "content",
          "help",
          "refund",
          "reports",
          "faq",
        ],
      },
    ],
  },
  { timestamps: {}, collection: "User" },
);

schema.index({ email: "text", full_name: "text", phone_number: "text" });
schema.methods.checkUserPassword = async (
  passwordFromFrontend,
  passwordFromDatabase,
) => {
  return await bcrypt.compare(passwordFromFrontend, passwordFromDatabase);
};

schema.methods.changedPasswordAfter = (JWTTimestamp) => {
  if (this.passwordChangedAt) {
    const changedTimeStamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10,
    );
    console.log(changedTimeStamp, JWTTimestamp);
    return JWTTimestamp < changedTimeStamp;
  }
  return false;
};

schema.pre("save", async function (next) {
  // console.log(this.isModified("password"));
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 7);
  next();
});

schema.methods.generateAuthToken = function () {
  const token = jwt.sign(
    { _id: this._id, role: this.role },
    // eslint-disable-next-line no-undef
    process.env.JWT_SECRET,
    { expiresIn: "90d" },
  );
  return token;
};

const User = model("User", schema);

module.exports = User;
