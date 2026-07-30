const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    fname:String,
    lname:String,
    phone:String,
    email:{
        type:String,
        require:true,
        unique:true
    },
    gender:String,
    dob:String,
    password:String,
    userType:{
        type:String,
        enum:['admin','customer'],
        default:'customer'
    }
})

module.exports = mongoose.model("users", userSchema)