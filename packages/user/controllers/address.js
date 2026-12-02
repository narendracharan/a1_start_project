const Address = require("../models/address");
const { error, success } = require("common/apiResponse/apiResponse");
const { getText } = require("common/language/lang");
const { Types, default: mongoose } = require("mongoose");




exports.addUserAddress = async (req, res) => {
  try {
    console.log(req.body);
    const {
      name,
      email,
      phoneNumber,
      city,
      country,
      pinCode,
      address,
      countryCode,
      state,
      defaultAddress
    } = req.body;
    if (!name) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_NAME", req.language), res.statusCode));
    }
    if (!email) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_EMAIL", req.language), res.statusCode));
    }

    if (!phoneNumber) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_MOBILE", req.language), res.statusCode));
    }
    if (!city) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_CITY", req.language), res.statusCode));
    }
    if (!country) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_COUNTRY", req.language), res.statusCode));
    }
    if (!pinCode) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_PINCODE", req.language), res.statusCode));
    }
    if (!countryCode) {
      return res
        .status(206)
        .json(
          error(getText("PROVIDE_COUNTRY_CODE", req.language), res.statusCode),
        );
    }

    if (!address) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_ADDRESS", req.language), res.statusCode));
    }

    let query = {
      user: req.user._id,
      name: name,
      email: email,
      phoneNumber: phoneNumber,
      pinCode: pinCode,
      country: country,
      city: city,
      address: address,
      countryCode: countryCode,
      state: state,
      defaultAddress:defaultAddress
    };
    const newAddress = await Address.create(query);
    return res
      .status(200)
      .json(
        success(
          getText("ADDRESS_ADDED"),
          { address: newAddress },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "cart/addToCart/:id",
    // });
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};



exports.getUserAddress = async (req, res) => {
  try {
    const address = await Address.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        $sort: { updatedAt: -1 },
      },
    ]);
    return res.status(200).json(
      success(
        getText("GET_ADDRESS", req.language),
        {
          // total,
          // totalPage: Math.ceil(+total / +pageSize),
          // page,
          // pageSize,
          address,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "category/getCategories",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};



exports.editUserAddress = async (req, res) => {
  try {
    console.log(req.body);
    const {
      name,
      email,
      phoneNumber,
      city,
      country,
      pinCode,
      address,
      countryCode,
      state,
      defaultAddress
    } = req.body;
    const newAddress = await Address.findById(req.params._id);
    if (name) newAddress.name = name;
    if (email) newAddress.email = email;
    if (phoneNumber) newAddress.phoneNumber = phoneNumber;
    if (countryCode) newAddress.countryCode = countryCode;
    if(defaultAddress ===false ||defaultAddress ===true) newAddress.defaultAddress = defaultAddress;
    if (city) newAddress.city = city;
    if (country) newAddress.country = country;
    if (pinCode) newAddress.pinCode = pinCode;
    if (address) newAddress.address = address;
    if (state) newAddress.state = state;
    await newAddress.save();
    return res
      .status(200)
      .json(
        success(getText("ADDRESS_UPDATED"), { newAddress }, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "cart/addToCart/:id",
    // });
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.deleteAddress= async (req, res) => {
  try {
  
    const address = await Address.findByIdAndDelete(req.params._id);
   

    return res
      .status(200)
      .json(
        success(
          getText("Address deleted successfully", req.language),
          {},
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    await Error.create({
      arrError: err,
      objError: err,
      strError: err,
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
