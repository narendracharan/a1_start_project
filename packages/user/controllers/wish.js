const { error, success } = require("../../../common/apiResponse/apiResponse");
const { getText } = require("../../../common/language/lang");
const Wish = require("../models/wishModels");
const Vehicle = require("../../product/models/vehicle");
const { default: mongoose } = require("mongoose");

exports.addToWish = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params._id);
    if (!vehicle) {
      return res
        .status(206)
        .json(
          error(
            getText("Please provide vehicle id ", req.language),
            res.statusCode,
          ),
        );
    }
    const existingStore = await Wish.findOne({
      vehicle: req.params._id,
      user: req.user._id,
    });

    if (existingStore) {
      // If store exists, delete it
      await Wish.findByIdAndDelete({ _id: existingStore._id });
      return res
        .status(200)
        .json(
          success(
            getText("Vehicle removed from wishlist.", req.language),
            {},
            res.statusCode,
          ),
        );
    }
    const wish = await Wish.create({
      vehicle: req.params._id,
      user: req.user._id,
    });
    return res
      .status(201)
      .json(
        success(
          getText("Vehcile added in wishlist.", req.language),
          { wish },
          res.statusCode,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.getUserWish = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, } = req.body;

    const wish = await Wish.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        $lookup: {
          from: "vehicles",
          localField: "vehicle",
          foreignField: "_id",
          as: "vehicle",
          pipeline: [
            {
              $project: {
                name_en: 1,
                name_ar: 1,
                price: 1,
                brand:1,
                auctionPhotos:1
              },
            },
            // {
            //   $match: {
            //     ...(search?.trim()
            //       ? { name_en: { $regex: search?.trim(), $options: "i" } }
            //       : {}),
            //   },
            // },
          ],
        },
      },
      {
        $unwind: "$vehicle",
      },
      {
        $addFields: {
          "vehicle.isFavorite": true,
        },
      },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            {
              $sort: {
                createdAt: -1,
              },
            },
            {
              $skip: (+page - 1) * +pageSize,
            },
            {
              $limit: +pageSize,
            },
          ],
        },
      },
    ]);
    const total = wish?.[0].count?.[0]?.count || 0;
    const message = total > 0 ? "Success" : "No Item Found";
    return res.status(200).json(
      success(
        getText(message, req.language),
        {
          wish: wish?.[0]?.data || [],
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / +pageSize),
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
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
