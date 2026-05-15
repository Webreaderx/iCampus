const express=require('express');
const { route } = require('./adminRouter');
const router=express.Router();
const libraryModel=require("../models/library");
const bookModel=require("../models/book");
const ticketModel=require("../models/ticket");
const receiptModel=require("../models/receipt");
const studentModel=require("../models/student");
const cashModel=require("../models/cash");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const moment =require('moment');
const path=require('path');

router.get("/",(req,res)=>{
    res.send("I am Cash");
});
router.get("/login",(req,res)=>{
    res.render("cash-login");
});

router.post("/create",async (req,res)=>{
    let {email,username,password,staffid}=req.body;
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
            let token = jwt.sign({email:email,userid:cash._id},"shhhhh");
            res.cookie("token",token);
            res.redirect("/cash/home");
            
        })
    })
});
router.get("/home",isLoggedIn,async (req,res)=>{
    let cash = await cashModel.findOne({email:req.user.email});
    res.render("cash-home",{cash});
});
router.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/");
});
router.get("/update",isLoggedIn, async (req,res)=>{
    let cash=await cashModel.findOne({email:req.user.email});
    res.render("cash-edit",{cash});
});

router.post("/update",isLoggedIn,async (req,res)=>{
    let {add,mobile}=req.body;
    let cash=await cashModel.findOne({email:req.user.email});
    if(!cash) return res.send("account not found");

    await cashModel.findOneAndUpdate({email:req.user.email},{
        add,
        mobile
    },{new:true});
    res.redirect("/cash/home");
});
router.post("/login",async (req,res)=>{
    let {email,password}=req.body;
        let cash= await cashModel.findOne({email});
        if(!cash) return res.status(500).send("Account not found");
        bcrypt.compare(password,cash.password,(err,result)=>{
            if(result){
                let token = jwt.sign({email:email,userid:cash._id},"shhhhh");
                res.cookie("token",token);
                res.redirect("/cash/home");
            }
            else{
                res.redirect("/cash/login");
            }
        })
});
router.get("/cr-receipt",isLoggedIn, async (req,res)=>{
    let cash=await cashModel.findOne({email:req.user.email});
    res.render("cash-create-rec",{cash});
})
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
    res.redirect("/cash/cr-receipt");

});
router.get("/receipts",isLoggedIn,async (req,res)=>{
    let receipts= await receiptModel.find().populate("student");
    let cash=await cashModel.findOne({email:req.user.email});
    
    
    res.render("cash-receipt",{cash,receipts});

});
router.get("/search",isLoggedIn,async (req,res)=>{
    let cash=await cashModel.findOne({email:req.user.email});
    res.render("cash-search",{cash});
});
router.post("/search",isLoggedIn,async (req,res)=>{
    let {roll}=req.body;
    roll=roll.toUpperCase();
    let cash=await cashModel.findOne({email:req.user.email});
    
    let receipts=await receiptModel.find({roll}).populate("student");
    if(!receipts) return res.send("Receipts are not available");
    res.render("cash-receipt",{cash,receipts});
})


function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect("/login");
    else{
        let data=jwt.verify(req.cookies.token,"shhhhh");
        req.user=data;
        next();
    }
}
module.exports=router;