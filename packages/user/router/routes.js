const checkRole = require("common/middlewares/checkRole");
const express=require("express");
const { getContent, editContent, deleteContent, viewContent } = require("../controllers/contentManagement");
const { changeStatusOfTicket, getMyTicket, replyOfTicket,deleteTicket, viewSupport, getAllSupports, createTicket, changeStatusOfTicketByAdmin } = require("../controllers/helpSupport");
const tokenUserAuth = require("common/middlewares/tokenUserAuth");
const { addEmployee, getUsers, viewUser, changeStatusOfUser, deleteUser, editEmployee, getAdminBankDetails } = require("../controllers/userManagment");
const { addToWish, getUserWish } = require("../controllers/wish");
const { addUserAddress, getUserAddress, editUserAddress, deleteAddress } = require("../controllers/address");
const { addFAQ, getAdminFAQ, getFAQ, editFAQ, viewFAQ, deleteFAQ } = require("../controllers/faq");
const router=express.Router()


/**
 * @swagger
 * /user/getContent:
 *   patch:
 *     summary: Retrieve content
 *     description: Fetches content based on the provided type. If no type is provided, all content is returned.
 *     tags:
 *       - Content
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
 *               type:
 *                 type: string
 *                 description: Content type filter
 *                 enum:
 *                   - About Us
 *                   - T&C
 *                   - Privacy Policy
 *                   - Contact-Us
 *     responses:
 *       200:
 *         description: Content fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: object
 *                   properties:
 *                     content:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 64f1a7b2d5a3e3e2b7b8c9d1
 *                           type:
 *                             type: string
 *                             example: About Us
 *                           title_en:
 *                             type: string
 *                             example: About Us
 *                           contents_en:
 *                             type: string
 *                             example: This is the content for About Us.
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Internal Server Error
 */
router.patch(
  "/getContent",
  checkRole,
  //  tokenUserAuth,
  getContent,
);

/**
 * @swagger
 * /user/viewContent/{_id}:
 *   get:
 *     summary: View content details
 *     description: Fetch content details by content ID.
 *     tags:
 *       - Content
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Content ID
 *         schema:
 *           type: string
 *           example: 64f1c2a9e4b0a123456789ab
 *     responses:
 *       200:
 *         description: Content fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Content view successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     content:
 *                       type: object
 *       404:
 *         description: Content not found
 *       500:
 *         description: Internal server error
 */
