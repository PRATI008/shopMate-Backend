const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Models
const User = require('./models/user');
const Products = require('./models/Products');
const Order = require('./models/order');
const Coupon = require('./models/Coupon');
const Review = require('./models/Review');
const Contacts = require('./models/contact');

// Controllers
const authController = require('./controllers/authController');
const orderController = require('./controllers/orderController');
const paymentController = require('./controllers/paymentController');
const couponController = require('./controllers/couponController');
const adminController = require('./controllers/adminController');

const testResults = [];

function logTest(testName, passed, details = '') {
  testResults.push({ testName, passed, details });
  console.log(`${passed ? '✅ PASS' : '❌ FAIL'}: ${testName} ${details ? '- ' + details : ''}`);
}

async function runTestSuite() {
  console.log('====================================================');
  console.log('🚀 STARTING BACKEND REST API & MONGODB COMPREHENSIVE AUDIT');
  console.log('====================================================\n');

  try {
    // 1. Database Connection Test
    await mongoose.connect(process.env.MONGO_URL);
    logTest('MongoDB Atlas Connection', true, 'Connected to cluster0');

    // 2. Auth: Registration Validation Tests
    const mockRes = () => {
      const res = {};
      res.statusCode = 200;
      res.status = function (code) {
        this.statusCode = code;
        return this;
      };
      res.json = function (data) {
        this.data = data;
        return this;
      };
      return res;
    };

    // Test: Missing Fields Registration
    let res = mockRes();
    await authController.registerUser({ body: { email: 'bad@test.com' } }, res);
    logTest('Auth: Register Missing Fields Validation', res.statusCode === 400);

    // Test: Valid Registration
    const testEmail = `audit_user_${Date.now()}@shopmate.com`;
    res = mockRes();
    await authController.registerUser(
      {
        body: {
          fullname: 'Audit Test User',
          email: testEmail,
          phone: '9876543210',
          password: 'TestPassword123!',
          role: 'customer'
        }
      },
      res
    );
    const userToken = res.data?.token;
    logTest('Auth: Customer Registration', res.statusCode === 201 && !!userToken, `Email: ${testEmail}`);

    // Test: Duplicate Registration Prevention
    res = mockRes();
    await authController.registerUser(
      {
        body: {
          fullname: 'Duplicate User',
          email: testEmail,
          password: 'TestPassword123!'
        }
      },
      res
    );
    logTest('Auth: Duplicate Email Prevention', res.statusCode === 400);

    // Test: Login Valid Credentials
    res = mockRes();
    await authController.loginUser(
      {
        body: {
          email: testEmail,
          password: 'TestPassword123!'
        }
      },
      res
    );
    logTest('Auth: Login With Valid Credentials', res.statusCode === 200 && !!res.data?.token);

    // Test: Login Invalid Password
    res = mockRes();
    await authController.loginUser(
      {
        body: {
          email: testEmail,
          password: 'WrongPassword'
        }
      },
      res
    );
    logTest('Auth: Login Invalid Password Rejection', res.statusCode === 401);

    // 3. Products Catalog Tests
    const allProducts = await Products.find();
    logTest('Products: Catalog Retrieval', allProducts.length > 0, `Count: ${allProducts.length}`);

    let sampleProduct = allProducts[0];
    if (!sampleProduct) {
      sampleProduct = await Products.create({
        productTitle: 'Audit Denim Shirt',
        productPrice: 1499,
        category: 'Fashion',
        Image: 'https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=600'
      });
    }

    // 4. Coupons Engine Tests
    // Test: Apply Invalid Coupon
    res = mockRes();
    await couponController.applyCoupon(
      {
        body: { code: 'NONEXISTENT_COUPON', cartSubtotal: 2000 }
      },
      res
    );
    logTest('Coupons: Invalid Code Rejection', res.statusCode === 404);

    // Seed test coupon if not present
    let testCoupon = await Coupon.findOne({ code: 'AUDIT10' });
    if (!testCoupon) {
      testCoupon = await Coupon.create({
        code: 'AUDIT10',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 500,
        expiryDate: new Date(Date.now() + 86400000)
      });
    }

    // Test: Apply Valid Coupon
    res = mockRes();
    await couponController.applyCoupon(
      {
        body: { code: 'AUDIT10', cartSubtotal: 1000 }
      },
      res
    );
    logTest('Coupons: Valid Code Discount Calculation', res.statusCode === 200 && res.data?.discountAmount === 100);

    // 5. Payment Gateway & Order Placement Flow
    // Test: Initiate Payment Session
    res = mockRes();
    await paymentController.initiatePayment(
      {
        body: { amount: 1999, customerEmail: testEmail, customerPhone: '9876543210' }
      },
      res
    );
    const gatewayOrderId = res.data?.gatewayOrderId;
    const paymentToken = res.data?.paymentToken;
    logTest('Payment: Gateway Session Initiation', res.statusCode === 200 && !!gatewayOrderId);

    // Test: Verify & Place Order
    res = mockRes();
    await paymentController.verifyAndCreateOrder(
      {
        body: {
          gatewayOrderId,
          paymentToken,
          paymentMethod: 'UPI',
          shippingDetails: {
            fullname: 'Audit Buyer',
            email: testEmail,
            phone: '9876543210',
            address: '101, Test Street',
            city: 'Lucknow',
            state: 'Uttar Pradesh',
            pincode: '226021'
          },
          items: [
            {
              productId: sampleProduct._id,
              productTitle: sampleProduct.productTitle,
              productPrice: sampleProduct.productPrice,
              quantity: 2
            }
          ],
          subtotal: sampleProduct.productPrice * 2,
          shippingFee: 0,
          grandTotal: sampleProduct.productPrice * 2
        }
      },
      res
    );
    const placedOrderId = res.data?.order?.orderId;
    logTest('Payment: Verify & Store Order in MongoDB', res.statusCode === 201 && !!placedOrderId, `Order ID: ${placedOrderId}`);

    // 6. Order Tracking Test
    res = mockRes();
    await orderController.trackOrder(
      {
        params: { orderId: placedOrderId }
      },
      res
    );
    logTest('Orders: Live Tracking By Order ID', res.statusCode === 200 && res.data?.order?.orderId === placedOrderId);

    // 7. Admin Overview & Metrics Test
    res = mockRes();
    await adminController.getAdminOverview({}, res);
    logTest('Admin: Live Overview & Revenue Aggregation', res.statusCode === 200 && typeof res.data?.metrics?.totalRevenue === 'number');

    // 8. Reviews System Test
    const newRev = await Review.create({
      productId: sampleProduct._id,
      userName: 'Audit Reviewer',
      rating: 5,
      comment: 'Superb quality and prompt shipment.'
    });
    logTest('Reviews: Post Customer Review', !!newRev._id);

    // 9. Cleanup audit test records
    await User.deleteOne({ email: testEmail });
    await Coupon.deleteOne({ code: 'AUDIT10' });
    await Review.deleteOne({ _id: newRev._id });
    logTest('Audit: Test Data Cleanup', true);

    console.log('\n====================================================');
    console.log(`🏁 AUDIT COMPLETE: ${testResults.filter((t) => t.passed).length}/${testResults.length} Tests Passed`);
    console.log('====================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('Audit Runner Error:', err);
    process.exit(1);
  }
}

runTestSuite();

