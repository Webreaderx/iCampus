const mongoose=require('mongoose');



const receiptSchema=mongoose.Schema({
    name:String,
    roll:String,
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"student",
        default:null
        
    },
    ammount:Number,
    date:{
        type:Date,
        default:Date.now
    },
    fdate:String
})

module.exports=mongoose.model("receipt",receiptSchema);