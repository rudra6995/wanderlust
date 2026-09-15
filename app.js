if(process.env.NODE_ENV != "production"){
require('dotenv').config();
}


const express = require("express");
const app= express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const {MongoStore} = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./all_routes/listing_route.js");
const reviewRouter = require("./all_routes/review_route.js");
const userRouter = require("./all_routes/user_route.js");




//mongoose connect for data validation/structured 
const dbURL = process.env.ATLASDB_URL;

main()
    .then(()=>{
        console.log("mongoose connected to DB");
    })
    .catch((err) =>{
        console.log(err);
    });
async function main(){
    await mongoose.connect(dbURL);
}




app.engine("ejs",ejsMate);
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));





//session options
const store = MongoStore.create({
    mongoUrl : dbURL,
    crypto : {
        secret : process.env.SECRET,
    },
    touchAfter :  24 * 3600,
});
store.on("error",(err)=>{
    console.log("ERROR in Mongo Session Store", err);
});
const sessionOptions = {
    store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized: true,
    cookie : {
        expires : Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge : 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
};
app.use(session(sessionOptions));
app.use(flash());





app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




//middleware for define locals
app.use((req, res, next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user || null;
    next();
});

// //root route
// app.get("/",(req,res)=>{
//     res.send("Hii Everyone");
// });


//listingRouter
app.use("/listings", listingRouter);
//reviewRouter 
app.use("/listings/:id/reviews", reviewRouter);
//userRouter 
app.use("/", userRouter);

//Unavailable route for all routes
app.all("*path",(req,res,next)=>{
    next(new ExpressError(404, "Page Not Found!"));
});

//Middleware for error handling
app.use((err, req, res, next)=>{
    // let {statusCode, message} = err;
    let {statusCode = 500, message = "Something went wrong!"} = err;
    res.status(statusCode).render("error.ejs",{message});
});

//start server 
const port = process.env.PORT || 8080;
app.listen(port, ()=>{
    console.log(`server is listening to port ${port}`);
});
