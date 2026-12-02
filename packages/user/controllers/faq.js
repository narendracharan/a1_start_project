const { error, success } = require("../../../common/apiResponse/apiResponse");
const { getText } = require("../../../common/language/lang");
const FAQ = require("../models/faq");
const { default: mongoose, Types } = require("mongoose");

exports.addFAQ = async (req, res) => {
  try {
    const { question_en,  question_ar,answer_ar, answer_en } = req.body;

    if (!question_en) {
      return res
        .status(206)
        .json(
          error(
            "Please enter the question",
            res.statusCode,
          ),
        );
    }

    if (!answer_en) {
      return res
        .status(206)
        .json(
          error(
            "Please enter the answer", 
            res.statusCode,
          ),
        );
    }
    const existQuestion = await FAQ.findOne({ answer_en: answer_en?.trim() });
    if (existQuestion) {
      return res
        .status(206)
        .json(
          error(
            "Question is already exists", 
            res.statusCode,
          ),
        );
    }

   

    await FAQ.create({
      question_en,
      question_ar,
      answer_en,
      answer_ar
    });
    return res
      .status(201)
      .json(
        success(
          "FAQ is added successfully", 
          {},
          res.statusCode,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        error("Internal Server Error",  res.statusCode),
      );
  }
};

exports.getFAQ = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.body;

    const faqs = await FAQ.aggregate([
      {
        $match: { isDeleted: false, status: true },
      },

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

    const total = faqs[0].count?.[0]?.count || 0;
    const message = total > 0 ? "Success" : "No FAQ data found";

    return res.status(200).json(
      success(
        message, 
        {
          faqs: faqs[0].data,
          page,
          pageSize,
          total,
          totalPage: Math.ceil(total / +pageSize),
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);

    return res
      .status(500)
      .json(
        error("Internal Server Error",  res.statusCode),
      );
  }
};

exports.getAdminFAQ = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, search  ,from,to} = req.body;
   
    const faqs = await FAQ.aggregate([
      {
        $match: {
          isDeleted: false,
          ...(search?.trim() && {
            $or: [
              { answer_en: { $regex: search, $options: "i" } },
        { question_en: { $regex: search?.trim(), $options: "i" } },
            ],
          }),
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
          count: [{ $count: "count" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (+page - 1) * +pageSize },
            { $limit: +pageSize },
          ],
        },
      },
    ]);

    const total = faqs[0].count?.[0]?.count || 0;
    const message = total > 0 ? "Success" : "No FAQ data found";

    return res.status(200).json(
      success(
        message, 
        {
          faqs: faqs[0].data,
          page,
          pageSize,
          total,
          totalPage: Math.ceil(total / +pageSize),
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);

    return res
      .status(500)
      .json(
        error("Internal Server Error", res.statusCode),
      );
  }
};
exports.editFAQ = async (req, res) => {
  try {
    const { question_en, question_ar, answer_en, answer_ar, id } = req.body;


    const faq = await FAQ.findById(req.params._id);
    if (!faq) {
      return res
        .status(206)
        .json(error(getText("FAQ not found", req.language), res.statusCode));
    }

    if (question_en) faq.question_en = question_en;
    if (question_ar) faq.question_ar = question_ar;
    if (answer_en) faq.answer_en = answer_en;
    if (answer_ar) faq.answer_ar = answer_ar;
    await faq.save();
    return res
      .status(201)
      .json(
        success(
          getText("FAQ edited successfully", req.language),
          {},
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

exports.deleteFAQ = async (req, res) => {
  try {
    
    const faq = await FAQ.findByIdAndUpdate(req.params._id, { isDeleted: true });
    if (!faq) {
      return res
        .status(206)
        .json(error(getText("FAQ not found", req.language), res.statusCode));
    }

    return res
      .status(200)
      .json(
        success(
          getText("FAQ deleted successfully", req.language),
          {},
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

exports.statusChangeOfFAQ = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !Types.ObjectId.isValid(id)) {
      return res
        .status(206)
        .json(
          error(getText("Valid id is required", req.language), res.statusCode),
        );
    }
    const faq = await FAQ.findById(id);
    if (!faq) {
      return res
        .status(206)
        .json(error(getText("FAQ not found", req.language), res.statusCode));
    }

    faq.status = !faq.status;
    await faq.save();
    const message = faq.status ? "Status Enabled" : "Status Disabled";
    return res
      .status(200)
      .json(success(message, { status: faq.status }, res.statusCode));
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.viewFAQ = async (req, res) => {
  try {
 
    const faq = await FAQ.findById(req.params._id);
    if (!faq) {
      return res
        .status(206)
        .json(error(getText("FAQ not found", req.language), res.statusCode));
    }

    return res
      .status(200)
      .json(
        success(getText("Success", req.language), { faq: faq }, res.statusCode),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};
