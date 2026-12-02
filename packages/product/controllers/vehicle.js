const { getText } = require("common/language/lang");
const Vehicle = require("../models/vehicle");
const path = require("path");
const { error, success } = require("common/apiResponse/apiResponse");
const {
  uploadFileToS3,
  compressImage,
  deleteFileWithRetry,
} = require("common/s3/s3Uploads");
const { default: mongoose } = require("mongoose");
const { log } = require("console");





exports.createVehicle = async (req, res) => {
  console.log(req.files);
  try {
    const { name_en, name_ar, price,brand,category,make,model,yearOfManufacture,color,mileage,engineType,transmission,fuelType,branch,lotNumber,vinNumber,addKey,
        exportCountry,subCategory,carCondition,seats,address
    } = req.body;
    if (!name_en) {
      return res
        .status(206)
        .json(error(getText("VEHICLE_NAME_EN", req.language), res.statusCode));
    }
    if (!name_ar) {
      return res
        .status(206)
        .json(error(getText("VEHICLE_NAME_EN", req.language), res.statusCode));
    }
      if (!price) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_PRICE", req.language), res.statusCode));
    }
    if (!brand) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_BRAND", req.language), res.statusCode));
    }
    if (!category) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_category", req.language), res.statusCode));
    }
      if (!make) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_make", req.language), res.statusCode));
    }
      if (!model) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_model", req.language), res.statusCode));
    }
      if (!yearOfManufacture) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_yearOfManufacture", req.language), res.statusCode));
    }
      if (!color) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_color", req.language), res.statusCode));
    }
     if (!mileage) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_mileage", req.language), res.statusCode));
    }
     if (!engineType) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_engineType", req.language), res.statusCode));
    }
     if (!transmission) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_transmission", req.language), res.statusCode));
    }
     if (!fuelType) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_fuelType", req.language), res.statusCode));
    }
     if (!branch) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_branch", req.language), res.statusCode));
    }
     if (!lotNumber) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_lotNumber", req.language), res.statusCode));
    }
    if (!vinNumber) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_vinNumber", req.language), res.statusCode));
    }
    let auctionPhotos=[]
       yardPhotos=[]
      branchPhotos=[]
    const verify = await Vehicle.findOne({
      name_en: name_en,
      isDeleted: false,
    });
    if (verify) {
      return res
        .status(201)
        .json(error(getText("ALREADY_EXIT", req.language), res.statusCode));
    }

   for (const file of req.files) {
      const webBuffer = await compressImage(file, 1, "", 80);
      const web = await uploadFileToS3({
        // eslint-disable-next-line no-undef
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `VEHICLE/${Date.now()}.webp`,
        Body: webBuffer,
        ACL: "public-read",
        ContentType: "image/webp",
      });
      if (file.fieldname === "auctionPhotos") auctionPhotos.push(web.Location);
      if (file.fieldname === "yardPhotos") yardPhotos.push(web.Location);
      if (file.fieldname === "branchPhotos") branchPhotos.push(web.Location);
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", file.filename));
      }, 5000);
    }
   const vehicle=await Vehicle.create({
    name_en,
    name_ar,
    price,
    brand,
    category,
    make,
    model,
    yearOfManufacture,
    color,
    mileage,
    engineType,
    transmission,
    fuelType,
    branch,
    lotNumber,
    vinNumber,
    addKey,
    auctionPhotos:auctionPhotos,
    yardPhotos:yardPhotos,
    branchPhotos:branchPhotos,
    user:req.user._id,
    exportCountry,
    carCondition,
    subCategory,
    seats,
    address
   })
    return res
      .status(200)
      .json(
        success(
          getText("VEHICLE_ADDED", req.language),
          { vehicle },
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



exports.getEmployeeVehicle = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      search,
      brand,
      category,
    } = req.body;

    const deals = await Vehicle.aggregate([
      {
        $match: {
          isDeleted: false,
         // user:new new mongoose.Types.ObjectId(req.user._id),
          ...(search?.trim() && {
            $or: [
              { name_en: { $regex: search.trim(), $options: "i" } },
              { description_en: { $regex: search.trim(), $options: "i" } },
            ],
          }),
          ...(category && { category: new mongoose.Types.ObjectId(category) }),
        
          ...(brand && {brand: brand}),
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
      {
        $unwind: { path: "$category", preserveNullAndEmptyArrays: true },
      },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (parseInt(page) - 1) * parseInt(pageSize) },
            { $limit: parseInt(pageSize) },
          ],
        },
      },
    ]);

    const total = deals[0].count?.[0]?.count || 0;

    return res.status(200).json(
      success(
        getText("Vehicle fetched successfully", req.language),
        {
          vehicle: deals[0].data,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPage: Math.ceil(total / parseInt(pageSize)),
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);

    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};


exports.viewVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params._id),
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
      {
        $unwind: "$category",
      },
    ]);
    if (!vehicle) {
      return res
        .status(206)
        .json(error(getText("Deal not found", req.language), res.statusCode));
    }

    return res
      .status(201)
      .json(
        success(
          getText("Vehicle fetched successfully", req.language),
          { vehicle },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};


exports.deleteVehicle = async (req, res) => {
  try {
    await Vehicle.findByIdAndUpdate(req.params._id, { isDeleted: true });
    return res
      .status(201)
      .json(
        success(
          getText("Vehicle deleted successfully", req.language),
          {},
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};


exports.statusChangeOfVehicle = async (req, res) => {
  try {
    
    const vehicle = await Vehicle.findOne({
      _id: req.params._id,
      isDeleted: false,
    });
    if (!vehicle) {
      return res
        .status(206)
        .json(error(getText("No vehicle found", req.language), res.statusCode));
    }
    vehicle.status = !vehicle.status;
    await vehicle.save();
    const message = vehicle.status ? "Status Enabled" : "Status Disabled";
    return res
      .status(200)
      .json(success(getText(message, req.language), { vehicle }, res.statusCode));
  } catch (err) {
    console.error(err);
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   objError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};


exports.editVehicle = async (req, res) => {
  console.log(req.files);
  try {
    let { name_en, name_ar, price,brand,category,make,model,yearOfManufacture,color,mileage,engineType,transmission,fuelType,branch,lotNumber,vinNumber,addKey,
       subCategory, exportCountry,carCondition,seats,address,removeAuctionPhotos=[],removeYardPhotos=[],removeBranchPhotos=[]
    } = req.body;
   console.log(removeAuctionPhotos);
    let auctionPhotos=[]
       yardPhotos=[]
      branchPhotos=[]
   for (const file of req.files) {
      const webBuffer = await compressImage(file, 1, "", 80);
      const web = await uploadFileToS3({
        // eslint-disable-next-line no-undef
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `VEHICLE/${Date.now()}.webp`,
        Body: webBuffer,
        ACL: "public-read",
        ContentType: "image/webp",
      });
      if (file.fieldname === "auctionPhotos") auctionPhotos.push(web.Location);
      if (file.fieldname === "yardPhotos") yardPhotos.push(web.Location);
      if (file.fieldname === "branchPhotos") branchPhotos.push(web.Location);
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", file.filename));
      }, 5000);
    }
    const vehicle=await Vehicle.findById(req.params._id)
 if (name_en) vehicle.name_en = name_en;
if (name_ar) vehicle.name_ar = name_ar;
if (price) vehicle.price = price;
if (brand) vehicle.brand = brand;
if (category) vehicle.category = category;
if (subCategory) vehicle.subCategory = subCategory;
if (make) vehicle.make = make;
if (model) vehicle.model = model;
if (yearOfManufacture) vehicle.yearOfManufacture = yearOfManufacture;
if (color) vehicle.color = color;
if (mileage) vehicle.mileage = mileage;
if (engineType) vehicle.engineType = engineType;
if (transmission) vehicle.transmission = transmission;
if (fuelType) vehicle.fuelType = fuelType;
if (branch) vehicle.branch = branch;
if (lotNumber) vehicle.lotNumber = lotNumber;
if (vinNumber) vehicle.vinNumber = vinNumber;
if (addKey) vehicle.addKey = addKey;
if (exportCountry) vehicle.exportCountry = exportCountry;
if (carCondition) vehicle.carCondition = carCondition;
if (seats) vehicle.seats = seats;
if (address) vehicle.address = address;
if(auctionPhotos.length) vehicle.auctionPhotos.push(...auctionPhotos)
if(yardPhotos.length) vehicle.yardPhotos.push(...yardPhotos)
if(branchPhotos.length) vehicle.branchPhotos.push(...branchPhotos)
  if (removeAuctionPhotos.length) {
  vehicle.auctionPhotos = vehicle.auctionPhotos.filter(
    (url) => !removeAuctionPhotos.includes(url)
  );
}

if (removeYardPhotos.length) {
  vehicle.yardPhotos = vehicle.yardPhotos.filter(
    (url) => !removeYardPhotos.includes(url)
  );
}

if (removeBranchPhotos.length) {
  vehicle.branchPhotos = vehicle.branchPhotos.filter(
    (url) => !removeBranchPhotos.includes(url)
  );
}

await vehicle.save()
    return res
      .status(200)
      .json(
        success(
          getText("EDIT_VEHICLE", req.language),
          { vehicle },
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


exports.getAdminVehicle = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      search,
      from,
      to
    } = req.body;

    const deals = await Vehicle.aggregate([
      {
        $match: {
          isDeleted: false,
          ...(search?.trim() && {
            $or: [
              { name_en: { $regex: search.trim(), $options: "i" } },
              { description_en: { $regex: search.trim(), $options: "i" } },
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
      {
        $unwind: { path: "$category", preserveNullAndEmptyArrays: true },
      },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: (parseInt(page) - 1) * parseInt(pageSize) },
            { $limit: parseInt(pageSize) },
          ],
        },
      },
    ]);

    const total = deals[0].count?.[0]?.count || 0;

    return res.status(200).json(
      success(
        getText("Vehicle fetched successfully", req.language),
        {
          vehicle: deals[0].data,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPage: Math.ceil(total / parseInt(pageSize)),
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);

    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.getUserVehicle = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      search,
      brand,
      category,
      subCategory,
      filter,
      userId
    } = req.body;
    let sortQuery = { createdAt: -1 }; // default → new arrival

    if (filter === "low_to_high") {
      sortQuery = { price: 1 };
    } else if (filter === "high_to_low") {
      sortQuery = { price: -1 };
    }

    const deals = await Vehicle.aggregate([
      {
        $match: {
          isDeleted: false,
         // user:new mongoose.Types.ObjectId(req.user._id),
          ...(search?.trim() && {
            $or: [
              { name_en: { $regex: search.trim(), $options: "i" } },
              { description_en: { $regex: search.trim(), $options: "i" } },
            ],
          }),
          ...(category && { category: new mongoose.Types.ObjectId(category) }),
           ...(subCategory && { subCategory: new mongoose.Types.ObjectId(subCategory) }),
          ...(brand && {brand: brand}),
        },
      },
        {
    $lookup: {
      from: "wishes",
      let: { carId: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$vehicle", "$$carId"] },
                { $eq: ["$user", new mongoose.Types.ObjectId(userId)] }
              ]
            }
          }
        }
      ],
      as: "favourite"
    }
  },
  {
    $addFields: {
      isFavourite: {
        $cond: {
          if: { $gt: [{ $size: "$favourite" }, 0] },
          then: true,
          else: false
        }
      }
    }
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
      {
        $unwind: { path: "$category", preserveNullAndEmptyArrays: true },
      },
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
      {
        $unwind: { path: "$subCategory", preserveNullAndEmptyArrays: true },
      },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: sortQuery }, 
            { $skip: (parseInt(page) - 1) * parseInt(pageSize) },
            { $limit: parseInt(pageSize) },
          ],
        },
      },
    ]);

    const total = deals[0].count?.[0]?.count || 0;

    return res.status(200).json(
      success(
        getText("Vehicle fetched successfully", req.language),
        {
          vehicle: deals[0].data,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPage: Math.ceil(total / parseInt(pageSize)),
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);

    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.viewUserVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params._id),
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
      {
        $unwind: "$category",
      },
    ]);
    if (!vehicle) {
      return res
        .status(206)
        .json(error(getText("Deal not found", req.language), res.statusCode));
    }

    return res
      .status(201)
      .json(
        success(
          getText("Vehicle fetched successfully", req.language),
          { vehicle },
          res.statusCode,
        ),
      );
  } catch (err) {
    console.log(err);
    
    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};



exports.getCommonVehicle = async (req, res) => {
  try {
  
    const vehicle = await Vehicle.aggregate([
      {
        $match: {
          isDeleted: false,
          user:new mongoose.Types.ObjectId(req.user._id),
      },
    }
    ]);

  
    return res.status(200).json(
      success(
        getText("Vehicle fetched successfully", req.language),
        {
          vehicle 
        },
        res.statusCode,
      ),
    );
  } catch (err) {
    console.log(err);

    // await Error.create({
    //   arrError: err,
    //   strError: err,
    //   route: req.originalUrl,
    //   message: err.message,
    // });
    return res
      .status(500)
      .json(
        error(getText("Internal Server Error", req.language), res.statusCode),
      );
  }
};
