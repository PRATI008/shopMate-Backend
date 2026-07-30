const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
    productTitle: String,
    productDescription: String,
    productPrice: Number,
    Image: String,
    public_id:String,
})

module.exports = mongoose.model("Products", productSchema);