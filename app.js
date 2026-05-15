const express=require('express');
const app=express();
const path=require('path');
const cookieParser=require('cookie-parser');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const adminRouter=require("./routes/adminRouter");
const staffRouter=require("./routes/staffRouter");
const studentRouter=require("./routes/studentRouter");
const cashRouter=require("./routes/cashRouter")
const studentModel=require("./models/student");
const libraryModel=require("./models/library");
const bookModel=require("./models/book");
const cashModel=require("./models/cash");
const applicationModel=require("./models/application");

app.set("view engine","ejs");
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));
app.use(cookieParser());


app.use("/admin",adminRouter);
app.use("/student",studentRouter);
app.use("/staff",staffRouter);
app.use("/cash",cashRouter);

app.get("/",(req,res)=>{
    res.render("index");
})

app.listen(3000);