router.get("/viewContent/:_id",checkRole,tokenUserAuth,viewContent)
router.get("/getAdminBankDetails",getAdminBankDetails)
/**
 * @swagger
 * /user/editContent:
 *   put:
 *     summary: Edit content
 *     description: Updates an existing content entry by its ID.
 *     tags:
 *       - Content
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               contentId:
 *                 type: string
 *               title_en:
 *                 type: string
 *                 example: "Updated About Us"
 *               contents_en:
 *                 type: string
 *                 example: "This is the updated  content for About Us."
 *     responses:
 *       200:
 *         description: Content updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Content updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     content:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64f1a7b2d5a3e3e2b7b8c9d1"
 *                         type:
 *                           type: string
 *                           example: "about_us"
 *                         title_en:
 *                           type: string
 *                           example: "Updated About Us"
 *                         contents_en:
 *                           type: string
 *                           example: "This is the updated  content for About Us."
 *
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.put(
  "/editContent",
  checkRole,
  //  tokenUserAuth,
  editContent,
);
/**
 * @swagger
 * /user/deleteContent/{id}:
 *   delete:
 *     summary: Delete content
 *     description: Deletes a content entry by its ID.
 *     tags:
 *       - Content
 *     security:
 *      - apiKeyAuth: []
 *      - userType: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the content to delete
 *     responses:
 *       200:
 *         description: Content deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Content deleted"
 *                 data:
 *                   type: object
 *                   example: {}
 *
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.delete(
  "/deleteContent/:id",
  checkRole,
  //  tokenUserAuth,
  deleteContent,
);

/**
 * @swagger
 * /user/createTicket:
 *   post:
 *     summary: Create a support request
 *     description: Allows users to submit a support request with their details and message.
 *     tags:
 *       - Support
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
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "John Doe"
 *                 description: Full name of the user.
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "johndoe@example.com"
 *                 description: Email address of the user.
 *               subject:
 *                 type: string
 *                 example: "Account issue"
 *                 description: Subject of the support request.
 *               message:
 *                 type: string
 *                 example: "I need help with my account."
 *                 description: The message describing the support request.
 *
 *     responses:
 *       201:
 *         description: Support request created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Support request created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "65afc1234567890abcde1234"
 *                     fullName:
 *                       type: string
 *                       example: "John Doe"
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: "johndoe@example.com"
 *                     phoneNumber:
 *                       type: string
 *                       example: "1234567890"
 *                     countryCode:
 *                       type: string
 *                       example: "+1"
 *                     message:
 *                       type: string
 *                       example: "I need help with my account."
 *                     status:
 *                       type: string
 *                       enum:
 *                         - Open
 *                         - In Progress
 *                         - Closed
 *                       example: "Open"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *
 *       400:
 *         description: Validation error, missing or invalid fields.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid email format"
 *
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.post("/createTicket", checkRole, tokenUserAuth, createTicket);

/**
 * @swagger
 * /user/getAllSupports:
 *   patch:
 *     summary: Retrieve a paginated list of support requests
 *     description: Fetches a list of support requests with optional filters for status, date range, and search query.
 *     tags:
 *       - Support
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
 *                 example: "John"
 *                 description: Search support requests by full name.
 *               page:
 *                 type: number
 *                 example: 1
 *                 description: Page number for pagination.
 *               pageSize:
 *                 type: number
 *                 example: 10
 *                 description: Number of records per page.
 *               date:
 *                 type: date
 *                 format: date
 *                 example: "2024-01-01"
 *                 description: Filter by date
 *               status:
 *                 type: string
 *                 example: Pending, Open ,Resolved
 *                 description: Filter by status
 *               type:
 *                 type: string
 *                 example: Query, Suggestion, UserRequest
 *               role:
 *                 type: string
 *                 example: User,Seller
 *     responses:
 *       200:
 *         description: Support requests retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Help & Support listing fetched successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                       example: 100
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     totalPages:
 *                       type: number
 *                       example: 10
 *                     supportRequests:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "65afc1234567890abcde1234"
 *                           fullName:
 *                             type: string
 *                             example: "John Doe"
 *                           email:
 *                             type: string
 *                             format: email
 *                             example: "johndoe@example.com"
 *                           phoneNumber:
 *                             type: string
 *                             example: "1234567890"
 *                           countryCode:
 *                             type: string
 *                             example: "+1"
 *                           message:
 *                             type: string
 *                             example: "I need help with my account."
 *                           status:
 *                             type: string
 *                             example: "High"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.patch("/getAllSupports", checkRole, tokenUserAuth, getAllSupports);

/**
 * @swagger
 * /user/viewSupport/{id}:
 *   get:
 *     summary: Retrieve details of a specific support request
 *     description: Fetches the details of a support request based on the provided ID.
 *     tags:
 *       - Support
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
 *         example: "65afc1234567890abcde1234"
 *         description: The ID of the support request to retrieve.
 *     responses:
 *       200:
 *         description: Support request details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Query details fetched successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     query:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "65afc1234567890abcde1234"
 *                         fullName:
 *                           type: string
 *                           example: "John Doe"
 *                         email:
 *                           type: string
 *                           format: email
 *                           example: "johndoe@example.com"
 *                         phoneNumber:
 *                           type: string
 *                           example: "1234567890"
 *                         countryCode:
 *                           type: string
 *                           example: "+1"
 *                         message:
 *                           type: string
 *                           example: "I need help with my account."
 *                         status:
 *                           type: string
 *                           example: "High"
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: Query not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Query not found"
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.get("/viewSupport/:id", checkRole, tokenUserAuth, viewSupport);

/**
 * @swagger
 * /user/deleteTicket/{id}:
 *   delete:
 *     summary: Soft delete a support request
 *     description: Marks a support request as deleted by setting `isDeleted` to true.
 *     tags:
 *       - Support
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
 *         example: "65afc1234567890abcde1234"
 *         description: The ID of the support request to delete.
 *     responses:
 *       200:
 *         description: Support request deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Query deleted successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     details:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "65afc1234567890abcde1234"
 *                         fullName:
 *                           type: string
 *                           example: "John Doe"
 *                         email:
 *                           type: string
 *                           format: email
 *                           example: "johndoe@example.com"
 *                         message:
 *                           type: string
 *                           example: "I need help with my account."
 *                         status:
 *                           type: string
 *                         isDeleted:
 *                           type: boolean
 *                           example: true
 *       404:
 *         description: Query not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Query not found"
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.delete("/deleteTicket/:id", checkRole, tokenUserAuth, deleteTicket);
// /**
//  * @swagger
//  * /user/changeStatusOfTicket/{id}:
//  *   get:
//  *     summary: Change Support Ticket status
//  *     description: Change Support Ticket status
//  *     tags:
//  *       - Support
//  *     security:
//  *       - token: []
//  *       - role: []
//  *       - language: []
//  *     parameters:
//  *       - in: path
//  *         name: id
//  *         required: true
//  *         schema:
//  *           type: string
//  *         example: "65afc1234567890abcde1234"
//  *         description: The ID of the support request.
//  *     responses:
//  *       200:
//  *         description: Support requests retrieved successfully.
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 status:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: "Help & Support listing fetched successfully"
//  *                 data:
//  *                   type: object
//  *                   properties:
//  *                     total:
//  *                       type: number
//  *                       example: 100
//  *                     page:
//  *                       type: number
//  *                       example: 1
//  *                     pageSize:
//  *                       type: number
//  *                       example: 10
//  *                     totalPages:
//  *                       type: number
//  *                       example: 10
//  *                     supportRequests:
//  *                       type: array
//  *                       items:
//  *                         type: object
//  *                         properties:
//  *                           _id:
//  *                             type: string
//  *                             example: "65afc1234567890abcde1234"
//  *                           fullName:
//  *                             type: string
//  *                             example: "John Doe"
//  *                           email:
//  *                             type: string
//  *                             format: email
//  *                             example: "johndoe@example.com"
//  *                           message:
//  *                             type: string
//  *                             example: "I need help with my account."
//  *                           status:
//  *                             type: string
//  *                             example: "High"
//  *                           createdAt:
//  *                             type: string
//  *                             format: date-time
//  *       500:
//  *         description: Internal Server Error.
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 status:
//  *                   type: boolean
//  *                   example: false
//  *                 message:
//  *                   type: string
//  *                   example: "Internal Server Error"
//  */
// router.get(
//   "/changeStatusOfTicket/:id",
//   checkRole,
//   tokenUserAuth,
//   changeStatusOfTicket,
// );

