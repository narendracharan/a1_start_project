const express=require("express");
const checkRole = require("common/middlewares/checkRole");
const { uploadUserImage } = require("common/helpers/uploadUserImage");

const router=express.Router()
const tokenUserAuth = require("common/middlewares/tokenUserAuth");
const { addToCart, getUserCart, updateCartQuantity, removeCart } = require("../controllers/carts");
const { addToOrder, getUserOrder, viewUserOrder, getAdminOrder, viewAdminOrder, deleteOrder, changeOrderStatus, getTransaction, viewTransaction, deleteTransaction } = require("../controllers/order");



//Carts Routes
/**
 * @swagger
 * /order/addToCart:
 *   post:
 *     summary: Add vehicle to cart
 *     description: Allows a logged-in user to add a vehicle to the cart or update quantity if it already exists.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - vehicle
 *               - quantity
 *             properties:
 *               vehicle:
 *                 type: string
 *                 example: "64e9c1a4f5b2c91234567890"
 *                 description: Vehicle ID to add to cart
 *               quantity:
 *                 type: number
 *                 example: 2
 *                 description: Quantity of the vehicle
 *     responses:
 *       200:
 *         description: Vehicle added to cart successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: CART_ADDED
 *                 data:
 *                   type: object
 *                   properties:
 *                     cart:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64ea1234abcd5678ef901234"
 *                         user:
 *                           type: string
 *                           example: "64e9aa11bb22cc33dd44ee55"
 *                         vehicle:
 *                           type: string
 *                           example: "64e9c1a4f5b2c91234567890"
 *                         quantity:
 *                           type: number
 *                           example: 2
 *                         amount:
 *                           type: number
 *                           example: 5000
 *       206:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: PROVIDE_VEHICLE
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.post("/addToCart",checkRole,tokenUserAuth,addToCart)
router.get("/removeCart/:_id",checkRole,tokenUserAuth,removeCart)
/**
 * @swagger
 * /order/getUserCarts:
 *   get:
 *     summary: Get logged-in user's cart
 *     description: Retrieves the cart details of the logged-in user including vehicles, subtotal, total products, and wallet amount.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     responses:
 *       200:
 *         description: Cart fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_CARTS
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         walletAmount:
 *                           type: number
 *                           example: 1500
 *                     cart:
 *                       type: object
 *                       properties:
 *                         subTotal:
 *                           type: number
 *                           example: 25000
 *                         totalProducts:
 *                           type: number
 *                           example: 3
 *                         vehicles:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               cart_id:
 *                                 type: string
 *                                 example: "64ea1234abcd5678ef901234"
 *                               quantity:
 *                                 type: number
 *                                 example: 2
 *                               amount:
 *                                 type: number
 *                                 example: 5000
 *                               vehicle:
 *                                 type: object
 *                                 properties:
 *                                   _id:
 *                                     type: string
 *                                     example: "64e9c1a4f5b2c91234567890"
 *                                   name_en:
 *                                     type: string
 *                                     example: "Toyota Corolla"
 *                                   name_ar:
 *                                     type: string
 *                                     example: "تويوتا كورولا"
 *                                   price:
 *                                     type: number
 *                                     example: 2500
 *                                   auctionPhotos:
 *                                     type: array
 *                                     items:
 *                                       type: string
 *                                   yardPhotos:
 *                                     type: array
 *                                     items:
 *                                       type: string
 *                                   branchPhotos:
 *                                     type: array
 *                                     items:
 *                                       type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.get("/getUserCarts",checkRole,tokenUserAuth,getUserCart)

/**
 * @swagger
 * /order/updateCartQuantity:
 *   put:
 *     summary: Update cart item quantity
 *     description: Updates the quantity of a cart item by cartId or vehicle. If quantity is 0, the item is removed from the cart.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               cartId:
 *                 type: string
 *                 example: "64ea1234abcd5678ef901234"
 *                 description: Cart ID (optional if vehicle is provided)
 *               vehicle:
 *                 type: string
 *                 example: "64e9c1a4f5b2c91234567890"
 *                 description: Vehicle ID (optional if cartId is provided)
 *               quantity:
 *                 type: number
 *                 example: 2
 *                 description: Updated quantity (0 will remove item from cart)
 *     responses:
 *       200:
 *         description: Cart updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Cart updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     cart:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64ea1234abcd5678ef901234"
 *                         user:
 *                           type: string
 *                           example: "64e9aa11bb22cc33dd44ee55"
 *                         vehicle:
 *                           type: string
 *                           example: "64e9c1a4f5b2c91234567890"
 *                         quantity:
 *                           type: number
 *                           example: 2
 *                         amount:
 *                           type: number
 *                           example: 5000
 *       206:
 *         description: Cart or vehicle not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Cart not found
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Internal Server Error
 */
