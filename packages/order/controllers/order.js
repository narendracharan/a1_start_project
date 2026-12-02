const { error, success } = require("../../../common/apiResponse/apiResponse");
const { getText } = require("../../../common/language/lang");
const Order = require("../models/order");
const Transaction = require("../models/transaction");
const Cart = require("../models/carts");
const Vehicle = require("../../product/models/vehicle");
const User = require("../../../common/models/userSchema");
const { default: mongoose } = require("mongoose");
const Address = require("../../user/models/address");




exports. addToOrder = async (req, res) => {
  try {
    const {
      vehicle,
      amount,
      paymentMethod,
      transactionDate,
      transactionId,
      transactionStatus,
      address,
      offerAmount,
      orderType,
      name,
      email,
      mobileNumber,
      notes,
    } = req.body;
    if (!vehicle) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_VEHICLE", req.language), res.statusCode));
    }

    
    // if (!address) {
    //   return res
    //     .status(206)
    //     .json(error(getText("PROVIDE_ADDRESS", req.language), req.statusCode));
    // }
    // if (!["COD", "E-Wallet", "Card", "Others"].includes(paymentMethod)) {
    //   return res
    //     .status(206)
    //     .json(
    //       error(
    //         getText("INVALID_PAYMENT_METHOD", req.language),
    //         res.statusCode,
    //       ),
    //     );
    // }
    // if (paymentMethod != "COD") {
    // if (!transactionDate) {
    //   return res
    //     .status(206)
    //     .json(error(getText("TRANSACTION_DATE", req.language), res.statusCode));
    // }
    // if (!transactionId) {
    //   return res
    //     .status(206)
    //     .json(error(getText("TRANSACTION_ID", req.language), res.statusCode));
    // }
    // if (!paymentMethod) {
    //   return res
    //     .status(206)
    //     .json(
    //       error(
    //         getText("PROVIDE_PAYMENT_METHOD", req.language),
    //         res.statusCode,
    //       ),
    //     );
    // }
    // if (!transactionStatus) {
    //   return res
    //     .status(206)
    //     .json(
    //       error(
    //         getText("PROVIDE_TRANSACTION_STATUS", req.language),
    //         res.statusCode,
    //       ),
    //     );
    // }
    // if (!["Successful", "Cancelled", "Pending"].includes(transactionStatus)) {
    //   return res
    //     .status(206)
    //     .json(
    //       error(
    //         getText("INVALID_TRANSACTION_STATUS", req.language),
    //         res.statusCode,
    //       ),
    //     );
    // }
    // }
    const users = await User.findById(req.user._id);
    if(address){ 
      var userAddress = await Address.findById(address)
    }
    
    const orderCount = await Order.findOne({}).sort({ createdAt: -1 });
    const lastId = orderCount?.orderId || "#001";
    console.log(lastId);

    const orderId = parseInt(lastId.slice(1)) + 1;
    console.log(orderId);
    for (const vehciles of vehicle) {
      const VehicleItem = await Vehicle.findById(vehciles.vehicle)
      await VehicleItem.save();
      await Cart.findOneAndDelete({ vehicle: VehicleItem?._id, user: req.user._id });
    }

    //}
    let query = {
      user: req.user._id,
      vehicles: vehicle,
      orderId: "#00" + orderId,
      address: {
        email: userAddress?.email ||"",
        name: userAddress?.name||"",
        phoneNumber: userAddress?.phoneNumber||"",
        countryCode: userAddress?.countryCode||"",
        city: userAddress?.city||"",
        country: userAddress?.country||"",
        pinCode: userAddress?.pinCode||"",
        address: userAddress?.address||"",
      },
      // transactionDate: transactionDate,
      // paymentMethod: paymentMethod,
      // transactionStatus:
      //   paymentMethod === "COD" ? "Pending" : transactionStatus,
      // transactionId: transactionId,
      amount: amount,
      offerAmount:offerAmount,
      orderType:orderType,
      name:name,
      email:email,
      mobileNumber:mobileNumber,
      notes:notes,
      tracking:{
        status:"Pending",
        message:"Order place",
        date:Date.now()
      }  
    }; 
    const order = await Order.create(query);
    
    //  await Transaction.create({
    //   user: req.user._id,
    //   order: order._id,
    //   orderType:orderType,
    //   amount: +amount,
    //   status: "Successful",
    //   paymentMethod: paymentMethod,
    //   transactionId: transactionId,
    // });
  
     
    // const title = "Order Placed";
    // const description = `Your order with ID ${orderId} has been successfully placed.`;
    // const data = {
    //   title_en: title,
    //   description_en: description,
    //   id: order?._id,
    //   type: "Orders",
    // };

    // setNotifications(data, req.user._id);

    // sendNotification("", data, req.user._id);

    return res
      .status(200)
      .json(
        success(
          getText("Order placed successfully", req.language),
          { order },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};



exports.getUserOrder = async (req, res) => {
  try {
    const {status}=req.body

    let matchQuery = {
      user: new mongoose.Types.ObjectId(req.user._id),
      isDeleted: false,
    };

    // Add dynamic filter only when status is provided
    if (status) {
      matchQuery.status = status;
    }
    const order = await Order.aggregate([
      {
        $match: matchQuery
      },
        {
        $match: {
          $and: [
            status ? { status: status } : {},
          ],
        },
      },
      { $unwind: "$vehicles" },
     { $unwind: "$vehicles.vehicle" },

    {
    $lookup: {
      from: "vehicles",
      localField: "vehicles.vehicle",
      foreignField: "_id",
      as: "vehicleDetails",
      pipeline: [
        {
          $project: {
            name_en: 1,
            name_ar: 1,
            price: 1,
            auctionPhotos: 1,
            yardPhotos: 1,
            branchPhotos: 1,
            color:1
          },
        },
      ],
    },
  },

  // Convert vehicleDetails array to object
  {
    $unwind: {
      path: "$vehicleDetails",
      preserveNullAndEmptyArrays: true,
    },
  },

  // Attach vehicle details inside vehicles object
  {
    $addFields: {
      "vehicles.vehicle": "$vehicleDetails",
    },
  },

  // Group back to one order
  {
    $group: {
      _id: "$_id",
      user: { $first: "$user" },
      status: { $first: "$status" },
      createdAt: { $first: "$createdAt" },
      totalAmount: { $first: "$amount" },
      offerPrice: { $first: "$offerPrice" },
      orderType:{$first: "$orderType" },
      orderId:{$first: "$orderId"},
      address:{$first: "$address"},
      tracking:{$first:"$tracking"},
      vehicles: {
        $push: {
          vehicle: "$vehicles.vehicle",
          quantity: "$vehicles.quantity",
          amount: "$vehicles.amount",
        },
      },
    },
  },

  // Sort orders
  {
    $sort: { createdAt: -1 },
  },
]);

    return res
      .status(200)
      .json(
        success(getText("GET_ORDER", req.language), { order }, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.viewUserOrder = async (req, res) => {
  try {
    const order = await Order.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params._id),
        },
      },
      { $unwind: "$vehicles" },
     { $unwind: "$vehicles.vehicle" },

    {
    $lookup: {
      from: "vehicles",
      localField: "vehicles.vehicle",
      foreignField: "_id",
      as: "vehicleDetails",
      pipeline: [
        {
          $project: {
            name_en: 1,
            name_ar: 1,
            price: 1,
            auctionPhotos: 1,
            yardPhotos: 1,
            branchPhotos: 1,
          },
        },
      ],
    },
  },

  // Convert vehicleDetails array to object
  {
    $unwind: {
      path: "$vehicleDetails",
      preserveNullAndEmptyArrays: true,
    },
  },

  // Attach vehicle details inside vehicles object
  {
    $addFields: {
      "vehicles.vehicle": "$vehicleDetails",
    },
  },

  // Group back to one order
  {
    $group: {
      _id: "$_id",
      user: { $first: "$user" },
      name:{ $first: "$name" },
      email:{ $first: "$email" },
       mobileNumber:{ $first: "$mobileNumber" },
        notes:{ $first: "$notes" },
      status: { $first: "$status" },
      createdAt: { $first: "$createdAt" },
      totalAmount: { $first: "$amount" },
      offerPrice: { $first: "$offerPrice" },
      orderType:{$first: "$orderType" },
      orderId:{$first: "$orderId"},
      address:{$first: "$address"},
      tracking:{$first:"$tracking"},
      vehicles: {
        $push: {
          vehicle: "$vehicles.vehicle",
          quantity: "$vehicles.quantity",
          amount: "$vehicles.amount",
        },
      },
    },
  },

    ]);
    return res
      .status(200)
      .json(
        success(getText("GET_ORDER", req.language), { order }, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.getAdminOrder = async (req, res) => {
  try {
    const {
      search,
      page = 1,
      pageSize = 10,
      status,
      from,
      to
    } = req.body;

   
    const order = await Order.aggregate([
      {
        $match: {
          isDeleted: false,
         ...((from || to) && {
        createdAt: {
          ...(from && { $gte: new Date(from) }),
          ...(to && { $lte: new Date(to) }),
        },
      }),
        },
      },
      {
        $lookup: {
          from: "User",
          localField: "user",
          foreignField: "_id",
          as: "user",
          pipeline: [
            {
              $project: {
                fullName: 1,
                email: 1,
                mobileNumber: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            {
              $or: [
                { "user.fullName": { $regex: search.trim(), $options: "i" } },
                { orderId: { $regex: search.trim(), $options: "i" } },
              ],
            },
            status ? { status: status } : {},
          ],
        },
      },
     

     
      {
        $facet: {
          metadata: [{ $count: "total" }],
          orders: [
            { $sort: { createdAt: -1 } },
            { $skip: +pageSize * (+page - 1) },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    const total = order[0].metadata.length ? order[0].metadata[0].total : 0;
    return res.status(200).json(
      success(
        getText("GET_ORDER", req.language),
        {
          total,
          totalPage: Math.ceil(+total / +pageSize),
          page,
          pageSize,
          order: order[0].orders,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.viewAdminOrder = async (req, res) => {
  try {
    const order = await Order.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params._id),
        },
      },
      { $unwind: "$vehicles" },
     { $unwind: "$vehicles.vehicle" },

    {
    $lookup: {
      from: "vehicles",
      localField: "vehicles.vehicle",
      foreignField: "_id",
      as: "vehicleDetails",
      pipeline: [
        {
          $project: {
            name_en: 1,
            name_ar: 1,
            price: 1,
            auctionPhotos: 1,
            yardPhotos: 1,
            branchPhotos: 1,
            category:1
          },
        },
        {
        $lookup: {
      from: "categories",
      localField: "category",
      foreignField: "_id",
      as: "category",
      pipeline:[
         {
          $project: {
            name_en: 1,
            name_ar: 1,
          }
        },
    
      ]
        }
    }
      ],
    },
  },

//   {
//   $unwind: {
//     path: "$vehicleDetails.category",
//     preserveNullAndEmptyArrays: true,
//   },
// },
//{$unwind:"$vehicleDetails.category"},
  // Convert vehicleDetails array to object
  {
    $unwind: {
      path: "$vehicleDetails",
      preserveNullAndEmptyArrays: true,
    },
  },

  // Attach vehicle details inside vehicles object
  {
    $addFields: {
      "vehicles.vehicle": "$vehicleDetails",
    },
  },

  // Group back to one order
  {
    $group: {
      _id: "$_id",
      user: { $first: "$user" },
      status: { $first: "$status" },
      createdAt: { $first: "$createdAt" },
      totalAmount: { $first: "$amount" },
      offerPrice: { $first: "$offerPrice" },
      orderType:{$first: "$orderType" },
      orderId:{$first: "$orderId"},
      address:{$first: "$address"},
      tracking:{$first:"$tracking"},
      vehicles: {
        $push: {
          vehicle: "$vehicles.vehicle",
          quantity: "$vehicles.quantity",
          amount: "$vehicles.amount",
        },
      },
    },
  },

    ]);
    return res
      .status(200)
      .json(
        success(getText("GET_ORDER", req.language), { order }, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params._id, {
      isDeleted: true,
    });
    return res
      .status(200)
      .json(
        success(getText("DELETED_ORDER", req.language), {}, res.statusCode),
      );
  } catch (err) {
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.changeOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (
      ![
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled",
        "Returned",
      ].includes(status)
    ) {
      return res
        .status(206)
        .json(
          error(getText("INVALID_ORDER_STATUS", req.language), res.statusCode),
        );
    }
    const order = await Order.findById(req.params._id);
    order.status = status;
    order.tracking.push({
        status:status,
        message:`Order ${status}`,
        date:Date.now()
      })
    await order.save();
    return res
      .status(200)
      .json(success(getText("ORDER_STATUS", req.language), {}, res.statusCode));
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", res.language), res.statusCode));
  }
};


exports.getTransaction = async (req, res) => {
  try {
    const { search, page = 1, pageSize = 10, status } = req.body;
    const transaction = await Transaction.aggregate([
      {
        $match: {
          isDeleted: false,
          ...(status?.trim() ? { status: status.trim() } : {}),
        },
      },
      {
        $lookup: {
          from: "User",
          localField: "user",
          foreignField: "_id",
          as: "user",
          pipeline: [
            {
              $project: {
                fullName: 1,
                email: 1,
                mobileNumber: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "orders",
          localField: "order",
          foreignField: "_id",
          as: "order",
          pipeline: [
            {
              $project: {
                orderId: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$order",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $or: [
            { "order.orderId": { $regex: search.trim(), $options: "i" } },
            { "user.fullName": { $regex: search.trim(), $options: "i" } },
          ],
        },
      },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          transactions: [
            { $sort: { createAt: -1 } },
            { $skip: +pageSize * (+page - 1) },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    const total = transaction[0].metadata.length
      ? transaction[0].metadata[0].total
      : 0;
    return res.status(200).json(
      success(
        getText("GET_TRANSACTION", req.language),
        {
          total,
          totalPage: Math.ceil(+total / +pageSize),
          page,
          pageSize,
          transaction: transaction[0].transactions,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};


exports.viewTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params._id),
        },
      },
      {
        $lookup: {
          from: "User",
          localField: "user",
          foreignField: "_id",
          as: "user",
          pipeline: [
            {
              $project: {
                fullName: 1,
                email: 1,
                phoneNumber: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "orders",
          localField: "order",
          foreignField: "_id",
          as: "order",
          pipeline: [
            {
              $project: {
                orderId: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$order",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);
    return res.status(200).json(
      success(
        getText("GET_TRANSACTION", req.language),
        {
          transaction,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    await Transaction.findByIdAndUpdate(req.params._id, { isDeleted: true });

    return res
      .status(200)
      .json(
        success(
          getText("DELETED_TRANSACTION", req.language),
          {},
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};