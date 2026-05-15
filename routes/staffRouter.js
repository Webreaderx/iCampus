const express=require('express');
const router=express.Router();
const libraryModel=require("../models/library");
const bookModel=require("../models/book");
const ticketModel=require("../models/ticket");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');

router.get("/",(req,res)=>{
    res.send("I am staff");
});
router.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/");
});
router.get("/request",isLoggedIn,async (req,res)=>{
    let library=await libraryModel.findOne({email:req.user.email});
    let tickets= await ticketModel.find({flag:0}).populate("student").populate("book");
    
     
    res.render("lib-req",{library,tickets});
});
router.get("/delete/:id",isLoggedIn,async (req,res)=>{
    await ticketModel.deleteOne({_id:req.params.id});
    res.redirect("/staff/allticket");
});
router.get("/delete1/:id",isLoggedIn,async (req,res)=>{
    await ticketModel.deleteOne({_id:req.params.id});
    res.redirect("/staff/return");
});
router.post("/return",isLoggedIn,async(req,res)=>{
    let {flag}=req.body;
    let library=await libraryModel.findOne({email:req.user.email});
    let ticket= await ticketModel.findOne({flag}).populate("student").populate("book");
    if(!ticket) return res.send("Book has not issued");
    
    
    res.render("lib-ctr",{library,ticket});
    
    
})
router.get("/return",isLoggedIn, async (req,res)=>{
    let library=await libraryModel.findOne({email:req.user.email});
    res.render("lib-return",{library});
})
router.get("/allticket",isLoggedIn,async (req,res)=>{
    let tickets=await ticketModel.find().populate("student").populate("book");
    let library=await libraryModel.findOne({email:req.user.email});
    res.render("lib-allticket",{library,tickets});
})
router.post("/request/:id",isLoggedIn, async (req,res)=>{;
    let {flag}=req.body;
    let ticket=await ticketModel.findOneAndUpdate({_id:req.params.id},{
        flag
    },{new:true});
    res.redirect("/staff/request");
})
router.post("/book-cr",isLoggedIn, async (req,res)=>{
    let {bname,bid,bcount}=req.body;
    let book= await bookModel.findOne({bid});
    if(book) return res.send("Book already created");
    await bookModel.create({
        bname,
        bid,
        bcount
    });
    
    res.redirect("/staff/books");
})
router.get("/book-cr",isLoggedIn, async (req,res)=>{
    let library=await libraryModel.findOne({email:req.user.email});
    res.render("lib-book-cr",{library});
})
router.get("/books",isLoggedIn,async (req,res)=>{
    let library=await libraryModel.findOne({email:req.user.email});
    let books= await bookModel.find();
    
    res.render("lib-books",{books,library});
})
router.get("/update",isLoggedIn, async (req,res)=>{
    let library=await libraryModel.findOne({email:req.user.email});
    res.render("lib-edit",{library});
})
router.post("/update",isLoggedIn,async (req,res)=>{
    let {add,mobile}=req.body;
    let library=await libraryModel.findOne({email:req.user.email});
    if(!library) return res.send("account not found");

    await libraryModel.findOneAndUpdate({email:req.user.email},{
        add,
        mobile
    },{new:true});
    res.redirect("/staff/home");
});
router.get("/login", (req, res) => {
    res.render("lib-login")
});
router.post("/login",async (req,res)=>{
    let {email,password}=req.body;
        let library= await libraryModel.findOne({email});
        if(!library) return res.status(500).send("student not found");
        bcrypt.compare(password,library.password,(err,result)=>{
            if(result){
                let token = jwt.sign({email:email,userid:library._id},"shhhhh");
                res.cookie("token",token);
                res.redirect("/staff/home");
            }
            else{
                res.redirect("/staff/login");
            }
        })
})
router.get("/home",isLoggedIn,async (req,res)=>{
    let library = await libraryModel.findOne({email:req.user.email});
    res.render("lib-home",{library});
})
router.post("/create",async (req,res)=>{
    let {email,username,password,staffid}=req.body;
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
            let token = jwt.sign({email:email,userid:library._id},"shhhhh");
            res.cookie("token",token);
            
            res.redirect("/staff/home");
            
        })
    })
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