/**
 * @swagger
 * /user/getMyTicket:
 *   get:
 *     summary: To view the query detail using token
 *     description: User can see our help and support detail
 *     tags:
 *       - Support
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *
 *     responses:
 *       200:
 *         description: Success.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Success
 *
 *
 *       500:
 *         description: Internal Server Error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal Server Error"
 */
router.get("/getMyTicket", checkRole, tokenUserAuth, getMyTicket);
/**
 * @swagger
 * /user/replyOfTicket:
 *   post:
 *     summary: Reply to a support ticket
 *     tags:
 *       - Support
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - reply
 *             properties:
 *               id:
 *                 type: string
 *                 description: Ticket ID
 *                 example: 65b12ab34567890cde123456
 *               reply:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - message
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: We are reviewing your issue and will get back to you shortly.
 *     responses:
 *       200:
 *         description: Ticket replied successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Replied successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     ticket:
 *                       type: object
 *       206:
 *         description: Reply message is required
 *       400:
 *         description: Empty message is not allowed
 *       404:
 *         description: Ticket not found
 *       500:
 *         description: Internal server error
 */
router.post("/replyOfTicket", checkRole, tokenUserAuth, replyOfTicket);

/**
 * @swagger
 * /user/changeStatusOfTicketByAdmin:
 *   patch:
 *     summary: To change the status of ticket by admin
 *     description: Allows an admin to reply to a user ticket.
 *     tags:
 *       - Support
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
 *             properties:
 *               id:
 *                 type: string
 *                 example: 683806ab444f4b07f0cb0dd3
 *                 description: ID of the ticket
 *               status:
 *                 type: string
 *                 example: Solved for closed the ticket by admin
 *
 *     responses:
 *       200:
 *         description: Status changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Status changed successfully
 *
 *
 *
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Internal Server Error
 */
