const Products = require('../models/Products')
const cloudinary = require('../config/cloudinary')


exports.createProducts = async (req, res) => {
    try {
        console.log("BODY:", req.body);
        console.log("FILE:", req.file);
        const { productTitle, productDescription, productPrice } = req.body
        console.log(req.file.path);

        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "products"
        })

        const products = await Products.create({
            productTitle,
            productDescription,
            productPrice,
            Image: result.secure_url,
            public_id: result.public_id
        })
        res.json({ success: true, message: "Product Added Scuccessfully", products })

    }

    catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: error.message,
            stack: error.stack
        });
    }

}

exports.getAllProducts = async (req, res) => {
    try {
        const products = await Products.find()
        res.json({ success: true, message: "Products Found", products })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Server error", error })
    }
}

exports.deleteProducts = async (req, res) => {
    try {
        const products = await Products.findById(req.params.id)
        if (!products) {
            return res.json({
                message: "Products not Found",
                success: false
            })
        }

        if (products.public_id) {
            await cloudinary.uploader.destroy(products.public_id)
        }
        await Products.findByIdAndDelete(req.params.id)
        return res.json({ success: true, message: "Product deleted successfully" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Server error", error: error.message })
    }
}

exports.updateProducts = async(req,res) => {
    try {
        const { productTitle, productDescription, productPrice}= req.body;
        const products = await Products.findById(req.params.id)
        if(!products) {
return res.json({success:false, message:"Product not Found"})
        }
        let image = products.Image;
        let public_id = products.public_id
        if(req.file){
            await cloudinary.uploader.destroy(products.public_id);
            const result = await cloudinary.uploader.upload(req.file.path,{
                folder:"products"
            });
            image = result.secure_url;
            public_id=result.public_id;
        }
        const updateProducts = await Products.findByIdAndUpdate(req.params.id,{
            productTitle,
            productDescription,
            productPrice,
            Image: image,
            public_id
        },
        { new: true }
    );
    res.json({
        success: true,
        message: "Product Updated Successfully",
        updateProducts
    });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Server error", error })

    }
}