const mongoose = require("mongoose");
const initData = require("./data1.js");
const Listing = require("../models/listing.js");
const { init } = require("../models/listing.js");
//mongoose connect for data validation/structured 
const MONGO_URL= "mongodb://127.0.0.1:27017/airbnb";

main()
    .then(()=>{
        console.log("mongoose connected to DB");
    })
    .catch((err) =>{
        console.log(err);
    });

async function main(){
    await mongoose.connect(MONGO_URL);
}


const initDatabase = async()=>{
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj,
         owner: '6a9e3bff6923efbfb6132960',
         geometry: {
            type: 'Point',
            coordinate : [0,0] //Default coordinate [longitude, latitide] 
         }
    }));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
}

initDatabase();
