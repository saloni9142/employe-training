const mongoose=require("mongoose");
const assignmentSchema=new mongoose.Schema({
    
        employee:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
},

    training:{
         type:mongoose.Schema.Types.ObjectId,
            ref:"Training",
            required:true
 },
       assignedDate:{
        type:Date,
        default:Date.now
       },
       dueDate:{
        type:Date,
        required:true
       },
       status:{
        type:String,
        enum:["pending","in-progress","completed"],
        default:"pending"
       },
},
{timestamps:true},
);

assignmentSchema.index(
    {employee:1,training:1},
    {unique:true}
);
   module.exports=mongoose.model("Assignment",assignmentSchema);
