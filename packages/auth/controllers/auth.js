const User=require("../../../common/models/userSchema")
const Device=require("../../../common/models/deviceSchema")
const Error=require("../../../common/models/errorSchema");
const { error, success } = require("../../../common/apiResponse/apiResponse");
const { getText } = require("../../../common/language/lang");
const { parsePhoneNumberFromString } = require("libphonenumber-js");
const crypto = require("crypto");
const moment = require("moment");
const { default: mongoose } = require("mongoose");
const fs = require("fs");
const path = require("path");
const {
  compressImage,
  uploadFileToS3,
  deleteFileWithRetry,
} = require("common/s3/s3Uploads");
const QRCode=require("qrcode")
const speakeasy=require("speakeasy")
exports.register = async (req, res) => {
  try {
    const {
      fullName,
      countryCode,
      phoneNumber,
      email,
      deviceId,
      deviceOS,
      fcmToken,
      password,
      deviceName,
      OSVersion,
      buildNumber,
      language,
    } = req.body;
    console.log(req.body);
    if (!((phoneNumber && countryCode) || email)) {
      return res
        .status(200)
        .json(
          error(getText("PROVIDE_EMAIL_PHONE", req.language), res.statusCode),
        );
    }
    if (phoneNumber) {
        if (phoneNumber && countryCode) {
      const parsedNumber = parsePhoneNumberFromString(
        `+${countryCode}${phoneNumber}`,
      );

      if (
        !parsedNumber ||
        !parsedNumber.isValid() ||
        parsedNumber.countryCallingCode !== countryCode
      ) {
        return res
          .status(206)
          .json(
            error(
              getText(
                "Phone number is not associate with country code",
                req.language,
              ),
              res.statusCode,
            ),
          );
      }
    }

    }

    if (!password) {
      return res
        .status(200)
        .json(error(getText("PROVIDE_PASSWORD", req.language), res.statusCode));
    }
    let user;
    if(email){
      const checkEmail = await User.findOne({
      email: email.toLowerCase(),
      isDeleted: false,
    }).lean();
    if (checkEmail) {
      return res
        .status(200)
        .json(error(getText("DUPLICATE_EMAIL", req.language), res.statusCode));
    }
    }
   if(countryCode && phoneNumber){
     const checkPhone = await User.findOne({
      countryCode: countryCode,
      phoneNumber: phoneNumber,
      isDeleted: false,
    });
    if (checkPhone) {
      return res
        .status(200)
        .json(error(getText("DUPLICATE_PHONE", req.language), res.statusCode));
    }
   }
    const otp = crypto.randomInt(1000, 9999);
    const expireTime = moment().add(5, "minute");
     const employeeCount = await User.findOne({role:"User"}).sort({ createdAt: -1 });
        const lastId = employeeCount?.userId ||"USER#001";
        console.log(lastId);
     const numberPart = parseInt(lastId.split("#")[1], 10) || 0;

const userId = `USER#${String(numberPart + 1).padStart(3, "0")}`;
    if (email) {
      // Email login only
      user = await User.create({
        fullName:fullName,
        email:email.toLowerCase(),
        password:password,
        otp:otp,
        role:req.role,
        expireTime:expireTime,
        userId:userId,
      })
    } else if (countryCode && phoneNumber) {
      // Phone login only if email not provided
      user = await User.create({
fullName:fullName,
phoneNumber:phoneNumber,
countryCode:countryCode,
password:password,
role:req.role,
otp:otp,
expireTime:expireTime,
userId:userId,
      })
    }
    if (deviceId) {
      let device = await Device.findOne({ user: user._id, deviceId: deviceId });
      if (device) {
        await Device.findByIdAndUpdate(device._id, {
          deviceId: deviceId,
          fcmToken: fcmToken ?? "",
          //authToken: token,
        });
      } else {
        device = await Device.create(
          {
            user: user._id,
            deviceId: deviceId,
            deviceOS: deviceOS,
            fcmToken: fcmToken ?? "",
         //   authToken: token,
            deviceName: deviceName ?? "",
            OSVersion: OSVersion ?? "",
            buildNumber: buildNumber ?? "",
            language: language ? language : "English",
          },
          { new: true },
        );
      }
      console.log(device);
      // if (device?.fcmToken) {
      //   sendNotificationUser(
      //     "LOGIN",
      //     {
      //       type: "LOGIN",
      //       id: String(user._id),
      //       name: user?.fullName,
      //     },
      //     user._id,
      //   );
      // }
    }
      const token = user.generateAuthToken();
    return res
      .status(201)
      .json(
        success(
          getText("User Created Successfully", req.language),
          {user,otp ,token},
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: "auth/login",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};



exports.login = async (req, res) => {
  try {
    const {
      countryCode,
      phoneNumber,
      email,
      deviceId,
      deviceOS,
      fcmToken,
      password,
      deviceName,
      OSVersion,
      buildNumber,
      language,
    } = req.body;
    console.log(req.body);
    if (!((phoneNumber && countryCode) || email)) {
      return res
        .status(206)
        .json(
          error(getText("PROVIDE_EMAIL_PHONE", req.language), res.statusCode),
        );
    }
    if (phoneNumber) {
        const parsedNumber = parsePhoneNumberFromString(
        `+${countryCode}${phoneNumber}`,
      );

      if (
        !parsedNumber ||
        !parsedNumber.isValid() ||
        parsedNumber.countryCallingCode !== countryCode
      ) {
        return res
          .status(206)
          .json(
            error(
              getText(
                "Phone number is not associate with country code",
                req.language,
              ),
              res.statusCode,
            ),
          );
      }
    }

    // if (!password) {
    //   return res
    //     .status(200)
    //     .json(error(getText("PROVIDE_PASSWORD", req.language), res.statusCode));
    // }
   // console.log(email.toLowerCase());
    
    let user;

    if (email) {
      // Email login only
      user = await User.findOne({ email: email.toLowerCase() ,role:req.role})
    
    } else if (countryCode && phoneNumber) {
        // const cleanNumber = phoneNumber.replace(/[\s\-()]/g, "");
      // Phone login only if email not provided
      user = await User.findOne({ countryCode, phoneNumber:phoneNumber ,role:req.role})
    }
    if (!user) {
      const msg = email
        ? "This email is not registered."
        : "Mobile number is not Registered!";
      return res.status(200).json(error(msg, res.statusCode));
    }
    console.log(user);
    if (user) {
      if (user.status === false) {
        return res
          .status(206)
          .json(
            error(getText("ACCOUNT_DISABLE", req.language), res.statusCode),
          );
      }
      if (user.isDeleted === true) {
        return res
          .status(206)
          .json(
            error(getText("ACCOUNT_DELETED", req.language), res.statusCode),
          );
      }
    }

    // .lean();

    // console.log(user);
      if (!(await user.checkUserPassword(password, user.password))) {
        return res
          .status(206)
          .json(
            error(getText("Invalid credential", req.language), res.statusCode),
          );
      }
    // if (!user.isVerified) {
    const otp = crypto.randomInt(1000, 9999);
    const expireTime = moment(new Date()).add(10, "minute");
    await User.findByIdAndUpdate(user._id, {
      otp: otp,
      expireTime: new Date(expireTime),
    });
    // return res
    //   .status(200)
    //   .json(
    //     success(
    //       getText("VERIFY_PROFILE", req.language),
    //       { isVerified: false, emailOTP, phoneOTP, user },
    //       res.statusCode,
    //     ),
    //   );
    //  }
    console.log(user._id);

    const token = user.generateAuthToken();
    console.log(token);

    if (deviceId) {
      let device = await Device.findOne({ user: user._id, deviceId: deviceId });
      if (device) {
        await Device.findByIdAndUpdate(device._id, {
          deviceId: deviceId,
          fcmToken: fcmToken ?? "",
          authToken: token,
        });
      } else {
        device = await Device.create(
          {
            user: user._id,
            deviceId: deviceId,
            deviceOS: deviceOS,
            fcmToken: fcmToken ?? "",
            authToken: token,
            deviceName: deviceName ?? "",
            OSVersion: OSVersion ?? "",
            buildNumber: buildNumber ?? "",
            language: language ? language : "English",
          },
          { new: true },
        );
      }
      console.log(device);
      // if (device?.fcmToken) {
      //   sendNotificationUser(
      //     "LOGIN",
      //     {
      //       type: "LOGIN",
      //       id: String(user._id),
      //       name: user?.fullName,
      //     },
      //     user._id,
      //   );
      // }
    }
    if(req.role==="Admin"){
       return res
      .status(201)
      .json(
        success(
          getText("Login Successfully", req.language),
          { token, user, otp },
          res.statusCode,
        ),
      );
    }
    if(req.role==="Employee"){
       return res
      .status(201)
      .json(
        success(
          getText("Login Successfully", req.language),
          { token, user, otp },
          res.statusCode,
        ),
      );
    }


    if(user.otpVerified===true){
      return res
      .status(201)
      .json(
        success(
          getText("Login Successfully", req.language),
          { token, user, otp },
          res.statusCode,
        ),
      );
    }
    return res
      .status(201)
      .json(
        success(
          getText("OTP_SENT", req.language),
          { token, user, otp },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: "auth/login",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};


exports.forgetPassword = async (req, res) => {
  try {
    const { phoneNumber, email, countryCode } = req.body;
    console.log(req.body);
    if (!((phoneNumber && countryCode) || email)) {
      return res
        .status(200)
        .json(
          error(getText("PROVIDE_EMAIL_PHONE", req.language), res.statusCode),
        );
    }
    let user;

    if (email) {
      // Email login only
      user = await User.findOne({ email: email.toLowerCase() });
    } else if (countryCode && phoneNumber) {
      // Phone login only if email not provided
      user = await User.findOne({ countryCode, phoneNumber });
    }
    console.log(user);

    if (!user) {
      const msg = email
        ? "Email is not Registered!"
        : "Mobile number is not Registered!";
      return res.status(200).json(error(msg, res.statusCode));
    }
    const otp = crypto.randomInt(1000, 9999);
    user.otp = otp;
    await user.save();
    return res.status(201).json(
      success(
        getText("OTP_SENT", req.language),
        {
          email: user.email,
          countryCode: user.countryCode,
          phoneNumber: user.phoneNumber,
          otp,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    await Error.create({
      arrError: err,
      strError: err,
      objError: err,
      route: "auth/forgetPassword",
    });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    console.log(req.body);
    const {
      otp,
      countryCode,
      phoneNumber,
      email,
      method,
      deviceId,
      deviceOS,
      fcmToken,
      deviceName,
      OSVersion,
      buildNumber,
      language,
      editProfile = false,
    } = req.body;
    console.log(req.body);

    if (!((phoneNumber && countryCode) || email)) {
      return res
        .status(200)
        .json(
          error(getText("PROVIDE_EMAIL_PHONE", req.language), res.statusCode),
        );
    }
    let user;

    if (email) {
      // Email login only
      user = await User.findOne({ email: email });
    } else if (countryCode && phoneNumber) {
     
      // Phone login only if email not provided
      user = await User.findOne({ countryCode, phoneNumber });
      console.log(user);
      
    }
    console.log(user);
if(method==="Authenticator"){
    const verified = speakeasy.totp.verify({
      secret: user.twoFASecret,
      encoding: "base32",
      token: otp,
      window: 1, // allows 30s before/after
    });

    if (!verified) {
      return res.status(400).json(
       error(getText("Invalid OTP", req.language), res.statusCode)
      );
    }

    // 5️⃣ Enable 2FA
    user.is2FAVerified = true;
  //  user.is2FAEnabled = true;
    await user.save();
      const token = user.generateAuthToken();

    return res
      .status(201)
      .json(
        success(
          getText("OTP_VERIFIED", req.language),
          { token, user: user },
          res.statusCode,
        ),
      );
}
    if (!user) {
      const msg = email
        ? "Email is not Registered!"
        : "Mobile number is not Registered!";
      return res.status(200).json(error(msg, res.statusCode));
    }
    if (otp === "") {
      return res
        .status(200)
        .json(error(getText("PROVIDE_OTP", req.language), res.statusCode));
    }
    let query = {
      isVerified: true,
      otpVerified: user.otpVerified,
    };
    if (user.otp !== +otp) {
      return res
        .status(200)
        .json(error(getText("Invalid OTP", req.language), res.statusCode));
    }
    if (user.otp === +otp) {
      query.otp = "";
      query.otpVerified = true;
    }
    // if (!(query.phoneVerified || query.emailVerified)) {
    //   return res
    //     .status(200)
    //     .json(error(getText("Invalid OTP", req.language), res.statusCode));
    // }
    const verified = await User.findByIdAndUpdate(user._id, query, {
      new: true,
    });
    const token = verified.generateAuthToken();

    return res
      .status(201)
      .json(
        success(
          getText("OTP_VERIFIED", req.language),
          { token, user: verified },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: "auth/verifyOTP",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};


exports.updatePassword = async (req, res) => {
  try {
    const { phoneNumber, countryCode, password, email } = req.body;
    console.log(req.body);
    if (!((phoneNumber && countryCode) || email)) {
      return res
        .status(200)
        .json(
          error(getText("PROVIDE_EMAIL_PHONE", req.language), res.statusCode),
        );
    }
    let user;

    if (email) {
      // Email login only
      user = await User.findOne({ email: email.toLowerCase() });
    } else if (countryCode && phoneNumber) {
     
      // Phone login only if email not provided
      user = await User.findOne({ countryCode, phoneNumber });
      console.log(user);
      
    }
    console.log(user);
    
    if (!user) {
      const msg = email
        ? getText("UNREGISTERED_EMAIL", req.language)
        : getText("UNREGISTERED_MOBILE_NUMBER", req.language);
      return res.status(200).json(error(msg, res.statusCode));
    }
    if (!password) {
      return res
        .status(200)
        .json(error(getText("PROVIDE_PASSWORD", req.language), res.statusCode));
    }
    if (await user.checkUserPassword(password, user.password)) {
      return res
        .status(200)
        .json(
          error(getText("OLD_NEW_SAME_PASSWORD", req.language), res.statusCode),
        );
    }
    user.password = password;
    await user.save();
    return res
      .status(201)
      .json(
        success(getText("PASSWORD_UPDATED", req.language), {}, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: "auth/updateUserPassword",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};



exports.getUser = async (req, res) => {
  try {
    const user = await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(req.user._id) } },
     
    ]);
    return res.status(201).json(
      success(
        "User",
        {
          user: user.length ? user[0] : null,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: "auth/getUser",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};


exports.editUserProfile = async (req, res) => {
  try {
    const {
      fullName,
      phoneNumber,
      countryCode,
      email,
      gender,
      role,
      isProfile,
      address,
      lastName,
      dateOfBirth,
      designation,
      languages,
      bankAccountDetails
    } = req.body;
    console.log(req.body);
    console.log(req.files);
    const user = await User.findById(req.user._id);
    if (email) {
      if (user.email !== email) {
        const checkEmail = await User.findOne({ email: email.toLowerCase() });
        if (checkEmail) {
          return res
            .status(206)
            .json(
              error(getText(`This email is already registered.`, req.language), res.statusCode),
            );
        }
        user.email = email;
      }
    }
    if (fullName) user.fullName = fullName;
    if (phoneNumber) {
      const parsedNumber = parsePhoneNumberFromString(
        `+${countryCode}${phoneNumber}`,
      );

      if (
        !parsedNumber ||
        !parsedNumber.isValid() ||
        parsedNumber.countryCallingCode !== countryCode
      ) {
        return res
          .status(206)
          .json(
            error(
              getText(
                "Phone number is not associate with country code",
                req.language,
              ),
              res.statusCode,
            ),
          );
      }
      if (user.phoneNumber !== phoneNumber) {
        const checkPhone = await User.findOne({
          countryCode: countryCode,
          phoneNumber: phoneNumber,
        });
        if (checkPhone) {
          return res
            .status(206)
            .json(
              error(getText("DUPLICATE_PHONE", req.language), res.statusCode),
            );
        }
      }
      user.phoneNumber = phoneNumber;
      user.countryCode = countryCode;
    }
    if (email) user.email = email.toLowerCase();
    if (address) user.address = address;
    if (bankAccountDetails) user.bankAccountDetails =JSON.parse(bankAccountDetails);
    if (gender) user.gender = gender;
     if (languages) user.languages = languages;
     if (designation) user.designation = designation;
    if (role) user.role = role;
     if (lastName) user.lastName = lastName;
     if(dateOfBirth) user.dateOfBirth=dateOfBirth
    if (isProfile) user.isProfile = isProfile;
    if (req.files?.length) {
      for (const file of req.files) {
        const originals = await compressImage(file, 1, "", 100);
        const ogImage = await uploadFileToS3({
          // eslint-disable-next-line no-undef
          Bucket: process.env.S3_BUCKET_NAME,
          Key: `Admins/${Date.now()}.webp`,
          Body: originals,
          ACL: "public-read",
          ContentType: "image/webp",
        });
        user.profileImage = ogImage.Location;
        setTimeout(async () => {
          deleteFileWithRetry(path.join("./public/", file.filename));
        }, 5000);
      }
    }
    
    await user.save();
    return res
      .status(201)
      .json(
        success(
          getText("USER_UPDATED", req.language),
          { user },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: "auth/editUserProfile",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};



exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword) {
      return res
        .status(206)
        .json(error(getText("OLD_PASSWORD", req.language), res.statusCode));
    }
    if (!newPassword) {
      return res
        .status(206)
        .json(error(getText("NEW_PASSWORD", req.language), res.statusCode));
    }
    const user = await User.findOne({
      _id: req.user._id,
      role: req.role,
    }).select("password");

    if (!user) {
      return res
        .status(404)
        .json(error(getText("INVALID_USER", req.language), res.statusCode));
    }

    if (!(await user.checkUserPassword(oldPassword, user.password))) {
      return res
        .status(206)
        .json(error(getText("INVALID_PASSWORD", req.language), res.statusCode));
    }
    if (await user.checkUserPassword(newPassword, user.password)) {
      return res
        .status(206)
        .json(
          error(
            getText("Same as old enter new password", req.language),
            res.statusCode,
          ),
        );
    }
    user.password = newPassword;
    await user.save();
    return res
      .status(200)
      .json(
        success(
          getText("Password changed successfully", req.language),
          { user },
          res.statusCode,
        ),
      );
  } catch (err) {
    // await Error.create({
    //   arrError: err,
    //   objError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });

    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.choose2FA = async (req, res) => {
  try {
    const { method } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json(
        error(
          getText("User not found", req.language),
          res.statusCode
        )
      );
    }

    // 📲 Authenticator App (Google Authenticator, Authy, etc.)
    if (method === "Authenticator") {
     // const qrCode = await QRCode.toDataURL("otpauth://totp/A1Star?secret=OJJVW5BVEEXTMMSAMVAV4KC5JFZFCQJ7");
 const secret = speakeasy.generateSecret({
        length: 20,
        name: `A1Star (${user.email})`,
      });

      // 2️⃣ Save base32 secret in DB
      user.twoFASecret = secret.base32;
      user.twoFAMethod = "Authenticator";
      user.is2FAVerified = false;
      await user.save();

      // 3️⃣ Generate QR
      const qrCode = await QRCode.toDataURL(secret.otpauth_url);
      return res.status(200).json(
        success(
          getText("Please verify code", req.language),
          {
            verifyAccount: true,
            qrCode,
            user,
          },
          res.statusCode
        )
      );
    }

    // 📩 OTP via SMS / Email
    user.otp = crypto.randomInt(1000, 9999);
  //  user.otpExpiryTime = moment().add(5, "minutes");

    await user.save();

    return res.status(200).json(
      success(
        "Please verify Code",
        { verifyAccount: true, user },
        res.statusCode
      )
    );

  } catch (err) {
    console.log(err);

    await Error.create({
      arrError: err,
      strError: err,
      objError: err,
      route: req.originalUrl,
      message: err.message,
    });

    return res.status(500).json(
      error(
        getText("Internal Server Error", req.language),
        res.statusCode
      )
    );
  }
};

exports.generate2FASecretKey = async (req, res) => {
  try {
    const secretKey = speakeasy.generateSecret({
      length: 20,
      name: "A1Star",
    });

    return res.status(200).json(
      success(
        "Success",
        { secretKey },
        res.statusCode
      )
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error("Internal Server Error", res.statusCode));
  }
};
