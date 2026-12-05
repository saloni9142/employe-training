const mongoose=require("mongoose");
const topicSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        default:""
    },
    order:{
        type:Number,
        default:1
 },
  estimatedMinutes:{
    type:Number,
    default:0
  }
}

)
const trainingSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        default:""
    },
    category:{
         type:String,
        required:true

 },
 duration:{
    type:String,
    default:""
 },
 trainer:{
    type:String,
    default:""
 },
 topics:[topicSchema],
 status:{
    type:String,
    enum:["upcoming","ongoing","completed"],
    default:"upcoming"
 }
},
{timestamps:true}
);
   module.exports=mongoose.model("Training",trainingSchema);