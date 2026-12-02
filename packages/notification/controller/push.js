const { error, success } = require("common/apiResponse/apiResponse");
const mongoose = require("mongoose");
const PushNotification = require("../models/push");
const Notification = require("../models/notification");
const User=require("../../../common/models/userSchema")
const { getText } = require("../../../common/language/lang");
const { Types } = require("mongoose");
const moment = require("moment");
const {
  uploadFileToS3,
  deleteFileWithRetry,
  compressImage,
} = require("common/s3/s3Uploads");
const cron = require("node-cron");
const path=require("path")
exports.addPushNotification = async (req, res) => {
  try {
    const {
      title_ar,
      title_en,
      description_en,
      description_ar,
      role,
      schedule,
      timezone,
    } = req.body;

    if (!title_en) {
      return res
        .status(206)
        .json(
          error(getText("Title is required", req.language), res.statusCode),
        );
    }

    if (!description_en) {
      return res
        .status(206)
        .json(
          error(
            getText("Description is required", req.language),
            res.statusCode,
          ),
        );
    }

    // if (
    //   role?.length &&
    //   !role.every((r) => ["User", "Seller", "Affiliate"].includes(r))
    // ) {
    //   return res
    //     .status(206)
    //     .json(
    //       error(getText("Choose a valid role", req.language), res.statusCode),
    //     );
    // }

   const image = await compressImage(req.files[0], 1, "", 80);
    // images.push(image);
    const filepath = await uploadFileToS3({
      // eslint-disable-next-line no-undef
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `Admins/${Date.now()}.webp`,
      Body: image,
      ACL: "public-read",
      ContentType: "image/webp",
    });
    let images = filepath;
    setTimeout(async () => {
      deleteFileWithRetry(path.join("./public/", req.files[0].filename));
    }, 5000);

    let scheduledDate = undefined;
    if (schedule) {
      const scheduledTime = moment(schedule, "YYYY-MM-DD HH:mm", true);
      if (!scheduledTime.isValid()) {
        return res
          .status(206)
          .json(error("Invalid schedule format", res.statusCode));
      }

      const startOfMinute = scheduledTime.clone().startOf("minute").toDate();
      const endOfMinute = scheduledTime.clone().endOf("minute").toDate();

      scheduledDate = scheduledTime.toDate();

    //   const existingPush = await PushNotification.exists({
    //     title_en: { $regex: `${title_en}`, $options: "i" },
    //     isDeleted: false,
    //     schedule: { $gte: startOfMinute, $lte: endOfMinute },
    //   });

    //   if (existingPush) {
    //     return res
    //       .status(206)
    //       .json(error(getText("Already Exist", req.language), res.statusCode));
    //   }
    }

    const newNotification = new PushNotification({
      title_ar,
      title_en,
      description_en,
      description_ar,
    //  role: role,
      url: images.Location,
      schedule: scheduledDate,
      // createdBy: "Admin",
    });

    await newNotification.save();
  

    const users = await User.find({
      // isDeleted: false,
      // status: true,
    });

     console.log("users", users);

    // if (!users.length) {
    //   return res
    //     .status(206)
    //     .json(error(getText("User not found", req.language), res.statusCode));
    // }

 const sendToUsers = async () => {
  try {
    await Promise.all(
      users.map((user) =>
        Notification.create({
          userId: user._id,
          type: "CUSTOM",
          title_en: newNotification.title_en,
          title_ar: newNotification.title_ar,
          description_ar: newNotification.description_ar,
          description_en: newNotification.description_en,
          url: newNotification.url,
        })
      )
    );

    console.log("Notifications created successfully");
  } catch (error) {
    console.error("Error creating notifications:", error);
  }
};


    // if (scheduledDate) {
    //   const cronTime = moment(scheduledDate).format("m H D M *");
    //   cron.schedule(
    //     cronTime,
    //     () => {
    //       console.log(`Running scheduled notification job at ${cronTime}`);
    //       sendToUsers();
    //     },
    //     {
    //       scheduled: true,
    //       timezone: timezone || "Asia/Kolkata",
    //     },
    //   );
    // } else {
    //   await sendToUsers();
    // }

    return res.status(201).json(
      success(getText("Notification added successfully", req.language), {
        data: newNotification,
      }),
    );
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.getNotificationList = async (req, res) => {
  try {
    const { search, page = 1, pageSize = 10 ,from,to} = req.body;

    const documents = await PushNotification.aggregate([
      {
        $match: {
          isDeleted: false,
          // createdBy: "Admin",
          ...(search?.trim()
            ? {
                $or: [
                  { title_en: { $regex: search.trim(), $options: "i" } },
                  { description_en: { $regex: search.trim(), $options: "i" } },
                ],
              }
            : {}),
             ...((from || to) && {
        createdAt: {
          ...(from && { $gte: new Date(from) }),
          ...(to && { $lte: new Date(to) }),
        },
      }),
        },
      },

      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (+page - 1) * +pageSize },
            { $limit: +pageSize },
          ],
        },
      },
    ]);

    const total = documents[0].metadata?.length
      ? documents[0].metadata[0]?.total
      : 0;
    const message = total > 0 ? "Success" : "No Data Found";

    res.status(200).json(
      success(
        getText(message, req.language),
        {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
          notifications: documents[0].data,
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.viewNotification = async (req, res) => {
  try {
   
    const notification = await PushNotification.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(req.params._id) },
      },
    ]);

    const message = notification.length ? "Success" : "No data found";
    return res
      .status(200)
      .json(
        success(
          getText(message, req.language),
          { notification: notification?.[0] },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    
    const data = await PushNotification.findByIdAndUpdate(
      { _id: req.params._id },
      { isDeleted: true },
    );
    if (!data) {
      return res
        .status(200)
        .json(
          error(
            getText("Notification not found", req.language),
            res.statusCode,
          ),
        );
    }

    return res
      .status(200)
      .json(
        success(
          getText("Notification deleted successfully", req.language),
          { data },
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
exports.statusChangeOfNotification = async (req, res) => {
  try {
  
    const data = await PushNotification.findById(req.params._id);
    if (!data) {
      return res
        .status(206)
        .json(
          error(
            getText("Notification not found", req.language),
            res.statusCode,
          ),
        );
    }

    data.status = !data.status;
    await data.save();
    const message = data.status ? "Status Enabled" : "Status Disabled";
    return res
      .status(200)
      .json(success(message, { status: data.status }, res.statusCode));
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.getUserNotification = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 ,type="All"} = req.body;
    console.log(req.user._id);
    let matchQuery = {
      userId: new mongoose.Types.ObjectId(req.user._id),
      isDeleted: false,
      status: true,
    };

    // 🔹 Filter by type
    if (type === "Read") {
      matchQuery.isRead = true;
    }

    if (type === "UnRead") {
      matchQuery.isRead = false;
    }
    const documents = await Notification.aggregate([
      {
        $match:matchQuery
      },

      {
        $facet: {
          metadata: [{ $count: "total" }],
           readCount: [
        { $match: { isRead: true } },
        { $count: "count" },
      ],

      unreadCount: [
        { $match: { isRead: false } },
        { $count: "count" },
      ],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: Number(page - 1) * Number(pageSize) },
            { $limit: Number(pageSize) },
          ],
        },
      },
    ]);

    const total = documents[0].metadata?.length
      ? documents[0].metadata[0]?.total
      : 0;
      const readCount = documents[0]?.readCount[0]?.count || 0;
const unreadCount = documents[0]?.unreadCount[0]?.count || 0;
    const message = total > 0 ? "Success" : "No Data Found";

    res.status(200).json(
      success(
        getText(message, req.language),
        {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / +pageSize),
          notifications: documents[0].data,
          unreadCount,
          readCount
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.notificationRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params._id,
      { isRead: true },
      { new: true }
    );

    return res
      .status(200)
      .json(
        success(" notification read successfully", {notification}, res.statusCode),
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
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
};


exports.editPushNotification = async (req, res) => {
  try {
    const {    title_ar,
      title_en,
      description_en,
      description_ar,
      role,
      schedule,
      timezone,} =
      req.body;

    const notification=await PushNotification.findById(req.params._id)
      if (!notification) {
      return res
        .status(206)
        .json(error("Push notification not found", res.statusCode));
    }

if(req.files){
   const image = await compressImage(req.files[0], 1, "", 80);
    // images.push(image);
    const filepath = await uploadFileToS3({
      // eslint-disable-next-line no-undef
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `Admins/${Date.now()}.webp`,
      Body: image,
      ACL: "public-read",
      ContentType: "image/webp",
    });
    notification.url=filepath.Location
    setTimeout(async () => {
      deleteFileWithRetry(path.join("./public/", req.files[0].filename));
    }, 5000);


}
   
if(title_en) notification.title_en=title_en
     
if(title_ar) notification.title_ar=title_ar
    
if(description_en) notification.description_en=description_en
 if(description_ar) notification.description_ar=description_ar
   
  if(schedule){
     const scheduledTime = moment(schedule, "YYYY-MM-DD HH:mm", true);
     notification.schedule= scheduledTime.toDate();
  }
 const notifications= await notification.save()
    return res
      .status(200)
      .json(
        success("Push notification updated successfully", {notifications}, res.statusCode),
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
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
};