router.patch(
  "/changeStatusOfTicketByAdmin",
  checkRole,
  tokenUserAuth,
  changeStatusOfTicketByAdmin,
);

///User Routes
/**
 * @swagger
 * /user/addEmployee:
 *   post:
 *     summary: Add new employee
 *     description: Create a new employee with personal, work, and login details.
 *     tags:
 *       - User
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
 *               - password
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "Narendra Charan"
 *               userName:
 *                 type: string
 *                 example: "narendra"
 *               lastName:
 *                 type: string
 *                 example: "Charan"
 *               email:
 *                 type: string
 *                 example: "narendra@example.com"
 *               countryCode:
 *                 type: string
 *                 example: "91"
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 example: "Test@123"
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Other]
 *                 example: "Male"
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 example: "1995-08-15"
 *               joinDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *               address:
 *                 type: string
 *                 example: "Bangalore, India"
 *               branch:
 *                 type: string
 *                 example: "65a1b3f9c3d2a81234567890"
 *               designation:
 *                 type: string
 *                 example: "Software Engineer"
 *               permission:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["dashboard", "cases", "reports"]
 *               assignedTasks:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Task A", "Task B"]
 *               employeeType:
 *                 type: string
 *                 example: "Full Time"
 *               status:
 *                 type: boolean
 *                 example: true
 *               workLocation:
 *                 type: string
 *                 example: "Office"
 *               shift:
 *                 type: string
 *                 example: "Morning"
 *     responses:
 *       201:
 *         description: Employee created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee Created Successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     employee:
 *                       type: object
 *       200:
 *         description: Validation or duplicate error
 *       500:
 *         description: Internal server error
 */
router.post("/addEmployee", checkRole,
  tokenUserAuth,addEmployee)

/**
 * @swagger
 * /user/getUsers:
 *   post:
 *     summary: Get users by role with pagination & search
 *     description: Fetch users list based on role, search keyword, and pagination.
 *     tags:
 *       - User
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
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 example: "Employee"
 *               search:
 *                 type: string
 *                 example: "john"
 *               page:
 *                 type: integer
 *                 example: 1
 *               pageSize:
 *                 type: integer
 *                 example: 10
 *               from:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *               to:
 *                 type: string
 *                 format: date
 *                 example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Users fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "All data fetch successfully"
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
 *                     totalPage:
 *                       type: integer
 *                       example: 3
 *                     users:
 *                       type: array
 *                       items:
 *                         type: object
 *       206:
 *         description: Role is required
 *       500:
 *         description: Internal server error
 */
router.patch("/getUsers",checkRole,
  tokenUserAuth,getUsers)

  /**
 * @swagger
 * /user/viewUser/{_id}:
 *   get:
 *     summary: View user details
 *     description: Get single user details by user ID along with branch information.
 *     tags:
 *       - User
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
 *         description: User ID
 *         example: "65a1b3f9c3d2a81234567890"
 *     responses:
 *       200:
 *         description: User fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Success"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "65a1b3f9c3d2a81234567890"
 *                         fullName:
 *                           type: string
 *                           example: "Narendra Charan"
 *                         email:
 *                           type: string
 *                           example: "narendra@example.com"
 *                         role:
 *                           type: string
 *                           example: "Employee"
 *                         branchData:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               name_en:
 *                                 type: string
 *                                 example: "Bangalore Branch"
 *                               name_ar:
 *                                 type: string
 *                                 example: "فرع بنغالور"
 *       206:
 *         description: No user found
 *       500:
 *         description: Internal server error
 */
