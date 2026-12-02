const { getText } = require("common/language/lang");
const Vehicle = require("../models/vehicle");
const Reports=require("../models/reports")
const path = require("path");
const { error, success } = require("common/apiResponse/apiResponse");
const {
  uploadFileToS3,
  compressImage,
  deleteFileWithRetry,
} = require("common/s3/s3Uploads");
const { default: mongoose } = require("mongoose");
const sfs = require("fs");


exports.addReports = async (req, res) => {
  console.log(req.files);
  try {
    const {vehicle,carCondition,vehicleCondition,exteriorComponents,interiorComponents,mechanicalSystem,electricalSystem,inspectionSystem} = req.body;
  
    if (!vehicle) {
      return res
        .status(206)
        .json(error(getText("PROVIDE_vehicle_Id", req.language), res.statusCode));
    }
    let reportsPdf=""

   for (const file of req.files) {
      //const webBuffer = await compressImage(file, 1, "", 80);
     const documents = await uploadFileToS3({
          // eslint-disable-next-line no-undef
          Bucket: process.env.S3_BUCKET_NAME,
          Key: `Document/${Date.now()}.pdf`,
          Body: sfs.readFileSync(file.path),
          ACL: "public-read",
          ContentType: "application/pdf",
        });
        reportsPdf = documents.Location;
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", file.filename));
      }, 5000);
    }
   const reports=await Reports.create({
   vehicle,
   exteriorComponents:JSON.parse(exteriorComponents),
   inspectionSystem:JSON.parse(inspectionSystem),
   interiorComponents:JSON.parse(interiorComponents),
   mechanicalSystem:JSON.parse(mechanicalSystem),
   reportPdf:reportsPdf,
   vehicleCondition,
   carCondition:carCondition,
   electricalSystem:JSON.parse(electricalSystem),
   user:req.user._id
   })
    return res
      .status(200)
      .json(
        success(
          getText("REPORTS_ADDED", req.language),
          { reports },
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



exports.getReportsByVehicle = async (req, res) => {
  try {
  
   const reports=await Reports.findOne({vehicle:req.params._id})
    return res
      .status(200)
      .json(
        success(
          getText("REPORTS_List", req.language),
          { reports },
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


exports.viewReports = async (req, res) => {
  try {
    const reports = await Reports.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params._id),
        },
      },
      {
        $lookup: {
          from: "vehicles",
          localField: "vehicle",
          foreignField: "_id",
          as: "vehicle",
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
        $unwind: "$vehicle",
      },
    ]);
    if (!reports) {
      return res
        .status(206)
        .json(error(getText("Reports not found", req.language), res.statusCode));
    }

    return res
      .status(201)
      .json(
        success(
          getText("Reports fetched successfully", req.language),
          { reports },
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


exports.deleteReports= async (req, res) => {
  try {
    await Reports.findByIdAndDelete(req.params._id);
    return res
      .status(201)
      .json(
        success(
          getText("Reports deleted successfully", req.language),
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


exports.editReports = async (req, res) => {
  console.log(req.files);
  try {
    const {vehicleCondition,carCondition,exteriorComponents,interiorComponents,mechanicalSystem,electricalSystem,inspectionSystem} = req.body;
    let reportsPdf=""
const reports=await Reports.findById(req.params._id)
   for (const file of req.files) {
      //const webBuffer = await compressImage(file, 1, "", 80);
     const documents = await uploadFileToS3({
          // eslint-disable-next-line no-undef
          Bucket: process.env.S3_BUCKET_NAME,
          Key: `Document/${Date.now()}.pdf`,
          Body: sfs.readFileSync(file.path),
          ACL: "public-read",
          ContentType: "application/pdf",
        });
        reportsPdf = documents.Location;
        //  reports.reportPdf=reportsPdf
      setTimeout(async () => {
        deleteFileWithRetry(path.join("./public/", file.filename));
      }, 5000);
    }
   
   if(exteriorComponents)  reports.exteriorComponents=JSON.parse(exteriorComponents)
   if(inspectionSystem)  reports.inspectionSystem=JSON.parse(inspectionSystem)
    if(interiorComponents)  reports.interiorComponents=JSON.parse(interiorComponents)
    if(mechanicalSystem)  reports.mechanicalSystem=JSON.parse(mechanicalSystem)
    if(reportsPdf)  reports.reportPdf=reportsPdf
    if(vehicleCondition)  reports.vehicleCondition=vehicleCondition
   if(vehicleCondition)  reports.electricalSystem=JSON.parse(electricalSystem)
    if(carCondition)  reports.carCondition=carCondition
   


  await reports.save()
    return res
      .status(200)
      .json(
        success(
          getText("REPORTS_UPDATED", req.language),
          { reports },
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


exports.getUserReports = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,

    } = req.body;
    

    const reports = await Reports.aggregate([
      {
        $match: {
          isDeleted: false,
          user:new mongoose.Types.ObjectId(req.user._id),
        },
      },
        {
            $lookup: {
          from: "vehicles",
          localField: "vehicle",
          foreignField: "_id",
          as: "vehicle",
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
        $unwind: "$vehicle",
      },
      {
        $facet: {
          count: [{ $count: "count" }],
          data: [
            { $sort: {createdAt:-1} }, 
            { $skip: (parseInt(page) - 1) * parseInt(pageSize) },
            { $limit: parseInt(pageSize) },
          ],
        },
      },
    ]);

 const total = reports[0].count?.[0]?.count || 0;
    return res.status(200).json(
      success(
        getText("Reports fetched successfully", req.language),
        {
          reports:reports[0].data,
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
