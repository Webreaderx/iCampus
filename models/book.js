const mongoose=require('mongoose');



const bookSchema=mongoose.Schema({
    bname:String,
    bid:String,
    bcount:{
        type:Number,
        default:0
    }
})

module.exports=mongoose.model("book",bookSchema);