router.get("/viewUser/:_id",checkRole,
  tokenUserAuth,viewUser)  

/**
 * @swagger
 * /user/changeUserStatus/{_id}:
 *   patch:
 *     summary: Change user account status
 *     description: Enable or disable a user account by toggling the status.
 *     tags:
 *       - User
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
 *         description: User ID
 *         example: "65a1b3f9c3d2a81234567890"
 *     responses:
 *       200:
 *         description: User status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Active Account"
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: boolean
 *                       example: true
 *       206:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get("/changeUserStatus/:_id",checkRole,
  tokenUserAuth,changeStatusOfUser)  

/**
 * @swagger
 * /user/deleteUser/{_id}:
 *   delete:
 *     summary: Delete user
 *     description: Soft delete a user by setting isDeleted to true.
 *     tags:
 *       - User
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
 *         description: User ID
 *         example: "65a1b3f9c3d2a81234567890"
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "User deleted successfully"
 *                 data:
 *                   type: object
 *                   example: {}
 *       500:
 *         description: Internal server error
 */
router.delete("/deleteUser/:_id",checkRole,
  tokenUserAuth,deleteUser)

/**
 * @swagger
 * /user/editEmployee/{_id}:
 *   put:
 *     summary: Edit employee details
 *     description: Update employee personal, work, and login information.
 *     tags:
 *       - User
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
 *         description: Employee ID
 *         example: "65a1b3f9c3d2a81234567890"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "Narendra Charan"
 *               userName:
 *                 type: string
 *                 example: "narendra"
 *               lastName:
 *                 type: string
 *                 example: "Charan"
 *               email:
 *                 type: string
 *                 example: "narendra@example.com"
 *               countryCode:
 *                 type: string
 *                 example: "91"
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 example: "NewPass@123"
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Other]
 *                 example: "Male"
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 example: "1995-08-15"
 *               joinDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *               address:
 *                 type: string
 *                 example: "Bangalore, India"
 *               branch:
 *                 type: string
 *                 example: "65a1b3f9c3d2a81234567890"
 *               designation:
 *                 type: string
 *                 example: "Senior Engineer"
 *               permission:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["dashboard", "reports"]
 *               assignedTasks:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Task A", "Task B"]
 *               employeeType:
 *                 type: string
 *                 example: "Full Time"
 *               status:
 *                 type: boolean
 *                 example: true
 *               workLocation:
 *                 type: string
 *                 example: "Remote"
 *               shift:
 *                 type: string
 *                 example: "Night"
 *     responses:
 *       201:
 *         description: Employee updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee update Successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     employee:
 *                       type: object
 *       206:
 *         description: Invalid phone number or validation error
 *       200:
 *         description: Duplicate email or phone
 *       500:
 *         description: Internal server error
 */
router.put("/editEmployee/:_id",checkRole,
  tokenUserAuth,editEmployee)  
module.exports=router

/**
 * @swagger
 * /user/addToWish/{_id}:
 *   post:
 *     summary: Add or remove vehicle from wishlist
 *     description: Toggle wishlist status for a vehicle. If already in wishlist, it will be removed; otherwise, it will be added.
 *     tags:
 *       - Wishlist
 *     security:
 *       - token: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vehicle ID
 *         example: 65f2c9c7a8d4a91234567890
 *     responses:
 *       201:
 *         description: Vehicle added to wishlist
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Vehcile added in wishlist.
 *                 data:
 *                   type: object
 *                   properties:
 *                     wish:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         user:
 *                           type: string
 *                         vehicle:
 *                           type: string
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *       200:
 *         description: Vehicle removed from wishlist
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Vehicle removed from wishlist.
 *                 data:
 *                   type: object
 *                   example: {}
 *       400:
 *         description: Invalid vehicle ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Vehicle not found
 *       500:
 *         description: Internal server error
 */
