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


exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: "Invalid Password"
      });
    }

    // Correct field from User Schema
    const role = user.role;

    console.log("Logged In User:", user.email);
    console.log("User Role:", role);

    const token = Jwt.sign(
      {
        id: user._id,
        role: role
      },
      process.env.SECREAT_KEY,
      { expiresIn: "1d" }
    );

    const userData = {
      id: user._id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      role: role
    };

    return res.status(200).json({
      success: true,
      message: "User login Successfully",
      token,
      role,
      user: userData
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
};
