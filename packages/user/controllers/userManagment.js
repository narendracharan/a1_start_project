const { error, success } = require("../../../common/apiResponse/apiResponse");
const User = require("../../../common/models/userSchema");
const Error = require("../../../common/models/errorSchema");
const { getText } = require("../../../common/language/lang");
const mongoose = require("mongoose");
const { Types } = mongoose;

const {
  setNotifications,
} = require("../../notification/controller/notification");

const { parsePhoneNumberFromString } = require("libphonenumber-js");
const sendMail = require("../../notification/controller/mail");
exports.addEmployee = async (req, res) => {
  try {
    const {
      fullName,
      countryCode,
      phoneNumber,
      email,
     userName,
     lastName,
     address,
     gender,
     dateOfBirth,
     joinDate,
     branch,
     designation,
     permission,
     assignedTasks,
     employeeType,
     status,
     workLocation,
     shift,
      password,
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
    const employeeCount = await User.findOne({role:"Employee"}).sort({ createdAt: -1 });
    const lastId = employeeCount?.userId ||"EMP#001";
    console.log(lastId);

    const numberPart = parseInt(lastId.split("#")[1], 10) || 0;

const userId = `EMP#${String(numberPart + 1).padStart(3, "0")}`;
    
      // Email login only
      const employee = await User.create({
        fullName:fullName,
        email:email.toLowerCase(),
        password:password,
        phoneNumber,
        countryCode,
        role:"Employee",
        designation,
        permission,
        userName,
        lastName,
        dateOfBirth,
        joinDate,
        address,
        employeeType,
        shift,
        branch,
        workLocation,
        assignedTasks,
        status,
        gender,
        userId:userId

      })
      await sendMail(
       email.toLowerCase(),
        "AutoStar",
        "Hello Ragav",
 ` You have been assigned as an employee on our platform.
  Your credentials are as follows:
  Email: ${email.toLowerCase()}
  Password: ${password}`
      )
    return res
      .status(201)
      .json(
        success(
          getText("Employee Created Successfully", req.language),
          {employee },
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

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, search, role ,from,to} = req.body;

    if (!role) {
      return res
        .status(206)
        .json(error(getText("Role is required", req.language), res.statusCode));
    }
    const query = { isDeleted: false, role: role };
    // if (search?.trim()) {
    //   query.$or = [
    //     { fullName: { $regex: search, $options: "i" } },
    //     { email: { $regex: search, $options: "i" } },
    //   ];
    // }
    console.log(query);
    const users = await User.aggregate([
      { $match:{
        isDeleted: false,
         role: role,
          ...(search?.trim() && {
            $or: [
              { fullName: { $regex: search.trim(), $options: "i" } },
            //  { description_en: { $regex: search.trim(), $options: "i" } },
            ],
          }),
         ...((from || to) && {
        createdAt: {
          ...(from && { $gte: new Date(from) }),
          ...(to && { $lte: new Date(to) }),
        },
      }),
      } },
 {
        $lookup: {
          from: "branches",
          localField: "branch",
          foreignField: "_id",
          as: "branchData",
          pipeline:[
            {
              $project:{
                name_en:1,
                name_ar:1
              }
            }
          ]
        },
      },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (+page - 1) * +pageSize },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    const total = users?.[0].count[0]?.count || 0;
    const message = total > 0 ? "All data fetch successfully" : "No data found";
    return res.status(200).json(
      success(
        getText(message, req.language),
        {
          total,
          users: users[0].data,
          page,
          pageSize,
          totalPage: Math.ceil(total / +pageSize),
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
      route: req.originalUrl,
      message: err.message,
    });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.viewUser = async (req, res) => {
  try {
    const user = await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(req.params._id) } },

      {
        $lookup: {
          from: "branches",
          localField: "branch",
          foreignField: "_id",
          as: "branchData",
          pipeline:[
            {
              $project:{
                name_en:1,
                name_ar:1
              }
            }
          ]
        },
      },
      
    ]);

    if (!user?.[0]) {
      return res
        .status(206)
        .json(error(getText("No user found", req.language), res.statusCode));
    }

    return res
      .status(200)
      .json(
        success(
          getText("Success", req.language),
          { user: user[0] },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.error(err);
    await Error.create({
      arrError: err,
      strError: err,
      objError: err,
      route: req.originalUrl,
      message: err.message,
    });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.deleteUser = async (req, res) => {
  try {
   

    await User.findByIdAndUpdate(req.params._id, { isDeleted: true });
    return res
      .status(200)
      .json(
        success(
          getText("User deleted successfully", req.language),
          {},
          res.statusCode,
        ),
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
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.changeStatusOfUser = async (req, res) => {
  try {
   
    const user = await User.findById(req.params._id);
    if (!user) {
      return res
        .status(206)
        .json(error(getText("User not found", req.language), res.statusCode));
    }
    user.status = !user.status;
    user.save();
    const message = user.status ? "Active Account" : "Disable Account";
    return res
      .status(200)
      .json(
        success(
          getText(message, req.language),
          { status: user.status },
          res.statusCode,
        ),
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
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.editEmployee = async (req, res) => {
  try {
    const {
      fullName,
      countryCode,
      phoneNumber,
      email,
     userName,
     lastName,
     address,
     gender,
     dateOfBirth,
     joinDate,
     branch,
     designation,
     permission,
     assignedTasks,
     employeeType,
     status,
     workLocation,
     shift,
      password,
    } = req.body;
    console.log(req.body);
    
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
   const employee=await User.findById(req.params._id)
    if(fullName) employee.fullName=fullName
    if(countryCode) employee.countryCode=countryCode
    if(phoneNumber) employee.phoneNumber=phoneNumber
    if(email) employee.email=email
     if(userName) employee.userName=userName
     if(lastName) employee.lastName=lastName
    if(gender) employee.gender=gender
    if(address) employee.address=address

    if(dateOfBirth) employee.dateOfBirth=dateOfBirth
    if(joinDate) employee.joinDate=joinDate
    if(branch) employee.branch=branch
    if(designation) employee.designation=designation
if(permission) employee.permission=permission
if(assignedTasks) employee.assignedTasks=assignedTasks
if(employeeType) employee.employeeType=employeeType
if(status) employee.status=status
if(workLocation) employee.workLocation=workLocation
if(shift) employee.shift=shift
if(password) employee.password=password

await employee.save()
    return res
      .status(201)
      .json(
        success(
          getText("Employee update Successfully", req.language),
          {employee },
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



exports.getAdminBankDetails = async (req, res) => {
  try {
   
    const admin = await User.aggregate([
      {
        $match:{
          role:"Admin"
        }
      },
      {
        $project:{
          bankAccountDetails:1
        }
      }

   ] )
     
   
   
    return res
      .status(200)
      .json(
        success(
          getText("getBankDetails", req.language),
          { admin: admin[0] },
          res.statusCode,
        ),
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
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};
