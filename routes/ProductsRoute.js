const express = require('express')
const { createProducts, getAllProducts, deleteProducts, updateProducts } = require('../controllers/ProductsController')
const upload = require('../middleware/uploads')

const router = express.Router()

router.post('/add-products',upload.single('Image'),createProducts)
router.get('/get-products',getAllProducts)
router.delete('/delete-products/:id',deleteProducts)
router.put('/update-products/:id',upload.single('Image'),updateProducts)

module.exports = router