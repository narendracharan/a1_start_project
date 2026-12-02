const { error } = require("../apiResponse/apiResponse");
const { getText } = require("../language/lang");
exports.authorizeRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.role)) {
      return res
        .status(403)
        .json(
          error(
            getText("Forbidden: You don't have permission", req.language),
            res.statusCode,
          ),
        );
    }
    next();
  };
};