router.post("/addToWish/:_id",checkRole,tokenUserAuth,addToWish)

/**
 * @swagger
 * /user/getMyWish:
 *   patch:
 *     summary: Get user wishlist
 *     description: Fetch paginated wishlist items for the logged-in user.
 *     tags:
 *       - Wishlist
 *     security:
 *       - token: []
 *       - language: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *     responses:
 *       200:
 *         description: Wishlist fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: object
 *                   properties:
 *                     wish:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           vehicle:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                               name_en:
 *                                 type: string
 *                                 example: "Fortuner"
 *                               price:
 *                                 type: number
 *                                 example: 2500000
 *                               discountPrice:
 *                                 type: number
 *                               mainImage:
 *                                 type: string
 *                               isFavorite:
 *                                 type: boolean
 *                                 example: true
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     total:
 *                       type: number
 *                       example: 5
 *                     totalPages:
 *                       type: number
 *                       example: 1
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.patch("/getMyWish",checkRole,tokenUserAuth,getUserWish)


//Address Routes
/**
 * @swagger
 * /user/addAddress:
 *   post:
 *     summary: Add user address
 *     description: Add a new address for the logged-in user
 *     tags:
 *       - Address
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
 *               - name
 *               - email
 *               - phoneNumber
 *               - city
 *               - country
 *               - pinCode
 *               - address
 *               - countryCode
 *             properties:
 *               name:
 *                 type: string
 *                 example: Narendra Charan
 *               email:
 *                 type: string
 *                 example: narendra.charan@example.com
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               city:
 *                 type: string
 *                 example: Bengaluru
 *               country:
 *                 type: string
 *                 example: India
 *               pinCode:
 *                 type: string
 *                 example: "560001"
 *               address:
 *                 type: string
 *                 example: "12, MG Road, Near Metro Station"
 *               countryCode:
 *                 type: string
 *                 example: "+91"
 *               state:
 *                 type: string
 *                 example: Karnataka
 *     responses:
 *       200:
 *         description: Address added successfully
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
 *                   example: Address added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     address:
 *                       type: object
 *       206:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post("/addAddress",checkRole,tokenUserAuth,addUserAddress)

/**
 * @swagger
 * /user/getUserAddress:
 *   get:
 *     summary: Get user addresses
 *     description: Fetch all addresses of the logged-in user (latest first)
 *     tags:
 *       - Address
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     responses:
 *       200:
 *         description: Addresses fetched successfully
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
 *                   example: Address list fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     address:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 64b8c1f9e123456789abcd12
 *                           name:
 *                             type: string
 *                             example: Narendra Charan
 *                           email:
 *                             type: string
 *                             example: narendra.charan@example.com
 *                           phoneNumber:
 *                             type: string
 *                             example: "9876543210"
 *                           city:
 *                             type: string
 *                             example: Bengaluru
 *                           country:
 *                             type: string
 *                             example: India
 *                           pinCode:
 *                             type: string
 *                             example: "560001"
 *                           address:
 *                             type: string
 *                             example: "12, MG Road, Near Metro Station"
 *                           countryCode:
 *                             type: string
 *                             example: "+91"
 *                           state:
 *                             type: string
 *                             example: Karnataka
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get("/getUserAddress",checkRole,tokenUserAuth,getUserAddress)
/**
 * @swagger
 * /user/editUserAddress/{_id}:
 *   put:
 *     summary: Edit user address
 *     description: Update an existing address of the logged-in user
 *     tags:
 *       - Address
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Address ID
 *         schema:
 *           type: string
 *           example: 64b8c1f9e123456789abcd12
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Narendra Charan
 *               email:
 *                 type: string
 *                 example: narendra.charan@example.com
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               city:
 *                 type: string
 *                 example: Bengaluru
 *               country:
 *                 type: string
 *                 example: India
 *               pinCode:
 *                 type: string
 *                 example: "560001"
 *               address:
 *                 type: string
 *                 example: "12, MG Road, Near Metro Station"
 *               countryCode:
 *                 type: string
 *                 example: "+91"
 *               state:
 *                 type: string
 *                 example: Karnataka
 *     responses:
 *       200:
 *         description: Address updated successfully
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
 *                   example: Address updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     newAddress:
 *                       type: object
 *       400:
 *         description: Invalid address ID
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put("/editUserAddress/:_id",checkRole,tokenUserAuth,editUserAddress)

/**
 * @swagger
 * /user/deleteAddress/{_id}:
 *   delete:
 *     summary: Delete address
 *     description: Deletes a user address by address ID.
 *     tags:
 *       - Address
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Address ID to delete
 *         schema:
 *           type: string
 *           example: 64f1c2a9e4b0a123456789ab
 *     responses:
 *       200:
 *         description: Address deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Address deleted successfully
 *                 data:
 *                   type: object
 *       404:
 *         description: Address not found
 *       500:
 *         description: Internal server error
 */
