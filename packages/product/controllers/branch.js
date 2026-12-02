const {
  compressImage,
  uploadFileToS3,
  deleteFileWithRetry,
} = require("common/s3/s3Uploads");
const Branch = require("../models/branch");
const { error, success } = require("common/apiResponse/apiResponse");
const path = require("path");
const { getText } = require("common/language/lang");
const { default: mongoose } = require("mongoose");

exports.addBranch = async (req, res) => {
  try {
    const { name_en, name_ar, description_en, description_ar, location } =
      req.body;
    if (!name_en) {
      return res
        .status(201)
        .json(error(getText("BRANCH_NAME_EN", req.language), res.statusCode));
    }
    if (!name_ar) {
      return res
        .status(201)
        .json(error(getText("BRANCH_NAME_EN", req.language), res.statusCode));
    }
    const verify = await Branch.findOne({
      name_en: name_en,
      isDeleted: false,
    });
    if (verify) {
      return res
        .status(201)
        .json(
          error(getText("ALREADY_EXIT_BRANCH", req.language), res.statusCode),
        );
    }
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
      deleteFileWithRetry(path.join("./public/", req.files[0]?.filename));
    }, 5000);
    const branch = await Branch.create({
      name_en,
      name_ar,
      image: images.Location,
      description_ar,
      description_en,
      location,
    });
    return res
      .status(200)
      .json(
        success(
          getText("BRANCH_ADDED", req.language),
          { branch },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   // admin:admin,
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "category/addCategory",
    // });
    res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports.getBranch = async (req, res) => {
  try {
    const { search, page = 1, pageSize = 10, to,from } = req.body;
    
    const branch= await Branch.aggregate([
      {
        $match: {
          isDeleted: false,
          $or: [
            search?.trim()
              ? { name_en: { $regex: search?.trim(), $options: "i" } }
              : {},
            //status ? { status } : {}
          ],
           ...((from || to) && {
        createdAt: {
          ...(from && { $gte: new Date(from) }),
          ...(to && { $lte: new Date(to) }),
        },
      }),
        },
      },
      {
        $sort: { updatedAt: -1 },
      },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          brands: [{ $skip: +pageSize * (+page - 1) }, { $limit: +pageSize }],
        },
      },
    ]);
    const total = branch[0].metadata.length ? branch[0].metadata[0]?.total : 0;
    return res.status(200).json(
      success(
        getText("GET_BRANCH", req.language),
        {
          total,
          totalPage: Math.ceil(+total / +pageSize),
          page,
          pageSize,
          branch: branch[0].brands,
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
    res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports.viewBranch = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params._id);
    console.log(branch);
    res
      .status(200)
      .json(
        success(getText("GET_BRANCH", req.language), { branch }, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "category/viewCategories/:id",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.editBranch= async (req, res) => {
  try {
    const { name_en, name_ar, description_en, description_ar, location } =
      req.body;
    const branch = await Branch.findById(req.params?._id);
    let imagesUrl = null;

    if (req?.files.length) {
      const image = await compressImage(req.files[0]);
      // images.push(image);
      const filepath = await uploadFileToS3({
        // eslint-disable-next-line no-undef
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `branch/${Date.now()}.webp`,
        Body: image,
        ACL: "public-read",
        ContentType: "image/webp",
      });
      imagesUrl = filepath.Location;
      console.log(imagesUrl);
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", req.files[0]?.filename));
      }, 5000);
    }
    if (imagesUrl) branch.image = imagesUrl;
    if (name_en) branch.name_en = name_en;
    if (name_ar) branch.name_ar = name_ar;
    if (description_en) branch.description_en = description_en;
    if (description_ar) branch.description_ar = description_ar;
    if (location) branch.location = location;
    await branch.save();
    return res
      .status(200)
      .json(
        success(getText("EDIT_BRANCH", req.language), { branch}, res.statusCode),
      );
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "category/editCategories/:id",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.deleteBranch = async (req, res) => {
  try {
    await Branch.findByIdAndUpdate(req.params._id, { isDeleted: true });
    return res
      .status(200)
      .json(success(getText("DELETE_BRANCH", req.language), {}, res.statusCode));
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "category/deleteCategories/:id",
    // });
    res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.changeBranchStatus = async (req, res) => {
  try {
    const branch= await Branch.findById(req.params._id).select("status");
    branch.status = !branch.status;
    await branch.save();
    const msg = branch.status ? "branch Enabled" : "branch Disabled";
    return res.status(201).json(success(msg, { branch }, res.statusCode));
  } catch (err) {
    console.log(err);
    // await Error.create({
    //   arrError: err,
    //   strError: JSON.stringify(err),
    //   objError: err,
    //   route: "category/categoryStatus/:id",
    // });
    return res
      .status(500)
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.getCommonBranch = async (req, res) => {
  try {
   

    const filters = {
      isDeleted: false,
      status: true,
    };

    console.log(filters);
    
      const branch = await Branch.aggregate([
      { $match: filters },
      {
        $sort: { updatedAt: -1 },
      },
    ]);
    return res.status(200).json(
      success(
        getText("GET_BRANCH", req.language),
        {
          branch,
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
    res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};
