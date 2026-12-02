const express=require("express");
const checkRole = require("common/middlewares/checkRole");
const { uploadUserImage } = require("common/helpers/uploadUserImage");

const router=express.Router()
const tokenUserAuth = require("common/middlewares/tokenUserAuth");
const { getDashboardOrder, getWeeklyOrders, getWeeklyRevenue } = require("../controllers/dashboard");

//DashBoards Routes
/**
 * @swagger
 * /analytic/getDashboardsData:
 *   patch:
 *     summary: Get dashboard statistics for orders and users
 *     description: Returns total users, total orders, completed/cancelled/active orders, and total revenue. Supports optional date filters (from/to).
 *     tags:
 *       - Dashboard
 *     security:
 *       - token: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from:
 *                 type: string
 *                 format: date
 *                 description: Start date for filtering (inclusive)
 *               to:
 *                 type: string
 *                 format: date
 *                 description: End date for filtering (inclusive)
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalUser:
 *                       type: integer
 *                     totalOrder:
 *                       type: integer
 *                     cancelOrder:
 *                       type: integer
 *                     completeOrder:
 *                       type: integer
 *                     ActiveOrder:
 *                       type: integer
 *                     totalRevenue:
 *                       type: number
 *       500:
 *         description: Internal server error
 */
router.patch("/getDashboardsData",checkRole,tokenUserAuth,getDashboardOrder)
/**
 * @swagger
 * /analytic/getWeeklyOrder:
 *   patch:
 *     summary: Get weekly orders count
 *     description: Returns the count of orders grouped by weekday. Supports optional date filters (from/to).
 *     tags:
 *       - Dashboard
 *     security:
 *       - token: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from:
 *                 type: string
 *                 format: date
 *                 description: Start date for filtering (inclusive)
 *               to:
 *                 type: string
 *                 format: date
 *                 description: End date for filtering (inclusive)
 *     responses:
 *       200:
 *         description: Weekly order data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     weeklyOrders:
 *                       type: object
 *                       properties:
 *                         mon:
 *                           type: integer
 *                         tue:
 *                           type: integer
 *                         wed:
 *                           type: integer
 *                         thu:
 *                           type: integer
 *                         fri:
 *                           type: integer
 *                         sat:
 *                           type: integer
 *                         sun:
 *                           type: integer
 *       500:
 *         description: Internal server error
 */
router.patch("/getWeeklyOrder",checkRole,tokenUserAuth,getWeeklyOrders)

/**
 * @swagger
 * /analytic/getWeeklyRevenue:
 *   patch:
 *     summary: Get weekly revenue
 *     description: Returns the total revenue of delivered orders grouped by weekday. Supports optional date filters (from/to).
 *     tags:
 *       - Dashboard
 *     security:
 *       - token: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from:
 *                 type: string
 *                 format: date
 *                 description: Start date for filtering (inclusive)
 *               to:
 *                 type: string
 *                 format: date
 *                 description: End date for filtering (inclusive)
 *     responses:
 *       200:
 *         description: Weekly revenue data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     weeklyRevenue:
 *                       type: object
 *                       properties:
 *                         mon:
 *                           type: number
 *                         tue:
 *                           type: number
 *                         wed:
 *                           type: number
 *                         thu:
 *                           type: number
 *                         fri:
 *                           type: number
 *                         sat:
 *                           type: number
 *                         sun:
 *                           type: number
 *       500:
 *         description: Internal server error
 */
router.patch("/getWeeklyRevenue",checkRole,tokenUserAuth,getWeeklyRevenue)




module.exports=router