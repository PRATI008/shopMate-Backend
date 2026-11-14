const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
dotenv.config()
const app = express()


// middleware
app.use(express.json())
app.use(cors())


const PORT = process.env.PORT || 5000

app.get("/",(req,res)=>{
res.send("hello backend")
})

//db connection

const connectDB = require('./config/db')
connectDB()

const userRouter = require('./routes/userRoute')
app.use('/api/user',userRouter)
const productsRouter = require('./routes/ProductsRoute')
app.use('/api/products',productsRouter)
const contactRouter = require('./routes/contactRoute')
app.use('/api/message',contactRouter)
const orderRouter = require('./routes/orderRoute')
app.use('/api/order', orderRouter)
const reviewRouter = require('./routes/reviewRoute')
app.use('/api/reviews', reviewRouter)


app.listen(5000,()=>{
    console.log("server is running")
})

