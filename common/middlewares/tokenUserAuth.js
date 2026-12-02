const jwt = require("jsonwebtoken");
const { error } = require("../apiResponse/apiResponse");
const User = require("../models/userSchema");
async function tokenUserAuth(req, res, next) {
   const role = req.header("x-user-role");
  const token = req.header("x-auth-token-user");
  if (!token)
    return res  
      .status(401)
      .json(error("Access Denied. No token provided.", res.statusCode));
  try {
    // console.log("jwt", process.env.JWT_SECRET);
    // console.log("token", token);
    // eslint-disable-next-line no-undef
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decode", decoded);
    console.log("Role", req.role);

    req.user = decoded;
    console.log("user", req.user);

    const user = await User.findOne({
      _id: req.user._id,
      role: role,
    }).lean();

    // console.log("User", req.user._id);
 //   const user = await User.findById(req.user._id);
    console.log("user", user);
    if (user?.role !== req.role) {
      return res.status(401).json(error("Invalid Role", res.statusCode));
    }
    // console.log(user);
    if (!user) {
      return res
        .status(401)
        .json(error("No token or expire token", res.statusCode));
    }
    if (!user?.status) {
      return res.status(401).json(error("Account Disabled", res.statusCode));
    }
    if (user?.isDeleted === true) {
      return res
        .status(401)
        .json(error("Your account has been deleted", res.statusCode));
    }
    next();
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error("Internal Server Time Out", res.statusCode));
  }
}

module.exports = tokenUserAuth;