router.delete("/deleteAddress/:_id",checkRole,tokenUserAuth,deleteAddress)


//Faq Routes
/**
 * @swagger
 * /user/addFaq:
 *   post:
 *     summary: Add FAQ
 *     description: Add a new Frequently Asked Question (FAQ) with English and Arabic content.
 *     tags:
 *       - FAQ
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - question_en
 *               - answer_en
 *             properties:
 *               question_en:
 *                 type: string
 *                 example: "How can I book a car?"
 *               question_ar:
 *                 type: string
 *                 example: "كيف يمكنني حجز سيارة؟"
 *               answer_en:
 *                 type: string
 *                 example: "You can book a car using the mobile application."
 *               answer_ar:
 *                 type: string
 *                 example: "يمكنك حجز سيارة باستخدام التطبيق."
 *     responses:
 *       201:
 *         description: FAQ added successfully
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
 *                   example: "FAQ is added successfully"
 *                 data:
 *                   type: object
 *       206:
 *         description: Validation error or duplicate question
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
 *                   examples:
 *                     missingQuestion:
 *                       value: "Please enter the question"
 *                     missingAnswer:
 *                       value: "Please enter the answer"
 *                     duplicateQuestion:
 *                       value: "Question is already exists"
 *       500:
 *         description: Internal Server Error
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
 *                   example: "Internal Server Error"
 */
router.post("/addFaq",checkRole,addFAQ)
/**
 * @swagger
 * /user/getAdminFaq:
 *   patch:
 *     summary: Get FAQ list (Admin)
 *     description: Fetch paginated FAQ list for admin with search functionality.
 *     tags:
 *       - FAQ
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *               search:
 *                 type: string
 *                 example: "booking"
 *     responses:
 *       200:
 *         description: FAQ list fetched successfully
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
 *                   example: "Success"
 *                 data:
 *                   type: object
 *                   properties:
 *                     faqs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "65ffb7d8..."
 *                           question_en:
 *                             type: string
 *                             example: "How can I book a car?"
 *                           question_ar:
 *                             type: string
 *                             example: "كيف يمكنني حجز سيارة؟"
 *                           answer_en:
 *                             type: string
 *                             example: "You can book a car via the app."
 *                           answer_ar:
 *                             type: string
 *                             example: "يمكنك حجز سيارة عبر التطبيق."
 *                           createdAt:
 *                             type: string
 *                             example: "2024-02-01T10:30:00.000Z"
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     total:
 *                       type: number
 *                       example: 25
 *                     totalPage:
 *                       type: number
 *                       example: 3
 *       500:
 *         description: Internal Server Error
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
 *                   example: "Internal Server Error"
 */
