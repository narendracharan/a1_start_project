const express=require("express");
const checkRole = require("common/middlewares/checkRole");
const { uploadUserImage } = require("common/helpers/uploadUserImage");

const router=express.Router()
const tokenUserAuth = require("common/middlewares/tokenUserAuth");
const { addPushNotification,notificationRead, getNotificationList, viewNotification, statusChangeOfNotification, deleteNotification, getUserNotification, editPushNotification } = require("../controller/push");


///Notification Routes
/**
 * @swagger
 * /notification/addPushNotification:
 *   post:
 *     summary: Add push notification
 *     description: Create a new push notification with title, description, image upload, and optional scheduling.
 *     tags:
 *       - Notification
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title_en
 *               - description_en
 *             properties:
 *               title_en:
 *                 type: string
 *                 example: New Offer Available
 *               title_ar:
 *                 type: string
 *                 example: عرض جديد متاح
 *               description_en:
 *                 type: string
 *                 example: Get flat 20% off on your next order
 *               description_ar:
 *                 type: string
 *                 example: احصل على خصم 20٪ على طلبك التالي
 *               role:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [User, Seller, Affiliate]
 *                 example: [User, Seller]
 *               schedule:
 *                 type: string
 *                 description: Schedule notification in YYYY-MM-DD HH:mm format
 *                 example: 2025-01-15 14:30
 *               timezone:
 *                 type: string
 *                 example: Asia/Kolkata
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Notification added successfully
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
 *                   example: Notification added successfully
 *                 data:
 *                   type: object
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
 *                   example: Title is required
 *       500:
 *         description: Internal server error
 */
router.post("/addPushNotification",checkRole,tokenUserAuth,uploadUserImage.any(),addPushNotification)

/**
 * @swagger
 * /notification/editPushNotification/{_id}:
 *   put:
 *     summary: Edit Push Notification
 *     tags:
 *       - Notification
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         schema:
 *           type: string
 *         description: Push notification ID
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title_en:
 *                 type: string
 *                 example: New Offer
 *               title_ar:
 *                 type: string
 *                 example: عرض جديد
 *               description_en:
 *                 type: string
 *                 example: Get 20% discount today
 *               description_ar:
 *                 type: string
 *                 example: احصل على خصم 20٪ اليوم
 *               role:
 *                 type: string
 *                 example: user
 *               schedule:
 *                 type: string
 *                 example: "2026-01-10 14:30"
 *               timezone:
 *                 type: string
 *                 example: Asia/Kolkata
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Push notification updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               example:
 *                 success: true
 *                 message: Push notification updated successfully
 *       206:
 *         description: Push notification not found
 *         content:
 *           application/json:
 *             schema:
 *               example:
 *                 success: false
 *                 message: Push notification not found
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               example:
 *                 success: false
 *                 message: Internal Server Error
 */
router.put("/editPushNotification/:_id",checkRole,tokenUserAuth,uploadUserImage.any(),editPushNotification)
/**
 * @swagger
 * /notification/getAllNotification:
 *   patch:
 *     summary: Get push notification list
 *     description: Fetch paginated list of push notifications with search and date filters.
 *     tags:
 *       - Notification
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
 *                 description: Search by title or description (English)
 *                 example: offer
 *               page:
 *                 type: integer
 *                 example: 1
 *               pageSize:
 *                 type: integer
 *                 example: 10
 *               from:
 *                 type: string
 *                 format: date
 *                 description: Filter notifications created from this date
 *                 example: 2025-01-01
 *               to:
 *                 type: string
 *                 format: date
 *                 description: Filter notifications created until this date
 *                 example: 2025-01-31
 *     responses:
 *       200:
 *         description: Notification list fetched successfully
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
 *                   example: Success
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 25
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     pageSize:
 *                       type: integer
 *                       example: 10
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *                     notifications:
 *                       type: array
 *                       items:
 *                         type: object
 *       500:
 *         description: Internal server error
 */
router.patch("/getAllNotification",checkRole,tokenUserAuth,getNotificationList)
/**
 * @swagger
 * /notification/viewNotification/{_id}:
 *   get:
 *     summary: View push notification details
 *     description: Fetch a single push notification by notification ID.
 *     tags:
 *       - Notification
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
 *         description: Push notification ID
 *         example: 64f1c9a3e4b0f3c9a1b2d123
 *     responses:
 *       200:
 *         description: Notification details fetched successfully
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
 *                   example: Success
 *                 data:
 *                   type: object
 *                   properties:
 *                     notification:
 *                       type: object
 *       500:
 *         description: Internal server error
 */
router.get("/viewNotification/:_id",checkRole,tokenUserAuth,viewNotification)

/**
 * @swagger
 * /notification/changeNotificationStatus/{_id}:
 *   get:
 *     summary: Enable or disable push notification
 *     description: Toggle the status of a push notification (active/inactive).
 *     tags:
 *       - Notification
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
 *         description: Push notification ID
 *         example: 64f1c9a3e4b0f3c9a1b2d123
 *     responses:
 *       200:
 *         description: Notification status updated successfully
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
 *                   example: Status Enabled
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: boolean
 *                       example: true
 *       206:
 *         description: Notification not found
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
 *                   example: Notification not found
 *       500:
 *         description: Internal server error
 */
router.get("/changeNotificationStatus/:_id",checkRole,tokenUserAuth,statusChangeOfNotification)

/**
 * @swagger
 * /notification/deleteNotification/{_id}:
 *   delete:
 *     summary: Delete push notification
 *     description: Soft delete a push notification by setting isDeleted to true.
 *     tags:
 *       - Notification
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
 *         description: Push notification ID
 *         example: 64f1c9a3e4b0f3c9a1b2d123
 *     responses:
 *       200:
 *         description: Notification deleted successfully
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
 *                   example: Notification deleted successfully
 *                 data:
 *                   type: object
 *       404:
 *         description: Notification not found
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
 *                   example: Notification not found
 *       500:
 *         description: Internal server error
 */
router.delete("/deleteNotification/:_id",checkRole,tokenUserAuth,deleteNotification)

/**
 * @swagger
 * /notification/getUserNotification:
 *   patch:
 *     summary: Get user notifications
 *     description: Fetch paginated notifications for the logged-in user.
 *     tags:
 *       - Notification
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
 *               page:
 *                 type: integer
 *                 example: 1
 *               pageSize:
 *                 type: integer
 *                 example: 10
 *     responses:
 *       200:
 *         description: User notifications fetched successfully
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
 *                   example: Success
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 12
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     pageSize:
 *                       type: integer
 *                       example: 10
 *                     totalPages:
 *                       type: integer
 *                       example: 2
 *                     notifications:
 *                       type: array
 *                       items:
 *                         type: object
 *       500:
 *         description: Internal server error
 */
router.patch("/getUserNotification",checkRole,tokenUserAuth,getUserNotification)

router.get("/readNotification/:_id",notificationRead)
module.exports=router