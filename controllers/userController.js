const User = require('../models/user')
const transporter = require('./emailController')
const Jwt = require("jsonwebtoken");
exports.createUser = async(req, res)=>{
    try{
        const{email}=req.body
const user = await User.create(req.body)

await transporter.sendMail({
    from:process.env.Email,
    to:email,
    subject:"Test Email",
    html:`<h1>Test Email Body</h1>`
})

res.json({success:true,message:"User created Successfully",user})
    } catch(error){
        res.json({success:false,message:error})
    }
}

exports.loginUser = async(req,res)=>{
    try{
        const {email,password} = req.body
        const user = await User.findOne({email})
        if(!user){
            return res.json({success:false,message:"User not found"})
        }
        if(user.password!==password){
            return res.json({success:false,message:"Invalid Password"})
        }
        const token = Jwt.sign(
            {id:user._id,roll:user.userType},
            process.env.SECREAT_KEY,
            { expiresIn: "1d" }
        )

        const role = user.userType
        const userData = {
            id: user._id,
            fullname: user.fullname,
            email: user.email,
            phone: user.phone
        }
        return res.json({success:true,message:"User login Successfully",token,role,user:userData})
    }catch (error) {
    console.log(error);
    return res.json({
        success: false,
        message: "Server Error",
        error: error.message
    });
}
}