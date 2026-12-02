const { error, success } = require("../../../common/apiResponse/apiResponse");
const { getText } = require("../../../common/language/lang");
const Carts = require("../models/carts");
const Vehicle = require("../../product/models/vehicle");
const { default: mongoose } = require("mongoose");

const User = require("../../../common/models/userSchema");
const Cart = require("../models/carts");
exports.addToCart = async (req, res) => {
  try {
    console.log(req.body);
    const { vehicle, quantity,type} = req.body;
    if (!vehicle) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_VEHICLE", req.language), res.statusCode));
    }
    if (!quantity) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_QUANTITY", req.language), res.statusCode));
    }

    const checkVehicle = await Vehicle.findById(vehicle);
    if (!checkVehicle) {
      return res
        .status(206)
        .json(error(getText("INVALID_VEHICLE", req.language), res.statusCode));
    }

    const cart = await Carts.findOne({
      user: req.user._id,
      vehicle: vehicle,
    });
    console.log(cart);

    if (cart) {
      const updated = await Carts.findByIdAndUpdate(
        cart._id,
        {
          quantity: +quantity,
          amount: +quantity * checkVehicle.price,
        },
        { new: true },
      );
      return res
        .status(200)
        .json(
          success(getText("CART_ADDED"), { cart: updated }, res.statusCode),
        );
    } else {
      let query = {
        user: req.user._id,
        vehicle: vehicle,
        type:type,
        quantity: +quantity ? +quantity : 1,
        amount: (+quantity ? +quantity : 1) * checkVehicle.price,
      };
      const newCart = await Carts.create(query);

      return res
        .status(200)
        .json(
          success(getText("CART_ADDED"), { cart: newCart }, res.statusCode),
        );
    }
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



exports.getUserCart = async (req, res) => {
  try {
    console.log(req.body);
const users=await User.findById(req.user._id).select("walletAmount")
    const cart = await Carts.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      { $sort: { createdAt: -1 } },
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
                auctionPhotos:1,
                yardPhotos:1,
                branchPhotos:1
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$vehicle",
          preserveNullAndEmptyArrays: true,
        },
      },
    //    {
    //           $lookup: {
    //             from: "User",
    //             localField: "user",
    //             foreignField: "_id",
    //             as: "user",
    //             pipeline: [
    //               {
    //                 $project: {
    //                   fullName: 1,
    //                   email: 1,
    //                   mobileNumber: 1,
    //                   walletAmount:1
    //                 },
    //               },
    //             ],
    //           },
    //         },
    //         {
    //           $unwind: {
    //             path: "$user",
    //             preserveNullAndEmptyArrays: true,
    //           },
    //         },
      {
        $group: {
           _id: "$user._id",
          user: { $first: "$user" },
          subTotal: { $sum: "$amount" },
          totalProducts: { $sum: 1 },
          vehicles: {
            $push: {
              cart_id: "$_id",
              vehicle: "$vehicle",
              quantity: "$quantity",
              amount: "$amount",
            },
          },
        },
      },
    ]);
    // if (!cart?.length) {
    //   return res
    //     .status(200)
    //     .json(
    //       success(
    //         getText("GET_CARTS", req.language),
    //         { cart: [] },
    //         res.statusCode,
    //       ),
    //     );
    // }
    return res
      .status(200)
      .json(
        success(
          getText("GET_CARTS", req.language),
          { cart: cart[0] ,
            user:users,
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
    //   route: "cart/getMyCart",
    // });
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};



exports.updateCartQuantity = async (req, res) => {
  try {
    const { cartId, vehicle, quantity } = req.body;
    console.log(req.body);
    console.log("self", req.user._id);

    const query = { user: req.user._id };
    if (cartId) query._id = cartId;
    if (vehicle) query.vehicle = vehicle;

    const cart = await Carts.findOne(query);

    console.log("cart", cart);
    if (!cart) {
      return res
        .status(206)
        .json(error(getText("Cart not found", req.language), res.statusCode));
    }

    let remaining = Infinity;
    if (deal || cart.vehicle) {
      const checkVehicle = await Vehicle.findById(vehicle || cart.vehicle);
      if (!checkVehicle) {
        return res
          .status(206)
          .json(error(getText("Deal not found", req.language), res.statusCode));
      }
    }

    const amountPerUnit = cart.amount / cart.quantity;

    if (+quantity === 0) {
      await Carts.findByIdAndDelete(cart._id);
      return res
        .status(200)
        .json(
          success(getText("Product removed from cart"), {}, res.statusCode),
        );
    }

    

    //   if (quantity > remaining) {
    //     return res
    //       .status(206)
    //       .json(
    //         error(
    //           getText(
    //             `Only ${remaining} quantity left for this deal`,
    //             req.language,
    //           ),
    //           res.statusCode,
    //         ),
    //       );
    //   }
   // }

    if (+quantity) {
      cart.quantity = +quantity;
      cart.amount = +(amountPerUnit * quantity).toFixed(2);
    }

    await cart.save();

    return res
      .status(200)
      .json(
        success(
          getText("Cart updated successfully", req.language),
          { cart },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};


exports.removeCart = async (req, res) => {
  try {
    const cart = await Cart.findByIdAndDelete(req.params._id);
 //  const cart=await Cart.findOneAndDelete({user:req.user._id,vehicle:req.params._id})
    return res
      .status(200)
      .json(
        success(
          getText("Cart deleted successfully", req.language),
          { cart },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};