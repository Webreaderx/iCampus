const express=require('express');
const router=express.Router();
const libraryModel=require("../models/library");
const bookModel=require("../models/book");
const ticketModel=require("../models/ticket");
const receiptModel=require("../models/receipt");
const studentModel=require("../models/student");
const cashModel=require("../models/cash");
const adminModel=require("../models/admin");
const collegeModel=require("../models/college");
const applicationModel=require("../models/application");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const moment =require('moment');
const path=require('path');

router.get("/",(req,res)=>{
    res.send("I am Admin");
});
router.get("/login",(req,res)=>{
    res.render("admin-login");
});
router.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/");
});
router.post("/libcr",async (req,res)=>{
    let {email,username,password,staffid}=req.body;
    staffid=staffid.toUpperCase();
    email=email.toLowerCase();
    let library=await libraryModel.findOne({email});
    if(library) return res.send("account already created");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt, async (err,hash)=>{
            let library=await libraryModel.create({
                email,
                password:hash,
                name:username,
                staffid
            });
            
            
            res.redirect("/admin/libshow");
            
        })
    })
});
router.post("/cashcr",async (req,res)=>{
    let {email,username,password,staffid}=req.body;
    staffid=staffid.toUpperCase();
    email=email.toLowerCase();
    let cash=await cashModel.findOne({email});
    if(cash) return res.send("account already created");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt, async (err,hash)=>{
            let cash=await cashModel.create({
                email,
                password:hash,
                name:username,
                staffid
            });
            
            
            res.redirect("/admin/cashshow");
            
        })
    })
});
router.get("/libcr",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    res.render("admin-lib-cr",{admin});
});
router.get("/cashcr",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    res.render("admin-cash-cr",{admin});
});
router.get("/libshow",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let library=await libraryModel.find();
    res.render("admin-lib",{admin,library});
})
router.get("/cashshow",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let cash=await cashModel.find();
    res.render("admin-cash",{admin,cash});
})
router.get("/home",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let college=await collegeModel.findOne({clgid:admin.clgid});

    res.render("admin-home",{admin,college});
});
router.get("/app",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let application=await applicationModel.find({flag:0}).populate("student");
    res.render("admin-app",{admin,application})
    
});
router.get("/app-all",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let application=await applicationModel.find().populate("student");
    res.render("admin-app-all",{admin,application})
    
});

router.get("/acp/:id",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let application=await applicationModel.findOneAndUpdate({_id:req.params.id},{
        flag:1
    },{new:true});
    res.redirect("/admin/app");
});
router.get("/rej/:id",isLoggedIn,async (req,res)=>{
    let admin= await adminModel.findOne({email:req.user.email});
    let application=await applicationModel.findOneAndUpdate({_id:req.params.id},{
        flag:2
    },{new:true});
    res.redirect("/admin/app");
});
router.get("/update",isLoggedIn, async (req,res)=>{
    let admin=await adminModel.findOne({email:req.user.email});
    let college=await collegeModel.findOne({clgid:admin.clgid});
    res.render("admin-edit",{admin,college});
});
router.post("/update",isLoggedIn,async (req,res)=>{
    let {add,name,principal}=req.body;
    let admin=await adminModel.findOne({email:req.user.email});
    if(!admin) return res.send("account not found");
    let college=await collegeModel.findOne({clgid:admin.clgid});

    await collegeModel.findOneAndUpdate({clgid:admin.clgid},{
        add,
        principal,
        name,
        
    },{new:true});
    res.redirect("/admin/home");
});
router.post("/create",async (req,res)=>{
    let {email,username,password,clgid,mobile}=req.body;
    let admin=await adminModel.findOne({email});
    if(admin) return res.send("account already created");
    clgid=clgid.toUpperCase();
    

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt, async (err,hash)=>{
            let admin=await adminModel.create({
                email,
                password:hash,
                name:username,
                clgid,
                mobile
            });
            let college=await collegeModel.create({
                clgid,
                email
            })
            let token = jwt.sign({email:email,userid:admin._id},"shhhhh");
            res.cookie("token",token);
            res.redirect("/admin/home");
            
        })
    })
});
router.get("/cr-receipt",isLoggedIn, async (req,res)=>{
    let admin=await adminModel.findOne({email:req.user.email});
    res.render("admin-create-rec",{admin});
});
router.post("/cr-receipt",isLoggedIn,async (req,res)=>{
    let {name,roll,ammount}=req.body;
    roll=roll.toUpperCase();
    let student=await studentModel.findOne({roll});
    if(!student){
        let receipt= await receiptModel.create({
            name,
            roll,
            ammount
        });
        let formatedDate=moment(receipt.date).format("DD/MM/YYYY");
        
        receipt.fdate=formatedDate;
        receipt.save();
    }
    else{
        let receipt= await receiptModel.create({
            name,
            roll,
            ammount,
            student:student._id
        });
        let formatedDate=moment(receipt.date).format("DD/MM/YYYY");
        
        receipt.fdate=formatedDate;
        receipt.save();
    };
    res.redirect("/admin/receipts");

});
router.get("/receipts",isLoggedIn,async (req,res)=>{
    let receipts= await receiptModel.find().populate("student");
    let admin=await adminModel.findOne({email:req.user.email});
    
    
    res.render("admin-receipt",{admin,receipts});

});
router.get("/delete-lib/:id",isLoggedIn,async (req,res)=>{
    await libraryModel.deleteOne({_id:req.params.id});
    res.redirect("/admin/libshow");
});
router.get("/delete-cash/:id",isLoggedIn,async (req,res)=>{
    await cashModel.deleteOne({_id:req.params.id});
    res.redirect("/admin/cashshow");
});
router.post("/login",async (req,res)=>{
    let {email,password}=req.body;
        let admin= await adminModel.findOne({email});
        if(!admin) return res.status(500).send("Account not found");
        bcrypt.compare(password,admin.password,(err,result)=>{
            if(result){
                let token = jwt.sign({email:email,userid:admin._id},"shhhhh");
                res.cookie("token",token);
                res.redirect("/admin/home");
            }
            else{
                res.redirect("/cash/login");
            }
        })
});


function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect("/login");
    else{
        let data=jwt.verify(req.cookies.token,"shhhhh");
        req.user=data;
        next();
    }
}



module.exports=router;