router.patch("/getAdminFaq",checkRole,getAdminFAQ)
/**
 * @swagger
 * /user/getUserFaq:
 *   get:
 *     summary: Get FAQ list (User)
 *     description: Fetch active FAQs for users with pagination.
 *     tags:
 *       - FAQ
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *     responses:
 *       200:
 *         description: FAQ list fetched successfully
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
 *                   example: "Success"
 *                 data:
 *                   type: object
 *                   properties:
 *                     faqs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "65ffb7d8..."
 *                           question_en:
 *                             type: string
 *                             example: "How can I book a car?"
 *                           question_ar:
 *                             type: string
 *                             example: "كيف يمكنني حجز سيارة؟"
 *                           answer_en:
 *                             type: string
 *                             example: "You can book a car via the app."
 *                           answer_ar:
 *                             type: string
 *                             example: "يمكنك حجز سيارة عبر التطبيق."
 *                           createdAt:
 *                             type: string
 *                             example: "2024-02-01T10:30:00.000Z"
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     total:
 *                       type: number
 *                       example: 20
 *                     totalPage:
 *                       type: number
 *                       example: 2
 *       500:
 *         description: Internal Server Error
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
 *                   example: "Internal Server Error"
 */
router.get("/getUserFaq",checkRole,getFAQ)
/**
 * @swagger
 * /user/editFaq/{id}:
 *   put:
 *     summary: Edit FAQ
 *     description: Update an existing FAQ (Admin only).
 *     tags:
 *       - FAQ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: FAQ ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question_en:
 *                 type: string
 *                 example: "How can I update my booking?"
 *               question_ar:
 *                 type: string
 *                 example: "كيف يمكنني تحديث الحجز؟"
 *               answer_en:
 *                 type: string
 *                 example: "You can update your booking from profile section."
 *               answer_ar:
 *                 type: string
 *                 example: "يمكنك تحديث الحجز من قسم الملف الشخصي."
 *     responses:
 *       201:
 *         description: FAQ updated successfully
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
 *                   example: "FAQ edited successfully"
 *                 data:
 *                   type: object
 *       206:
 *         description: FAQ not found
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
 *                   example: "FAQ not found"
 *       500:
 *         description: Internal Server Error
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
 *                   example: "Internal Server Error"
 */
router.put("/editFaq/:_id",checkRole,editFAQ)
/**
 * @swagger
 * /user/viewFaq/{id}:
 *   get:
 *     summary: View FAQ details
 *     description: Fetch single FAQ details by ID (Admin).
 *     tags:
 *       - FAQ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: FAQ ID
 *     responses:
 *       200:
 *         description: FAQ fetched successfully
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
 *                   example: "Success"
 *                 data:
 *                   type: object
 *                   properties:
 *                     faq:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "65ffb7d8..."
 *                         question_en:
 *                           type: string
 *                           example: "How can I book a car?"
 *                         question_ar:
 *                           type: string
 *                           example: "كيف يمكنني حجز سيارة؟"
 *                         answer_en:
 *                           type: string
 *                           example: "You can book a car via the app."
 *                         answer_ar:
 *                           type: string
 *                           example: "يمكنك حجز سيارة عبر التطبيق."
 *                         status:
 *                           type: boolean
 *                           example: true
 *                         isDeleted:
 *                           type: boolean
 *                           example: false
 *                         createdAt:
 *                           type: string
 *                           example: "2024-02-01T10:30:00.000Z"
 *       206:
 *         description: FAQ not found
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
 *                   example: "FAQ not found"
 *       500:
 *         description: Internal Server Error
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
 *                   example: "Internal Server Error"
 */
router.get("/viewFaq/:_id",checkRole,viewFAQ)

/**
 * @swagger
 * /user/deleteFaq/{id}:
 *   delete:
 *     summary: Delete FAQ
 *     description: Soft delete an FAQ by ID (Admin).
 *     tags:
 *       - FAQ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: FAQ ID
 *     responses:
 *       200:
 *         description: FAQ deleted successfully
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
 *                   example: "FAQ deleted successfully"
 *                 data:
 *                   type: object
 *       206:
 *         description: Validation error or FAQ not found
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
 *                   examples:
 *                     invalidId:
 *                       value: "Please provide the id"
 *                     notFound:
 *                       value: "FAQ not found"
 *       500:
 *         description: Internal Server Error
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
 *                   example: "Internal Server Error"
 */
router.delete("/deleteFaq/:_id",checkRole,deleteFAQ)