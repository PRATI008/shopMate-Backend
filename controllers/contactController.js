const Contacts = require('../models/contact')

exports.createContact = async(req,res)=>{
    try {
        const {name,email,phone,message} = req.body
        const contact = await Contacts.create({
            name,
            email,
            phone,
            message
        })
        res.json({success:true,message:"Contact Saved", contact})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Server Error",error})
        
    }
}


exports.getContact = async(req,res)=>{
    try {
        const contacts = await Contacts.find().sort({ createdAt: -1 })
        res.json({success:true,message:"Contact Found",contacts})
    } catch (error) {
       console.log(error);
       res.json({success:false,message:"Server error", error}) 
    }
}