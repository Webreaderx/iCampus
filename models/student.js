const mongoose=require('mongoose');

mongoose.connect("mongodb://127.0.0.1:27017/advanced");

const studentSchema=mongoose.Schema({
    name:String,
    roll:String,
    mobile:{
        type:Number,
        default:null
    },
    email:String,
    password:String,
    father:{
        type:String,
        default:null
    },
    course:{
        type:String,
        default:null
    },
    add:{
        type:String,
        default:null
    },
    books:[]
})

module.exports=mongoose.model("student",studentSchema);