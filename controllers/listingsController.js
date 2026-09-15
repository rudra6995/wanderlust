const Listing = require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async(req,res)=>{
    const allListings = await Listing.find({});
    res.render("listingsfolder/index.ejs",{allListings});
};

module.exports.renderNewForm = (req,res)=>{
    // console.log(req.user);
    res.render("listingsfolder/new.ejs");
};

module.exports.showListing = async(req,res)=>{
    let {id} = req.params;
    const listingId = await Listing.findById(id).populate({path: "reviews", populate : { path : "author"}}).populate("owner");
    if(!listingId){
        req.flash("error", "Listing you requested for does not exist! ");
        return res.redirect("/listings");
    };
    console.log(listingId);
    res.render("listingsfolder/show.ejs",{listingId});
};

module.exports.createNewListing = async(req,res,next)=>{
    let response = await geocodingClient.forwardGeocode({
    query: req.body.listing.location,
    limit: 2
    })
    .send();

    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url,filename};

    newListing.geometry = response.body.features[0].geometry;
    
    let savedListing = await newListing.save();
    console.log(savedListing);
    req.flash("success", "New Listing Created! ");
    res.redirect("/listings"); 
};

module.exports.renderEditForm = async(req,res)=>{
    let {id} = req.params;  
    const listingId = await Listing.findById(id);
    if(!listingId){
        req.flash("error", "Listing you requested for does not exist! ");
        return res.redirect("/listings");
    }

    let originalImageUrl = listingId.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/ar_1.0,c_fill,w_250/r_max/f_auto");

    res.render("listingsfolder/edit.ejs",{listingId, originalImageUrl});
};

module.exports.updateListing = async(req,res)=>{
    let {id}= req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});

    if(typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url,filename};
    await listing.save();
    };

    req.flash("success", "Listing Updated! ");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async(req,res)=>{
    let {id}= req.params; //extract id
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", " Listing Deleted! ");
    res.redirect("/listings");
};