router.put("/updateCartQuantity",checkRole,tokenUserAuth,updateCartQuantity)



//Order Routes
/**
 * @swagger
 * /order/addToOrder:
 *   post:
 *     summary: Place an order
 *     description: Create a new order from cart or direct vehicle purchase. Supports Order and Offer types.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - vehicle
 *               - address
 *               - paymentMethod
 *               - transactionDate
 *               - transactionId
 *               - transactionStatus
 *               - amount
 *               - orderType
 *             properties:
 *               vehicle:
 *                 type: array
 *                 description: List of vehicles in the order
 *                 items:
 *                   type: object
 *                   required:
 *                     - vehicle
 *                     - quantity
 *                     - amount
 *                   properties:
 *                     vehicle:
 *                       type: string
 *                       example: "64e9c1a4f5b2c91234567890"
 *                     quantity:
 *                       type: number
 *                       example: 2
 *                     amount:
 *                       type: number
 *                       example: 5000
 *               amount:
 *                 type: number
 *                 example: 10000
 *               offerAmount:
 *                 type: number
 *                 example: 9000
 *               paymentMethod:
 *                 type: string
 *                 enum: [COD, E-Wallet, Card, Others]
 *                 example: Card
 *               transactionDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-01-10T10:30:00Z"
 *               transactionId:
 *                 type: string
 *                 example: "TXN123456789"
 *               transactionStatus:
 *                 type: string
 *                 enum: [Successful, Cancelled, Pending]
 *                 example: Successful
 *               address:
 *                 type: string
 *                 example: "64ea1234abcd5678ef901234"
 *                 description: Address ID
 *               orderType:
 *                 type: string
 *                 enum: [Order, Offer]
 *                 example: Order
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 example: "john@example.com"
 *               mobileNumber:
 *                 type: string
 *                 example: "9876543210"
 *               notes:
 *                 type: string
 *                 example: "Please deliver between 10am-5pm"
 *     responses:
 *       200:
 *         description: Order placed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Order placed successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64ebcdef1234567890abcd12"
 *                         orderId:
 *                           type: string
 *                           example: "#0023"
 *                         orderType:
 *                           type: string
 *                           example: Order
 *                         amount:
 *                           type: number
 *                           example: 10000
 *                         transactionStatus:
 *                           type: string
 *                           example: Pending
 *       206:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: INVALID_PAYMENT_METHOD
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.post("/addToOrder",checkRole,tokenUserAuth,addToOrder)

/**
 * @swagger
 * /order/getMyOrders:
 *   patch:
 *     summary: Get logged-in user's orders
 *     description: Retrieves all orders of the logged-in user with vehicle details. Supports optional status filter.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: Pending
 *                 description: Filter orders by status
 *     responses:
 *       200:
 *         description: Orders fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_ORDER
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64ebcdef1234567890abcd12"
 *                           orderId:
 *                             type: string
 *                             example: "#0023"
 *                           orderType:
 *                             type: string
 *                             example: Order
 *                           status:
 *                             type: string
 *                             example: Pending
 *                           totalAmount:
 *                             type: number
 *                             example: 10000
 *                           offerPrice:
 *                             type: number
 *                             example: 9500
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           address:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               phoneNumber:
 *                                 type: string
 *                               city:
 *                                 type: string
 *                           tracking:
 *                             type: object
 *                             properties:
 *                               status:
 *                                 type: string
 *                                 example: Pending
 *                               message:
 *                                 type: string
 *                                 example: Order placed
 *                               date:
 *                                 type: string
 *                                 format: date-time
 *                           vehicles:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 quantity:
 *                                   type: number
 *                                   example: 2
 *                                 amount:
 *                                   type: number
 *                                   example: 5000
 *                                 vehicle:
 *                                   type: object
 *                                   properties:
 *                                     name_en:
 *                                       type: string
 *                                       example: Toyota
 *                                     name_ar:
 *                                       type: string
 *                                       example: تويوتا
 *                                     price:
 *                                       type: number
 *                                       example: 2500
 *                                     auctionPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     yardPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     branchPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.patch("/getMyOrders",checkRole,tokenUserAuth,getUserOrder)
/**
 * @swagger
 * /order/viewUserOrder/{id}:
 *   get:
 *     summary: View single order details
 *     description: Fetch detailed information of a specific order by order ID for the logged-in user.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "64ebcdef1234567890abcd12"
 *         description: Order MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Order fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_ORDER
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       type: array
 *                       description: Aggregated order data
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64ebcdef1234567890abcd12"
 *                           orderId:
 *                             type: string
 *                             example: "#0023"
 *                           orderType:
 *                             type: string
 *                             example: Order
 *                           status:
 *                             type: string
 *                             example: Pending
 *                           totalAmount:
 *                             type: number
 *                             example: 10000
 *                           offerPrice:
 *                             type: number
 *                             example: 9500
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           address:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               phoneNumber:
 *                                 type: string
 *                               city:
 *                                 type: string
 *                               country:
 *                                 type: string
 *                           tracking:
 *                             type: object
 *                             properties:
 *                               status:
 *                                 type: string
 *                                 example: Pending
 *                               message:
 *                                 type: string
 *                                 example: Order placed
 *                               date:
 *                                 type: string
 *                                 format: date-time
 *                           vehicles:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 quantity:
 *                                   type: number
 *                                   example: 2
 *                                 amount:
 *                                   type: number
 *                                   example: 5000
 *                                 vehicle:
 *                                   type: object
 *                                   properties:
 *                                     name_en:
 *                                       type: string
 *                                       example: Toyota
 *                                     name_ar:
 *                                       type: string
 *                                       example: تويوتا
 *                                     price:
 *                                       type: number
 *                                       example: 2500
 *                                     auctionPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     yardPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     branchPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.get("/viewUserOrder/:_id",checkRole,tokenUserAuth,viewUserOrder)
/**
 * @swagger
 * /order/getAdminOrder:
 *   patch:
 *     summary: Get admin order list
 *     description: Retrieve paginated list of orders for admin with search, status, and date range filters.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               search:
 *                 type: string
 *                 example: "#0023"
 *                 description: Search by orderId or user full name
 *               status:
 *                 type: string
 *                 example: Pending
 *                 description: Filter orders by status
 *               from:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-01"
 *                 description: Start date filter (createdAt)
 *               to:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-31"
 *                 description: End date filter (createdAt)
 *               page:
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *     responses:
 *       200:
 *         description: Orders fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_ORDER
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                       example: 45
 *                     totalPage:
 *                       type: number
 *                       example: 5
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     order:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64ebcdef1234567890abcd12"
 *                           orderId:
 *                             type: string
 *                             example: "#0023"
 *                           status:
 *                             type: string
 *                             example: Pending
 *                           orderType:
 *                             type: string
 *                             example: Order
 *                           amount:
 *                             type: number
 *                             example: 10000
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           user:
 *                             type: object
 *                             properties:
 *                               fullName:
 *                                 type: string
 *                                 example: John Doe
 *                               email:
 *                                 type: string
 *                                 example: john@example.com
 *                               mobileNumber:
 *                                 type: string
 *                                 example: "9876543210"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.patch("/getAdminOrder",checkRole,tokenUserAuth,getAdminOrder)
/**
 * @swagger
 * /order/viewAdminOrder/{id}:
 *   get:
 *     summary: View admin order details
 *     description: Retrieve complete order details for admin including vehicles, categories, user info, tracking, and address.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "64ebcdef1234567890abcd12"
 *         description: Order MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Order fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_ORDER
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       type: array
 *                       description: Aggregated admin order data
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64ebcdef1234567890abcd12"
 *                           orderId:
 *                             type: string
 *                             example: "#0023"
 *                           orderType:
 *                             type: string
 *                             example: Order
 *                           status:
 *                             type: string
 *                             example: Pending
 *                           totalAmount:
 *                             type: number
 *                             example: 12000
 *                           offerPrice:
 *                             type: number
 *                             example: 10000
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           address:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               phoneNumber:
 *                                 type: string
 *                               city:
 *                                 type: string
 *                               country:
 *                                 type: string
 *                               address:
 *                                 type: string
 *                           tracking:
 *                             type: object
 *                             properties:
 *                               status:
 *                                 type: string
 *                                 example: Pending
 *                               message:
 *                                 type: string
 *                                 example: Order placed
 *                               date:
 *                                 type: string
 *                                 format: date-time
 *                           vehicles:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 quantity:
 *                                   type: number
 *                                   example: 1
 *                                 amount:
 *                                   type: number
 *                                   example: 6000
 *                                 vehicle:
 *                                   type: object
 *                                   properties:
 *                                     name_en:
 *                                       type: string
 *                                       example: Toyota Corolla
 *                                     name_ar:
 *                                       type: string
 *                                       example: تويوتا كورولا
 *                                     price:
 *                                       type: number
 *                                       example: 6000
 *                                     auctionPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     yardPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     branchPhotos:
 *                                       type: array
 *                                       items:
 *                                         type: string
 *                                     category:
 *                                       type: array
 *                                       items:
 *                                         type: object
 *                                         properties:
 *                                           name_en:
 *                                             type: string
 *                                             example: Sedan
 *                                           name_ar:
 *                                             type: string
 *                                             example: سيدان
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.get("/viewAdminOrder/:_id",checkRole,tokenUserAuth,viewAdminOrder)

/**
 * @swagger
 * /order/deleteOrder/{id}:
 *   delete:
 *     summary: Delete order (soft delete)
 *     description: Soft deletes an order by setting isDeleted to true.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "64ebcdef1234567890abcd12"
 *         description: Order MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Order deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: DELETED_ORDER
 *                 data:
 *                   type: object
 *                   example: {}
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: ORDER_NOT_FOUND
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.delete("/deleteOrder/:_id",checkRole,tokenUserAuth,deleteOrder)
/**
 * @swagger
 * /order/changeOrderStatus/{id}:
 *   put:
 *     summary: Change order status
 *     description: Update the status of an order and add a tracking entry.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "64ebcdef1234567890abcd12"
 *         description: Order MongoDB ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - Pending
 *                   - Confirmed
 *                   - Shipped
 *                   - Delivered
 *                   - Cancelled
 *                   - Returned
 *                 example: Confirmed
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: ORDER_STATUS
 *                 data:
 *                   type: object
 *                   example: {}
 *       206:
 *         description: Invalid order status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: INVALID_ORDER_STATUS
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: ORDER_NOT_FOUND
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.put("/changeOrderStatus/:_id",checkRole,tokenUserAuth,changeOrderStatus)

/// Transaction Routes
/**
 * @swagger
 * /order/getTransaction:
 *   patch:
 *     summary: Get transaction list
 *     description: Fetch paginated transactions with optional search and status filter.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               search:
 *                 type: string
 *                 example: "#ORD001"
 *                 description: Search by order ID or user full name
 *               status:
 *                 type: string
 *                 example: Successful
 *                 description: Transaction status
 *               page:
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *     responses:
 *       200:
 *         description: Transaction list fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_TRANSACTION
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                       example: 25
 *                     totalPage:
 *                       type: number
 *                       example: 3
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     transaction:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64ecabcd1234567890abcd12"
 *                           amount:
 *                             type: number
 *                             example: 1500
 *                           status:
 *                             type: string
 *                             example: Successful
 *                           paymentMethod:
 *                             type: string
 *                             example: Card
 *                           transactionId:
 *                             type: string
 *                             example: "TXN123456"
 *                           user:
 *                             type: object
 *                             properties:
 *                               fullName:
 *                                 type: string
 *                                 example: John Doe
 *                               email:
 *                                 type: string
 *                                 example: john@example.com
 *                               mobileNumber:
 *                                 type: string
 *                                 example: "9876543210"
 *                           order:
 *                             type: object
 *                             properties:
 *                               orderId:
 *                                 type: string
 *                                 example: "#0012"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.patch("/getTransaction",checkRole,tokenUserAuth,getTransaction)
/**
 * @swagger
 * /order/viewTransaction/{_id}:
 *   get:
 *     summary: View transaction details
 *     description: Fetch a single transaction with user and order details by transaction ID.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *         example: 64ecabcd1234567890abcd12
 *     responses:
 *       200:
 *         description: Transaction fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: GET_TRANSACTION
 *                 data:
 *                   type: object
 *                   properties:
 *                     transaction:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64ecabcd1234567890abcd12"
 *                           amount:
 *                             type: number
 *                             example: 1200
 *                           status:
 *                             type: string
 *                             example: Successful
 *                           paymentMethod:
 *                             type: string
 *                             example: Card
 *                           transactionId:
 *                             type: string
 *                             example: "TXN987654"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           user:
 *                             type: object
 *                             properties:
 *                               fullName:
 *                                 type: string
 *                                 example: John Doe
 *                               email:
 *                                 type: string
 *                                 example: john@example.com
 *                               phoneNumber:
 *                                 type: string
 *                                 example: "9876543210"
 *                           order:
 *                             type: object
 *                             properties:
 *                               orderId:
 *                                 type: string
 *                                 example: "#0015"
 *       404:
 *         description: Transaction not found
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.get("/viewTransaction/:_id",checkRole,tokenUserAuth,viewTransaction)
/**
 * @swagger
 * /order/deleteTransaction/{id}:
 *   delete:
 *     summary: Delete transaction
 *     description: Soft delete a transaction by setting isDeleted to true.
 *     tags:
 *       - Order
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *         example: 64ecabcd1234567890abcd12
 *     responses:
 *       200:
 *         description: Transaction deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: DELETED_TRANSACTION
 *                 data:
 *                   type: object
 *                   example: {}
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: SERVER_ERROR
 */
router.delete("/deleteTransaction/:_id",checkRole,tokenUserAuth,deleteTransaction)
module.exports=router