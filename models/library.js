const mongoose=require('mongoose');



const librarySchema=mongoose.Schema({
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

module.exports=mongoose.model("library",librarySchema);