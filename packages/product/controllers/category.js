const { getText } = require("common/language/lang");
const Category = require("../models/category");
const SubCategory = require("../models/subCategory");
const path = require("path");
const { error, success } = require("common/apiResponse/apiResponse");
const {
  uploadFileToS3,
  compressImage,
  deleteFileWithRetry,
} = require("common/s3/s3Uploads");
const { default: mongoose } = require("mongoose");

// Category Apies ----------------------->
exports.addCategory = async (req, res) => {
  console.log(req.files);
  try {
    const { name_en, name_ar, description_en, description_ar } = req.body;
    if (!name_en) {
      return res
        .status(201)
        .json(error(getText("CATEGORY_NAME_EN", req.language), res.statusCode));
    }
    if (!name_ar) {
      return res
        .status(201)
        .json(error(getText("CATEGORY_NAME_EN", req.language), res.statusCode));
    }
    const verify = await Category.findOne({
      name_en: name_en,
      isDeleted: false,
    });
    if (verify) {
      return res
        .status(201)
        .json(error(getText("ALREADY_EXIT", req.language), res.statusCode));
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
      deleteFileWithRetry(path.join("./public/", req.files[0].filename));
    }, 5000);
    const category = await Category.create({
      name_en,
      name_ar,
      description_en,
      description_ar,
      image: images.Location,
    });
    return res
      .status(200)
      .json(
        success(
          getText("CATEGORY_ADDED", req.language),
          { category },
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

exports.getCategories = async (req, res) => {
  try {
    const { search, page = 1, pageSize = 10, status ,from,to} = req.body;
    // if (status !== null && status !== "") {
    //   query.status = status;
    // }

    const categories = await Category.aggregate([
      {
        $match: {
          isDeleted: false,
          $or: [
            search?.trim()
              ? { name_en: { $regex: search.trim(), $options: "i" } }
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
          categories: [
            { $skip: +pageSize * (+page - 1) },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    console.log(categories[0]);
    const total = categories[0].metadata.length
      ? categories[0].metadata[0].total
      : 0;
    return res.status(200).json(
      success(
        getText("GET_CATEGORY", req.language),
        {
          total,
          totalPage: Math.ceil(+total / +pageSize),
          page,
          pageSize,
          categories: categories[0].categories,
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
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.viewCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params._id);
    console.log(category);
    res
      .status(200)
      .json(
        success(
          getText("GET_CATEGORY", req.language),
          { category },
          res.statusCode,
        ),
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

exports.editCategory = async (req, res) => {
  try {
    const { name_en, name_ar, description_ar, description_en, status } =
      req.body;
    const category = await Category.findById(req.params._id);
    var images = "";
    if (req.files?.length) {
      const image = await compressImage(req.files[0], 1, "", 80);
      // images.push(image);

      const filepath = await uploadFileToS3({
        // eslint-disable-next-line no-undef
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `Category/${Date.now()}.webp`,
        Body: image,
        ACL: "public-read",
        ContentType: "image/webp",
      });
      images = filepath.Location;
      console.log(images);
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", req.files[0]?.filename));
      }, 5000);
    }
    if (images?.trim()) category.image = images;
    if (name_en) category.name_en = name_en;
    if (name_ar) category.name_ar = name_ar;
    if (description_en) category.description_en = description_en;
    if (description_ar) category.description_ar = description_ar;
    category.status = ["true", true].includes(status) ? true : false;
    await category.save();
    return res
      .status(200)
      .json(
        success(
          getText("EDIT_CATEGORY", req.language),
          { category },
          res.statusCode,
        ),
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

exports.deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params._id, { isDeleted: true });
    return res
      .status(200)
      .json(
        success(getText("DELETE_CATEGORY", req.language), {}, res.statusCode),
      );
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

exports.changeCategoryStatus = async (req, res) => {
  try {
    const category = await Category.findById(req.params._id).select("status");
    category.status = !category.status;
    await category.save();
    const msg = category.status ? "Category Enabled" : "Category Disabled";
    return res.status(201).json(success(msg, { category }, res.statusCode));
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

///  SubCategory Apies ------------------------------->

exports.getCommonCategories = async (req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $match: {
          isDeleted: false,
        },
      },
      {
        $project: {
          name_en: 1,
          name_ar: 1,
          image:1
        },
      },
      {
        $sort: { updatedAt: -1 },
      },
    ]);

    return res.status(200).json(
      success(
        getText("GET_CATEGORY", req.language),
        {
          categories,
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
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.addSubCategory = async (req, res) => {
  console.log(req.files);
  try {
    const { name_en, name_ar, description_en, description_ar, category } =
      req.body;
    if (!name_en) {
      return res
        .status(206)
        .json(error(getText("CATEGORY_NAME_EN", req.language), res.statusCode));
    }
    if (!name_ar) {
      return res
        .status(206)
        .json(error(getText("CATEGORY_NAME_EN", req.language), res.statusCode));
    }
    if (!category) {
      return res
        .status(206)
        .json(error(getText("CATEGORY_PROVIDE", res.language), res.statusCode));
    }
    const verify = await SubCategory.findOne({
      name_en: name_en,
      isDeleted: false,
    });
    if (verify) {
      return res
        .status(201)
        .json(
          error(
            getText("ALREADY_EXIT_SUBCATEGORY", req.language),
            res.statusCode,
          ),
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
      deleteFileWithRetry(path.join("./public/", req.files[0].filename));
    }, 5000);
    const subCategory = await SubCategory.create({
      name_en,
      name_ar,
      description_en,
      description_ar,
      category,
      image: images.Location,
    });
    return res
      .status(200)
      .json(
        success(
          getText("SUBCATEGORY_ADDED", req.language),
          { subCategory },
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

exports.getSubCategories = async (req, res) => {
  try {
    const { search, page = 1, pageSize = 10, from,to } = req.body;
    // if (status !== null && status !== "") {
    //   query.status = status;
    // }

    const categories = await SubCategory.aggregate([
      {
        $match: {
          isDeleted: false,
          $or: [
            search?.trim()
              ? { name_en: { $regex: search.trim(), $options: "i" } }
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
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
          pipeline: [
            {
              $project: {
                name_en: 1,
                name_ar: 1,
              },
            },
          ],
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $sort: { updatedAt: -1 },
      },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          categories: [
            { $skip: +pageSize * (+page - 1) },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    console.log(categories[0]);
    const total = categories[0].metadata.length
      ? categories[0].metadata[0].total
      : 0;
    return res.status(200).json(
      success(
        getText("GET_CATEGORY", req.language),
        {
          total,
          totalPage: Math.ceil(+total / +pageSize),
          page,
          pageSize,
          categories: categories[0].categories,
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
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.getCommonSubCategories = async (req, res) => {
  try {
    const { category, page = 1, pageSize = 10, status } = req.body;
    // if (status !== null && status !== "") {
    //   query.status = status;
    // }

    const categories = await SubCategory.aggregate([
      {
        $match: {
          isDeleted: false,
          status: true,
          category: new mongoose.Types.ObjectId(category),
        },
      },
      {
        $sort: { updatedAt: -1 },
      },
    ]);

    return res.status(200).json(
      success(
        getText("GET_CATEGORY", req.language),
        {
          categories,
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
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};

exports.viewSubCategory = async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params._id).populate(
      "category",
    );
    res
      .status(200)
      .json(
        success(
          getText("GET_CATEGORY", req.language),
          { subCategory },
          res.statusCode,
        ),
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

exports.editSubCategory = async (req, res) => {
  try {
    const {
      name_en,
      name_ar,
      description_ar,
      description_en,
      category,
      status,
    } = req.body;

    const subCategory = await SubCategory.findById(req.params._id); // or however you're getting it

    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: "SubCategory not found",
      });
    }

    let images = null;

    if (req.files?.length) {
      const image = await compressImage(req.files[0], 1, "", 80);
      const filepath = await uploadFileToS3({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `subCategory/${Date.now()}.webp`,
        Body: image,
        ACL: "public-read",
        ContentType: "image/webp",
      });
      images = filepath.Location;

      console.log(images);

      setTimeout(() => {
        deleteFileWithRetry(path.join("./public/", req.files[0]?.filename));
      }, 5000);
    }

    if (images) subCategory.image = images;
    if (name_en) subCategory.name_en = name_en;
    if (name_ar) subCategory.name_ar = name_ar;
    if (description_en) subCategory.description_en = description_en;
    if (description_ar) subCategory.description_ar = description_ar;
    if (category) subCategory.category = category;

    subCategory.status = ["true", true].includes(status);

    await subCategory.save();

    return res
      .status(200)
      .json(
        success(
          getText("EDIT_SUB_CATEGORY", req.language),
          { subCategory },
          res.statusCode,
        ),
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

exports.deleteSubCategory = async (req, res) => {
  try {
    await SubCategory.findByIdAndUpdate(req.params._id, { isDeleted: true });
    return res
      .status(200)
      .json(
        success(
          getText("DELETE_SUB_CATEGORY", req.language),
          {},
          res.statusCode,
        ),
      );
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

exports.changeSubCategoryStatus = async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params._id).select(
      "status",
    );
    subCategory.status = !subCategory.status;
    await subCategory.save();
    const msg = subCategory.status
      ? "subCategory Enabled"
      : "subCategory Disabled";
    return res.status(201).json(success(msg, { subCategory }, res.statusCode));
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

///  User Side APies

exports.getUserHomeCategories = async (req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $match: {
          isDeleted: false,
          status: true,
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "_id",
          foreignField: "category",
          as: "subcategories",
          pipeline: [
            {
              $project: {
                name_en: 1,
                name_ar: 1,
              },
            },
          ],
        },
      },
      {
        $sort: { updatedAt: -1 },
      },
      {
        $lookup: {
          from: "deals",
          localField: "_id",
          foreignField: "category",
          as: "deal",
          pipeline: [
            {
              $match: {
                isDeleted: false,
                isApproved: "Approved",
              },
            },
          ],
        },
      },
      {
        $addFields: {
          totalDeal: {
            $size: "$deal",
          },
        },
      },
      {
        $unset: "deal",
      },

      // {
      //   $facet: {
      //     metadata: [{ $count: "total" }],
      //     categories: [
      //       { $skip: +pageSize * (+page - 1) },
      //       { $limit: +pageSize },
      //     ],
      //   },
      // },
    ]);
    // console.log(categories[0]);
    // const total = categories[0].metadata.length
    //   ? categories[0].metadata[0].total
    //   : 0;
    return res.status(200).json(
      success(
        getText("GET_CATEGORY", req.language),
        {
          // total,
          // totalPage: Math.ceil(+total / +pageSize),
          // page,
          // pageSize,
          categories,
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
      .json(error(getText("CATCH_ERROR", req.language), res.statusCode));
  }
};
