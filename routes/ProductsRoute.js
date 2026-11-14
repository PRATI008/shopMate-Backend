const express = require('express')
const { createProducts, getAllProducts, deleteProducts, updateProducts } = require('../controllers/ProductsController')
const upload = require('../middleware/uploads')
const Products = require('../models/Products')

const router = express.Router()

router.post('/add-products',upload.single('Image'),createProducts)
router.get('/get-products',getAllProducts)
router.get('/get-product/:id', async (req, res) => {
    try {
        const product = await Products.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, product });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error loading product", error: err.message });
    }
})
router.delete('/delete-products/:id',deleteProducts)
router.put('/update-products/:id',upload.single('Image'),updateProducts)

module.exports = router