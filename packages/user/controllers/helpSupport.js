const { error, success } = require("common/apiResponse/apiResponse");
const { getText } = require("common/language/lang");
const HelpSupport = require("../models/helpSupport");
const { mongoose, Types } = require("mongoose");
const Error = require("../../../common/models/errorSchema");
const Notification = require("../../notification/models/notification");
exports.createTicket = async (req, res) => {
  try {
    const {
      fullName,
      email,
      message,
      subject,
      phoneNumber,
      type,
      priority,
      order,
    } = req.body;

    console.log("user", req.user?._id);
    if (!fullName?.trim()) {
      return res
        .status(200)
        .json(
          error(getText("fullName is required", req.language), res.statusCode),
        );
    }
    if (!email?.trim().toLowerCase()) {
      return res
        .status(200)
        .json(
          error(getText("email is required", req.language), res.statusCode),
        );
    }

    if (!message) {
      return res
        .status(200)
        .json(
          error(getText("message is required", req.language), res.statusCode),
        );
    }
    if (!subject) {
      return res
        .status(200)
        .json(
          error(getText("subject is required", req.language), res.statusCode),
        );
    }
   

    // if (req.role === "Seller" && !order) {
    //   return res
    //     .status(206)
    //     .json(
    //       error(getText("Order id is required", req.language), res.statusCode),
    //     );
    // }

    await HelpSupport.create({
      userId: req.user?._id || null,
      fullName,
      email,
      phoneNumber,
      message: message?.trim(),
      subject,
      status:"Pending",
      role: req.role || "User",
    });

    // await Notification.create({
    //   title_en:
    //     type === "UserRequest"
    //       ? "Your request has been submitted successfully"
    //       : "Your query has been submitted successfully",
    //   title_ar:
    //     type === "UserRequest"
    //       ? "تم إرسال طلبك بنجاح"
    //       : "تم إرسال استفسارك بنجاح",
    //   userId: req.user?._id,
    //   role: req.role,
    //   type: "Supports",
    // });
    return res
      .status(201)
      .json(
        success(
          getText(`submitted successfully`, req.language),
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
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.getAllSupports = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      search,
      from,
      to
      // role,
    } = req.body;

    // const query = { isDeleted: false };

    // if (search?.trim()) {
    //   query.fullName = { $regex: search, $options: "i" };
    // }
    const tickets = await HelpSupport.aggregate([
      { $match: {
        isDeleted: false,
          $or: [
            search?.trim()
              ? { fullName: { $regex: search.trim(), $options: "i" } }
              : {},
            //status ? { status } : {}
          ],
           ...((from || to) && {
        createdAt: {
          ...(from && { $gte: new Date(from) }),
          ...(to && { $lte: new Date(to) }),
        },
      }),
      } },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (+page - 1) * +pageSize },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    const total = tickets?.[0].count?.[0]?.count || 0;
    const message = total > 0 ? "Success" : "Data not found";
    return res.status(200).json(
      success(
        message,
        {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / +pageSize),
          Tickets: tickets[0].data,
        },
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
    res.status(500).json(error("Internal Server Error", res.statusCode));
  }
};

exports.viewSupport = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !Types.ObjectId.isValid(id)) {
      return res
        .status(206)
        .json(
          error(getText("Valid id is required", req.language), res.statusCode),
        );
    }
    const ticket = await HelpSupport.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(id) },
      },
    ]);

    if (!ticket.length) {
      return res
        .status(200)
        .json(error(getText("Ticket not found", req.language), res.statusCode));
    }

    return res
      .status(200)
      .json(success("Success", { data: ticket[0] }, res.statusCode));
  } catch (err) {
    console.log(err);
    await Error.create({
      arrError: err,
      objError: err,
      strError: err,
      route: req.originalUrl,
      message: err.message,
    });

    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.getMyTicket = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.body;
    const selfUser = new mongoose.Types.ObjectId(req.user._id);

    if (!selfUser) {
      return res
        .status(206)
        .json(
          error(getText("Please login first", req.language), res.statusCode),
        );
    }

    const myTicket = await HelpSupport.aggregate([
      { $match: { userId: selfUser } },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (+page - 1) * +pageSize },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    console.log(myTicket);
    console.log("user", req.user._id);

    const total = myTicket?.[0].count?.[0]?.count || 0;
    const message = total > 0 ? "Success" : "Data not found";
    return res.status(200).json(
      success(
        message,
        {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / +pageSize),
          Tickets: myTicket[0].data,
        },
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

    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !Types.ObjectId.isValid(id)) {
      return res
        .status(206)
        .json(
          error(getText("Valid id is required", req.language), res.statusCode),
        );
    }
    const ticket = await HelpSupport.findById(id);
    if (!ticket) {
      return res
        .status(200)
        .json(error(getText("Query not found", req.language), res.statusCode));
    }

    ticket.isDeleted = true;
    await ticket.save();

    return res
      .status(200)
      .json(
        success(
          getText("Ticket deleted successfully", req.language),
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

exports.changeStatusOfTicket = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || new Types.ObjectId.isValid(id)) {
      return res
        .status(206)
        .json(
          error(getText("Valid id is required", req.language), res.statusCode),
        );
    }
    const ticket = await HelpSupport.findById(id);
    if (!ticket) {
      return res
        .status(200)
        .json(error(getText("Query not found", req.language), res.statusCode));
    }

    ticket.status = !ticket.status;
    await ticket.save();
    const message = ticket.status ? "Status Enabled" : "Status Disabled";
    res
      .status(200)
      .json(
        success(getText(message, req.language), ticket.status, res.statusCode),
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
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};
exports.replyOfTicket = async (req, res) => {
  try {
    const { id, reply } = req.body;



    if (!Array.isArray(reply) || reply.length === 0) {
      return res
        .status(206)
        .json(
          error(
            getText("Reply message is required", req.language),
            res.statusCode,
          ),
        );
    }

    const invalidMsg = reply.find((r) => !r.message || r.message.trim() === "");
    if (invalidMsg) {
      return res
        .status(400)
        .json(
          error(
            getText("Empty message is not allowed", req.language),
            res.statusCode,
          ),
        );
    }

    const ticket = await HelpSupport.findById(id);
    if (!ticket) {
      return res
        .status(404)
        .json(error(getText("Query not found", req.language), res.statusCode));
    }

    reply.forEach((r) => {
      ticket.replies.push({ message: r.message, sendBy: req.role });
    });

    if (req.role === "Admin") {
      ticket.role === "Admin";
    }
    await ticket.save();

    return res
      .status(200)
      .json(
        success(
          getText("Replied successfully", req.language),
          { ticket },
          res.statusCode,
        ),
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

exports.changeStatusOfTicketByAdmin = async (req, res) => {
  try {
    const { id, status } = req.body;
    if (!id || !Types.ObjectId.isValid(id)) {
      return res
        .status(206)
        .json(
          error(getText("Valid id is required", req.language), res.statusCode),
        );
    }
    if (!status || !["Solved"].includes(status)) {
      return res
        .status(206)
        .json(
          error(
            getText("Valid status is required", req.language),
            res.statusCode,
          ),
        );
    }
    const ticket = await HelpSupport.findById(id);
    if (!ticket) {
      return res
        .status(206)
        .json(error(getText("Query not found", req.language), res.statusCode));
    }
    ticket.status = status;
    await ticket.save();
    return res
      .status(200)
      .json(
        success(
          getText("Status changed successfully", req.language),
          ticket.status,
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
