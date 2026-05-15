const mongoose=require('mongoose');
const student = require('./student');





const ticketSchema=mongoose.Schema({
    
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"student"
    },
    book:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"book"
    },
    flag:{
        type:Number,
        default:0

    }
})

module.exports=mongoose.model("ticket",ticketSchema);