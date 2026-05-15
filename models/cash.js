const mongoose=require('mongoose');



const cashSchema=mongoose.Schema({
    name:String,
    staffid:String,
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

module.exports=mongoose.model("cash",cashSchema);