const Content = require("../models/content");
const { error, success } = require("common/apiResponse/apiResponse");
const { getText } = require("common/language/lang");
const { Types } = require("mongoose");

exports.addContent = async (req, res) => {
  try {
    const { title_en, contents_en, type, title_ar, contents_ar } = req.body;
    if (!type) {
      return res
        .status(201)
        .json(
          error(getText("Please provide type ", req.language), res.statusCode),
        );
    }
    const validTypes = ["About Us", "T&C", "Privacy Policy", "Contact-Us"];
    if (!validTypes.includes(type)) {
      return res
        .status(206)
        .json(error(getText("Invalid Type", req.language), res.statusCode));
    }
    if (!title_en) {
      return res
        .status(206)
        .json(
          error(getText("Please provide  title", req.language), res.statusCode),
        );
    }

    if (!contents_en) {
      return res
        .status(206)
        .json(
          error(
            getText("Please provide content", req.language),
            res.statusCode,
          ),
        );
    }
    const content = new Content({
      type: type,
      title_en: title_en,
      contents_en: contents_en,
      title_ar,
      contents_ar,
    });
    await content.save();
    res
      .status(201)
      .json(
        success(
          getText("Content Added Successfully", req.language),
          { content },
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

exports.getContent = async (req, res) => {
  try {
    const { type } = req.body;
    const validTypes = ["About Us", "T&C", "Privacy Policy", "Contact-Us"];
    if (type && !validTypes.includes(type)) {
      return res
        .status(206)
        .json(error(getText("Invalid Type", req.language), res.statusCode));
    }
    const content = await Content.find({
      ...(type ? { type } : {}),
      isDeleted: false,
    });
    res
      .status(200)
      .json(
        success(
          getText("Success", req.language),
          { content: content },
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

exports.deleteContent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id && !Types.ObjectId.isValid(id)) {
      return res
        .status(206)
        .json(error("Valid id is required", res.statusCode));
    }
    await Content.findByIdAndUpdate(id, { isDeleted: true });
    res
      .status(200)
      .json(
        success(getText("Content deleted", req.language), {}, res.statusCode),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};

exports.editContent = async (req, res) => {
  try {
    const { title_en, contents_en, contentId,title_ar, contents_ar } = req.body;
    if (!contentId && !Types.ObjectId.isValid(contentId)) {
      return res
        .status(206)
        .json(error("Valid id is required", res.statusCode));
    }
    const content = await Content.findById(contentId);
    if (!content) {
      return res
        .status(200)
        .json(
          error(getText("Content not found", req.language), res.statusCode),
        );
    }

    if (title_en) content.title_en = title_en;
    if (contents_en) content.contents_en = contents_en;
     if (title_ar) content.title_ar = title_ar;
    if (contents_ar) content.contents_en = contents_ar;
    await content.save();

    res
      .status(200)
      .json(
        success(
          getText("Content updated successfully", req.language),
          { content },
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



exports.viewContent = async (req, res) => {
  try {
    
    const content = await Content.findById(req.params._id);
    if (!content) {
      return res
        .status(200)
        .json(
          error(getText("Content not found", req.language), res.statusCode),
        );
    }

    res
      .status(200)
      .json(
        success(
          getText("Content view successfully", req.language),
          { content },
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
