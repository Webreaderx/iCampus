const express = require('express');
const router = express.Router();
const studentModel = require("../models/student");
const bookModel=require("../models/book");
const ticketModel=require("../models/ticket");
const receiptModel=require("../models/receipt");
const applicationModel=require("../models/application");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const moment =require('moment');
router.use(express.urlencoded({extended:true}));



router.get("/", (req, res) => {
    res.send("I am student");
});
router.get("/login", (req, res) => {
    res.render("std-login")
});
router.get("/home", isLoggedIn, async (req,res)=>{
    let student= await studentModel.findOne({email:req.user.email});
    
    res.render("std-home",{student});
});
router.get("/logout",(req,res)=>{
    
    res.cookie("token","");
    res.redirect("/");
})
router.get("/edit/:uid",isLoggedIn,async (req,res)=>{
    let student= await studentModel.findOne({_id:req.user.userid});
    

    res.render("std-edit",{student});
});
router.get("/getbook/:id",isLoggedIn,async (req,res)=>{
    let student= await studentModel.findOne({_id:req.user.userid});
    let book=await bookModel.findOne({_id:req.params.id});
    let ticket=await ticketModel.create({
        student:student._id,
        book:book._id
    });
    
    
    res.redirect("/student/books");
    
    
    
})
router.get("/addbook",isLoggedIn,async (req,res)=>{
    let student= await studentModel.findOne({_id:req.user.userid});
    let books=await bookModel.find();
    res.render("std-book-select",{student,books});
})
router.get("/books",isLoggedIn,async (req,res)=>{
    let student= await studentModel.findOne({_id:req.user.userid});
    let tickets=await ticketModel.find({student:student._id}).populate("book");
    
    res.render("std-books",{student,tickets});
})
router.post("/login", async (req,res)=>{
    let {email,password}=req.body;
    let student= await studentModel.findOne({email});
    if(!student) return res.status(500).send("student not found");
    bcrypt.compare(password,student.password,(err,result)=>{
        if(result){
            let token = jwt.sign({email:email,userid:student._id},"shhhhh");
            res.cookie("token",token);
            res.redirect("/student/home");
        }
        else{
            res.redirect("/student/login");
        }
    })
})

router.post("/update",isLoggedIn,async (req,res)=>{
    let {father,add,mobile,course}=req.body;
     let student= await studentModel.findOne({_id:req.user.userid});
     await studentModel.findOneAndUpdate({email:req.user.email},{
        father,
        mobile,
        add,
        course
     },{new:true});
    res.redirect("/student/home");
});
router.get("/app",isLoggedIn,async(req,res)=>{
    let student = await studentModel.findOne({_id:req.user.userid});
    let application=await applicationModel.find({student:student._id}).populate("student");
    
    
    res.render("std-app",{student,application});
});
router.get("/app-cr",isLoggedIn,async(req,res)=>{
    let student = await studentModel.findOne({_id:req.user.userid});
    res.render("std-app-cr",{student});
});
router.post("/app-cr",isLoggedIn,async(req,res)=>{
    let {sub,subject}=req.body;
    let student = await studentModel.findOne({_id:req.user.userid});
    let app=await applicationModel.create({
        sub,
        application:subject,
        flag:0,
        student:student._id,
        
    });
    let formatedDate=moment(app.date).format("DD/MM/YYYY");
            
    app.fdate=formatedDate;
    app.save();
    res.redirect("/student/app");
    
});

router.get("/receipts",isLoggedIn,async (req,res)=>{
    let student = await studentModel.findOne({_id:req.user.userid});
    let receipts = await receiptModel.find({roll:student.roll}).populate("student");
    res.render("std-receipt",{student,receipts});
})

router.post("/create", async (req, res) => {
    let { username, email, password, roll } = req.body;
    
    roll=roll.toUpperCase();
    let student = await studentModel.findOne({ email });
    if (student) return res.status(500).send("user already registered");
    let receipts=await receiptModel.find({roll});

    bcrypt.genSalt(10, (err, salt) => [
        bcrypt.hash(password, salt, async (err, hash) => {
            let student = await studentModel.create({
                name: username,
                roll,
                email,
                password:hash
                
            });
            let token = jwt.sign({email:email,userid:student._id},"shhhhh");
            res.cookie("token",token);
            if(receipts.length > 0){
                receipts.forEach(function(receipt){
                    receipt.student=student._id;
                    receipt.save();
                })
                res.redirect("/student/home");
            }
            else{

                res.redirect("/student/home");
            }
        })
    ])


});

function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect("/login");
    else{
        let data=jwt.verify(req.cookies.token,"shhhhh");
        req.user=data;
        next();
    }
}


module.exports = router;