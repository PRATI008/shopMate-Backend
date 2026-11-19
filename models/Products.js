const mongoose = require('mongoose');

const productVariantSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. "Size: L", "Color: Black"
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  stock: { type: Number, default: 0 },
  sku: { type: String }
});

const productSchema = new mongoose.Schema(
  {
    productTitle: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      lowercase: true
    },
    productDescription: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: 'General'
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    brand: {
      type: String,
      default: 'ShopMate Essentials'
    },
    productPrice: {
      type: Number,
      required: true
    },
    originalPrice: {
      type: Number,
      default: function () {
        return Math.round(this.productPrice * 1.3);
      }
    },
    discountPercentage: {
      type: Number,
      default: 25
    },
    stock: {
      type: Number,
      default: 50
    },
    Image: {
      type: String,
      required: true
    },
    imagesGallery: [{ type: String }],
    public_id: {
      type: String
    },
    variants: [productVariantSchema],
    specifications: [
      {
        key: { type: String },
        value: { type: String }
      }
    ],
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    sellerName: {
      type: String,
      default: 'ShopMate Direct'
    },
    ratingsAverage: {
      type: Number,
      default: 4.5
    },
    ratingsQuantity: {
      type: Number,
      default: 1
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isDealOfDay: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Search indexes
productSchema.index({ productTitle: 'text', productDescription: 'text', brand: 'text', category: 'text' });

module.exports = mongoose.model('Products', productSchema);
