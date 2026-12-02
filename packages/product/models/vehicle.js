const { Types, model, Schema } = require("mongoose");
const schema = new Schema(
  {
    name_en: {
      type: String,
      required: false,
      default:""
    },
     name_ar: {
      type: String,
      required: false,
      default:""
    },
    price: {
      type: Number,
      required: true,
    },
    brand: {
      type:String,
      required: false,
       default:""
    },
    category: {
      type:Types.ObjectId,
      ref: "Category",
      required: true,
    },
     subCategory: {
      type:Types.ObjectId,
      ref: "SubCategory",
      required: false,
    },
    make: {
      type: String,
      required: false,
       default:""
    },
    model: {
      type: String,
      required: false,
       default:""
    },
    yearOfManufacture: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      required: false,
       default:""
    },
    mileage: {
      type: String,
      required: false,
       default:""
    },
    engineType: {
      type: String,
      required: false,
       default:""
    },
    transmission: {
      type: String,
     // enum: ["Manual", "Automatic"],
      required: false,
       default:""
    },
    fuelType: {
      type: String,
      //enum: ["Petrol", "Diesel", "Electric", "Hybrid"],
      required: false,
       default:""
    },
    branch: {
      type: Types.ObjectId,
      ref: "Branch",
      required: false,
    },
    lotNumber: {
      type: String,
      required: false,
       default:""
    },
    vinNumber: {
      type: String,
       default:""
    },
    addKey: {
      type: String,
      required: false,
       default:""
    },
    exportCountry: {
      type: String,
      required: false,
       default:""
    },
    carCondition: {
      type: String,
      required: false,
       default:""
    },
    seats: {
      type: String,
      required: false,
       default:""
    },
    address: {
      type: String,
      required: false,
       default:""
    },
      auctionPhotos: [
        {
          type: String, 
        },
      ],
      yardPhotos: [
        {
          type: String,
        },
      ],
      branchPhotos: [
        {
          type: String,
        },
      ],
    status: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    user: {
      type:Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
  { collection: "Vehicle" },
);


const Vehicle = model("Vehicle", schema);

module.exports = Vehicle;
