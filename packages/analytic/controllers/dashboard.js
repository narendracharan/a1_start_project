const User=require("../../../common/models/userSchema")
const Order=require("../../order/models/order")
const { error, success } = require("../../../common/apiResponse/apiResponse");
const { getText } = require("../../../common/language/lang");

exports.getDashboardOrder= async (req, res) => {
  try {
    const { from, to } = req.body;

    let dateFilter = {};
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.$gte = new Date(from);
      if (to) dateFilter.createdAt.$lte = new Date(to);
    }

    /** --------------------
     * Total Users
     -------------------- */
    const totalUser = await User.countDocuments({
      isDeleted: false,
      ...(dateFilter.createdAt && { createdAt: dateFilter.createdAt }),
    });

    /** --------------------
     * Total Orders
     -------------------- */
    const totalOrder = await Order.countDocuments({
      isDeleted: false,
      ...(dateFilter.createdAt && { createdAt: dateFilter.createdAt }),
    });

    /** --------------------
     * Cancelled Orders
     -------------------- */
    const cancelOrder = await Order.countDocuments({
      isDeleted: false,
      status: "Cancelled",
      ...(dateFilter.createdAt && { createdAt: dateFilter.createdAt }),
    });

    /** --------------------
     * Completed Orders
     -------------------- */
    const completeOrder = await Order.countDocuments({
      isDeleted: false,
      status: "Delivered",
      ...(dateFilter.createdAt && { createdAt: dateFilter.createdAt }),
    });
  const ActiveOrder = await Order.countDocuments({
      isDeleted: false,
      status:"Pending",
      ...(dateFilter.createdAt && { createdAt: dateFilter.createdAt }),
    });

    /** --------------------
     * Total Revenue
     -------------------- */
    const revenueAgg = await Order.aggregate([
      {
        $match: {
          isDeleted: false,
          status: "Delivered",
          ...(dateFilter.createdAt && dateFilter),
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
        },
      },
    ]);

    const totalRevenue = revenueAgg.length
      ? revenueAgg[0].totalRevenue
      : 0;

    /** --------------------
     * Response
     -------------------- */
    return res.status(200).json(
      success(
        getText("DASHBOARD_DATA", req.language),
        {
          totalUser,
          totalOrder,
          cancelOrder,
          completeOrder,
          totalRevenue,
          ActiveOrder
        },
        res.statusCode
      )
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};



exports.getWeeklyOrders = async (req, res) => {
  try {
    const { from, to } = req.body;
    let matchQuery = {
      isDeleted: false,
    };

    if (from || to) {
      matchQuery.createdAt = {};
      if (from) matchQuery.createdAt.$gte = new Date(from);
      if (to) matchQuery.createdAt.$lte = new Date(to);
    }

    const orders = await Order.aggregate([
      { $match: matchQuery },
      {
        $project: {
          dayOfWeek: { $dayOfWeek: "$createdAt" }, // 1 = Sunday, 7 = Saturday
        },
      },
      {
        $group: {
          _id: "$dayOfWeek",
          total: { $sum: 1 },
        },
      },
    ]);
 const weeklyData = {
  mon: 0,
  tue: 0,
  wed: 0,
  thu: 0,
  fri: 0,
  sat: 0,
  sun: 0,
};

const dayMap = {
  1: "sun",
  2: "mon",
  3: "tue",
  4: "wed",
  5: "thu",
  6: "fri",
  7: "sat",
};

orders.forEach((item) => {
  weeklyData[dayMap[item._id]] = item.total;
});
    return res.status(200).json(
      success(
        getText("WEEKLY_ORDER_DATA", req.language),
        { weeklyOrders: weeklyData },
        res.statusCode
      )
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};



exports.getWeeklyRevenue = async (req, res) => {
  try {
    const { from, to } = req.body;
    let matchQuery = {
      isDeleted: false,
      status: "Delivered", // Optional: only consider completed orders
    };

    if (from || to) {
      matchQuery.createdAt = {};
      if (from) matchQuery.createdAt.$gte = new Date(from);
      if (to) matchQuery.createdAt.$lte = new Date(to);
    }

    const orders = await Order.aggregate([
      { $match: matchQuery },
      {
        $project: {
          dayOfWeek: { $dayOfWeek: "$createdAt" }, // 1 = Sunday, 7 = Saturday
          amount: 1,
        },
      },
      {
        $group: {
          _id: "$dayOfWeek",
          total: { $sum: "$amount" }, // FIXED: use $amount
        },
      },
    ]);

    const weeklyData = {
      mon: 0,
      tue: 0,
      wed: 0,
      thu: 0,
      fri: 0,
      sat: 0,
      sun: 0,
    };

    const dayMap = {
      1: "sun",
      2: "mon",
      3: "tue",
      4: "wed",
      5: "thu",
      6: "fri",
      7: "sat",
    };

    orders.forEach((item) => {
      weeklyData[dayMap[item._id]] = item.total;
    });

    return res.status(200).json(
      success(
        getText("WEEKLY_ORDER_REVENUE", req.language),
        { weeklyRevenue: weeklyData },
        res.statusCode
      )
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("SERVER_ERROR", req.language), res.statusCode));
  }
};
