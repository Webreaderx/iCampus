const mongoose=require('mongoose');



const applicationSchema=mongoose.Schema({
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"student"
    },
    application:String,
    flag:{
        type:Number,
        default:0
    },
    date:{
            type:Date,
            default:Date.now
        },
    fdate:String,
    sub:String
})

module.exports=mongoose.model("application",applicationSchema);