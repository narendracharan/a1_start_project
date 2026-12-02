const { error } = require("../apiResponse/apiResponse");

const checkRole = async (req, res, next) => {
  const role = req.header("x-user-role");
  const language = req.header("x-auth-language");
  try {
    if (!role) {
      return res.status(401).json(error("Please Provide role", res.statusCode));
    }
    console.log("role", role,language);
    if (!["User", "Employee", "Admin","SubAdmin"].includes(role)) {
      return res.status(401).json(error("Invalid user role", res.statusCode));
    }
    if (!language) {
      return res
        .status(206)
        .json(error("Please provide language", res.statusCode));
    }
    if (!["English", "Arabic"].includes(language)) {
      return res.status(206).json(error("Invalid language", res.statusCodes));
    }
    req.language = language;
    req.role = role;
    next();
  } catch (err) {
    console.log(err);
    return res.status(500).json(error("Internal server error", res.statusCode));
  }
};

module.exports = checkRole;
