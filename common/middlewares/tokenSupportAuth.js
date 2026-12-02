const jwt = require("jsonwebtoken");
const { error } = require("../apiResponse/apiResponse");
const User = require("../models/userSchema");

async function tokenSupportAuth(req, res, next) {
  try {
    const role = req.header("x-user-role");
    const token = req.header("x-auth-token-user");
    const type = req.body?.type?.trim();

    console.log("middlewaresToken", token);
    console.log("type", type);

    if (!type || !["Suggestion", "Query", "UserRequest"].includes(type)) {
      return res
        .status(400)
        .json(error("Please provide valid type", res.statusCode));
    }

    if (type === "Query" && type === "UserRequest") {
      if (!token) {
        return res
          .status(401)
          .json(error("Access Denied. No token provided.", res.statusCode));
      }
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res
        .status(401)
        .json(error("Invalid or expired token", res.statusCode));
    }

    console.log("decode", decoded);
    req.user = decoded;

    const user = await User.findOne({ _id: req.user._id, role }).lean();
    if (!user) {
      return res.status(401).json(error("Token Expired", res.statusCode));
    }
    if (!user.status) {
      return res.status(403).json(error("Account Disabled", res.statusCode));
    }
    if (user.isDeleted) {
      return res
        .status(403)
        .json(error("Your account has been deleted", res.statusCode));
    }
    // }

    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

module.exports = tokenSupportAuth;
