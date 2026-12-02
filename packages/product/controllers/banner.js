const { error, success } = require("common/apiResponse/apiResponse");
const { getText } = require("common/language/lang");
const path = require("path");
const fs=require("fs")
const Banner = require("../models/banner.js");
const {
  compressImage,
  uploadFileToS3,
  deleteFileWithRetry,
} = require("common/s3/s3Uploads.js");

exports.addBanner = async (req, res) => {
  try {
    const { category, name ,subCategory} = req.body;
    // if (!category) {
    //   return res
    //     .status(206)
    //     .json(error(getText("CATEGORY_PROVIDE", res.language), res.statusCode));
    // }
   
    let image;
    console.log(req.files);
    

     for (const file of req.files) {
    
      if (file.fieldname === "image") {
           types=file.fieldname
        const menuBuffer = await compressImage(file, 1, "", 100);
        var images = await uploadFileToS3({
          // eslint-disable-next-line no-undef
          Bucket: process.env.S3_BUCKET_NAME,
          Key: `Banner/${Date.now()}.webp`,
          Body: menuBuffer,
          ACL: "public-read",
          ContentType: "image/webp",
        });
        image=images.Location;
      }
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", file.filename));
      }, 5000);
    }
    const banner = await Banner.create({
      category: category,
      subCategory:subCategory,
      name: name,
      image: image,
    });
    return res
      .status(200)
      .json(
        success(
          getText("BANNER_ADDED", res.language),
          { banner },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    
    return res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports. getBanner = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, search = "" } = req.body;
    const banner = await Banner.aggregate([
      {
        $match: {
          isDeleted: false,
          ...(search?.trim()
            ? { name: { $regex: search?.trim(), $options: "i" } }
            : {}),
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
        $lookup: {
          from: "subcategories",
          localField: "subCategory",
          foreignField: "_id",
          as: "subCategory",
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
      { $unwind: { path: "$subCategory", preserveNullAndEmptyArrays: true } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          banners: [
            { $sort: { createdAt: -1 } },
            { $skip: +pageSize * (+page - 1) },
            { $limit: +pageSize },
          ],
        },
      },
    ]);
    const total = banner[0].metadata.length ? banner[0].metadata[0].total : 0;
    return res.status(200).json(
      success(
        getText("GET_BANNER", req.language),
        {
          total,
          totalPage: Math.ceil(+total / +pageSize),
          page,
          pageSize,
          banner: banner[0].banners,
        },
        req.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports.editBanner = async (req, res) => {
  try {
    const { category, name, type,subCategory } = req.body;
    let image = "";
    const images = await compressImage(req.files[0], 1, "", 100);
    // images.push(image);
    if (req.files.length) {
      const filepath = await uploadFileToS3({
        // eslint-disable-next-line no-undef
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `Admins/${Date.now()}.webp`,
        Body: images,
        ACL: "public-read",
        ContentType: "image/webp",
      });
      image = filepath;
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", req.files[0].filename));
      }, 5000);
    }

    const banner = await Banner.findById(req.params._id);
    if (category) banner.category = category;
    if (name) banner.name = name;
    if (type) banner.type = type;
     if (subCategory) banner.subCategory = subCategory;
    if (type) banner.type = type;
    if (req.files.length) banner.image = image.Location;
    await banner.save();
    return res
      .status(200)
      .json(
        success(
          getText("BANNER_UPDATED", req.language),
          { banner },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};
exports.viewBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params._id).populate("category");
    return res
      .status(200)
      .json(
        success(
          getText("GET_BANNER", req.language),
          { banner },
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
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports.deleteBanner = async (req, res) => {
  try {
    await Banner.findByIdAndUpdate(req.params._id, { isDeleted: true });
    return res
      .status(200)
      .json(
        success(getText("DELETE_BANNER", req.language), {}, res.statusCode),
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
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports.getUserBanner = async (req, res) => {
  try {
    console.log("data",req.language);
    
    // const { page = 1, pageSize = 10 } = req.body;
    const banner = await Banner.aggregate([
      {
        $match: {
          isDeleted: false,
          status:true
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
    ]);
     console.log("data",req.language);
    return res.status(200).json(
      success(
        getText("GET_BANNER", req.language),
        {
          banner,
        },
        req.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json(error(getText("INTERNAL_SERVER", req.language), res.statusCode));
  }
};

exports.changeBannerStatus = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params._id).select("status");
    banner.status = !banner.status;
    await banner.save();
    const msg = banner.status ? "Banner Enabled" : "Banner Disabled";
    return res.status(201).json(success(msg, { banner }, res.statusCode));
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
