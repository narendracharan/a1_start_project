const { Types, model, Schema } = require("mongoose");
const schema = new Schema(
  {
    
    vehicle: {
      type:Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
     carCondition: {
      type: String,
      required: false,
       default:""
    },
    vehicleCondition:{
          type: String,
      required: false,
       default:""
    },
     reportPdf:{
      type: String,
      required: false,
       default:""
    },
    exteriorComponents:{
    type:Array,
    required:false,
    default:[]
    },
    interiorComponents:{
    type:Array,
    required:false,
    default:[]
    },
    mechanicalSystem:{
    type:Array,
    required:false,
    default:[]
    },
    electricalSystem:{
    type:Array,
    required:false,
    default:[]
    },
    inspectionSystem:{
     type:Array,
    required:false,
    default:[]
    },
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
  { collection: "Reports" },
);


const Reports = model("Reports", schema);

module.exports = Reports;
