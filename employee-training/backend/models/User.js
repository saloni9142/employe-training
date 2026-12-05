const mongoose=require("mongoose");
const userSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true

        },
        
            password:{
                type:String,
                required:true
            },
            role:{
                type:String,
                enum:["admin","employee"],
                default:"employee"
            },
            department:{
                type:String,
                default:""
            },
            designation:{
                type:String,
                default:"",
            },
            phone:{
                type:String,
                default:""
            },
            location:{
                type:String,
                default:""
            },
            bio:{
                type:String,
                default:""
            },
            isActive:{
                type:Boolean,
                default:true
            }


        },
        {timestamps:true}

       );
       module.exports=mongoose.model("User",userSchema);