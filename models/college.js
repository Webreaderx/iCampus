const mongoose=require('mongoose');



const collegeSchema=mongoose.Schema({
    name:{
        type:String,
        default:"Advanced College of Engineering"
    },
    clgid:{
        type:String,
        default:null
    },
    email:{
        type:String,
        default:null
    },
    principal:{
        type:String,
        default:null
    },
    add:{
        type:String,
        default:null
    },
    course:[]
    
    
    
    
})

module.exports=mongoose.model("college",collegeSchema);