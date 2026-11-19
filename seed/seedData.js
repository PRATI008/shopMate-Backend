const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Products = require('../models/Products');
const Coupon = require('../models/Coupon');
const User = require('../models/user');

dotenv.config();

const sampleProducts = [
  {
    productTitle: "Men's Urban Classic Denim Jacket",
    productDescription: "Engineered from 100% breathable organic denim with dual front pockets and brass buttons. Perfect for all seasons.",
    productPrice: 1999,
    originalPrice: 2999,
    discountPercentage: 33,
    category: "Fashion",
    brand: "DenimCraft",
    stock: 45,
    ratingsAverage: 4.8,
    ratingsQuantity: 142,
    isFeatured: true,
    isDealOfDay: true,
    Image: "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=600&auto=format&fit=crop&q=80",
    imagesGallery: [
      "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=600",
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600"
    ]
  },
  {
    productTitle: "ShopMate Ultra Pro Wireless Earbuds (ANC 45dB)",
    productDescription: "Active Noise Cancellation up to 45dB, 40 hours battery backup, IPX5 water resistance, and crystal-clear ENC microphone.",
    productPrice: 2499,
    originalPrice: 4999,
    discountPercentage: 50,
    category: "Electronics",
    brand: "AudioPro",
    stock: 75,
    ratingsAverage: 4.9,
    ratingsQuantity: 320,
    isFeatured: true,
    isDealOfDay: true,
    Image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
    imagesGallery: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600"
    ]
  },
  {
    productTitle: "AirFlex Retro White Sneakers for Men",
    productDescription: "Ultra-cushioned memory foam insole, slip-resistant rubber tread, and minimal street aesthetic for maximum comfort.",
    productPrice: 2299,
    originalPrice: 3499,
    discountPercentage: 34,
    category: "Footwear",
    brand: "AirFlex",
    stock: 30,
    ratingsAverage: 4.7,
    ratingsQuantity: 98,
    isFeatured: true,
    isDealOfDay: false,
    Image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80",
    imagesGallery: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600"
    ]
  },
  {
    productTitle: "Aura Smart Watch Series 8 (AMOLED Always-On)",
    productDescription: "1.96-inch HD AMOLED Display, Bluetooth calling, 120+ sports modes, SpO2 & 24/7 Heart Rate Health Tracker.",
    productPrice: 3499,
    originalPrice: 6999,
    discountPercentage: 50,
    category: "Electronics",
    brand: "Aura",
    stock: 60,
    ratingsAverage: 4.6,
    ratingsQuantity: 210,
    isFeatured: true,
    isDealOfDay: true,
    Image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    imagesGallery: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
    ]
  },
  {
    productTitle: "Classic Leather Minimalist Travel Backpack",
    productDescription: "Padded 15.6-inch laptop compartment, water-repellent genuine synthetic leather, ergonomic straps, and anti-theft back pocket.",
    productPrice: 1899,
    originalPrice: 2799,
    discountPercentage: 32,
    category: "Bags",
    brand: "PackPro",
    stock: 40,
    ratingsAverage: 4.8,
    ratingsQuantity: 74,
    isFeatured: true,
    isDealOfDay: false,
    Image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
    imagesGallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
    ]
  },
  {
    productTitle: "UV400 Polarized Aviator Sunglasses",
    productDescription: "Full UV400 eye protection, shatterproof polycarbonate gradient lenses, lightweight titanium alloy frame.",
    productPrice: 899,
    originalPrice: 1499,
    discountPercentage: 40,
    category: "Accessories",
    brand: "SunVision",
    stock: 90,
    ratingsAverage: 4.5,
    ratingsQuantity: 115,
    isFeatured: false,
    isDealOfDay: false,
    Image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
    imagesGallery: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600"
    ]
  }
];

const sampleCoupons = [
  {
    code: "WELCOME10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 300,
    expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
  },
  {
    code: "SHOPFREE",
    discountType: "fixed",
    discountValue: 99,
    minOrderAmount: 999,
    maxDiscountAmount: 99,
    expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
  },
  {
    code: "MEGA500",
    discountType: "fixed",
    discountValue: 500,
    minOrderAmount: 2999,
    maxDiscountAmount: 500,
    expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
  }
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URL;
    if (!mongoUri) {
      console.error("MONGO_URL not defined in .env");
      return;
    }
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for seeding...");

    // Seed Admin User
    const adminEmail = "admin@shopmate.com";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        fullname: "ShopMate Admin",
        email: adminEmail,
        phone: "9876543210",
        password: "adminPassword123@",
        role: "admin",
        isVerified: true
      });
      console.log("Admin seeded: admin@shopmate.com / adminPassword123@");
    }

    // Seed Sample Products if few exist
    const count = await Products.countDocuments();
    if (count < 6) {
      await Products.insertMany(sampleProducts);
      console.log(`Inserted ${sampleProducts.length} high-fidelity products.`);
    }

    // Seed Sample Coupons
    const couponCount = await Coupon.countDocuments();
    if (couponCount === 0) {
      await Coupon.insertMany(sampleCoupons);
      console.log("Coupons seeded successfully: WELCOME10, SHOPFREE, MEGA500");
    }

    console.log("Seeding process completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Seed Error:", error);
    process.exit(1);
  }
};

seedDatabase();

