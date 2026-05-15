const mongoose=require('mongoose');



const adminSchema=mongoose.Schema({
    name:String,
    clgid:String,
    mobile:{
        type:Number,
        default:null
    },
    email:String,
    password:String,
    
    
    add:{
        type:String,
        default:null
    }
})

module.exports=mongoose.model("admin",adminSchema);