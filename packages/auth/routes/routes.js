const express=require("express")
const { register, login, forgetPassword, verifyOTP, updatePassword, getUser, editUserProfile, changePassword, change2FAStatus, choose2FA, generate2FASecretKey } = require("../controllers/auth")
const checkRole = require("../../../common/middlewares/checkRole")
const tokenUserAuth = require("common/middlewares/tokenUserAuth")
const { uploadUserImage } = require("../../../common/helpers/uploadUserImage");
const { generateSecret } = require("speakeasy");
const router=express.Router()




/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user using email or phone number
 *     tags: [Auth]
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
 *               countryCode:
 *                 type: string
 *                 example: "91"
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               email:
 *                 type: string
 *                 example: "narendra@example.com"
 *               deviceId:
 *                 type: string
 *                 example: "DEVICE-12345"
 *               deviceOS:
 *                 type: string
 *                 example: "Android"
 *               fcmToken:
 *                 type: string
 *                 example: "fcm_token_here"
 *               password:
 *                 type: string
 *                 example: "123456"
 *               deviceName:
 *                 type: string
 *                 example: "Samsung S21"
 *               OSVersion:
 *                 type: string
 *                 example: "14.1"
 *               buildNumber:
 *                 type: string
 *                 example: "2025"
 *               language:
 *                 type: string
 *                 example: "English"
 *     responses:
 *       201:
 *         description: User created successfully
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
 *                   example: "User Created Successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       example:
 *                         _id: "675fd90b41d79cc1e505fb12"
 *                         fullName: "Narendra Charan"
 *                         email: "narendra@example.com"
 *                         phoneNumber: "9876543210"
 *                         countryCode: "91"
 *                     otp:
 *                       type: integer
 *                       example: 4567
 *       200:
 *         description: Validation error or duplicate email/phone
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
 *                   example: "DUPLICATE_PHONE"
 *       500:
 *         description: Server error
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
 *                   example: "CATCH_ERROR"
 */
router.post("/signup",checkRole,register)

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login using email or phone number
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               countryCode:
 *                 type: string
 *                 example: "91"
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               email:
 *                 type: string
 *                 example: "narendra@example.com"
 *               deviceId:
 *                 type: string
 *                 example: "DEVICE-12345"
 *               deviceOS:
 *                 type: string
 *                 example: "Android"
 *               fcmToken:
 *                 type: string
 *                 example: "fcm_token_here"
 *               password:
 *                 type: string
 *                 example: "123456"
 *               deviceName:
 *                 type: string
 *                 example: "Samsung S21"
 *               OSVersion:
 *                 type: string
 *                 example: "14.0"
 *               buildNumber:
 *                 type: string
 *                 example: "2025"
 *               language:
 *                 type: string
 *                 example: "English"
 *     responses:
 *       201:
 *         description: Login successful, OTP sent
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
 *                   example: "OTP_SENT"
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       example: "jwt_token_here"
 *                     otp:
 *                       type: integer
 *                       example: 4567
 *                     user:
 *                       type: object
 *                       example:
 *                         _id: "675fd90b41d79cc1e505fb12"
 *                         fullName: "Narendra Charan"
 *                         email: "narendra@example.com"
 *                         phoneNumber: "9876543210"
 *                         countryCode: "91"
 *                         status: true
 *       200:
 *         description: Validation error (missing email/phone, invalid number, disabled/deleted user, wrong password)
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
 *                   example: "Invalid credential"
 *       500:
 *         description: Server error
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
 *                   example: "CATCH_ERROR"
 */
router.post("/login",checkRole,login)

/**
 * @swagger
 * /auth/sendOtp:
 *   put:
 *     tags:
 *       - Auth
 *     summary: Forgot Password - Send OTP
 *     description: >
 *       Send a 4-digit OTP to the user's registered email or phone number for password reset.
 *       User can provide either **email** or **countryCode + phoneNumber**.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 description: Registered email address
 *                 example: "user@example.com"
 *               countryCode:
 *                 type: string
 *                 description: Country code for phone number
 *                 example: "+91"
 *               phoneNumber:
 *                 type: string
 *                 description: Registered mobile number
 *                 example: "9876543210"
 *     responses:
 *       201:
 *         description: OTP sent successfully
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
 *                   example: OTP sent successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                       example: "user@example.com"
 *                     countryCode:
 *                       type: string
 *                       example: "+91"
 *                     phoneNumber:
 *                       type: string
 *                       example: "9876543210"
 *                     otp:
 *                       type: integer
 *                       example: 1234
 *       200:
 *         description: Validation error or user not found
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
 *                   example: "Email is not Registered!"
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
 *                   example: "Something went wrong"
 */
router.put("/sendOtp",checkRole,forgetPassword)
/**
 * @swagger
 * /auth/verifyOtp:
 *   put:
 *     tags:
 *       - Auth
 *     summary: Verify OTP and Login
 *     description: >
 *       Verifies the OTP sent to the user's email or phone number.
 *       If OTP matches, the user is authenticated and receives a JWT token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               otp:
 *                 type: string
 *                 description: 4-digit OTP
 *                 example: "1234"
 *               email:
 *                 type: string
 *                 description: User email (optional)
 *                 example: "test@example.com"
 *               countryCode:
 *                 type: string
 *                 description: Country code for phone login
 *                 example: "+91"
 *               phoneNumber:
 *                 type: string
 *                 description: User phone number
 *                 example: "9876543210"
 *               deviceId:
 *                 type: string
 *                 example: "ahd72gsja72gs"
 *               deviceOS:
 *                 type: string
 *                 example: "Android"
 *               fcmToken:
 *                 type: string
 *                 example: "xxxxxx_fcm_token_xxxxxx"
 *               deviceName:
 *                 type: string
 *                 example: "Samsung S22"
 *               OSVersion:
 *                 type: string
 *                 example: "14.0"
 *               buildNumber:
 *                 type: string
 *                 example: "102"
 *               language:
 *                 type: string
 *                 example: "en"
 *               editProfile:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       201:
 *         description: OTP verified successfully & token generated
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
 *                   example: "OTP verified successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       example: "jwt_example_token"
 *                     user:
 *                       type: object
 *                       description: User details object
 *       200:
 *         description: Invalid OTP or user not found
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
 *                   example: "Invalid OTP"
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
 *                   example: "Something went wrong"
 */
router.put("/verifyOtp",checkRole,verifyOTP)
/**
 * @swagger
 * /auth/updatePassword:
 *   put:
 *     tags:
 *       - Auth
 *     summary: Update / Reset user password
 *     description: >
 *       Allows the user to reset their password after verifying OTP.
 *       User can identify account using **email** OR **phoneNumber + countryCode**.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 description: User email (optional)
 *                 example: "test@example.com"
 *               countryCode:
 *                 type: string
 *                 description: Country code for phone number
 *                 example: "+91"
 *               phoneNumber:
 *                 type: string
 *                 description: User phone number
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 description: New password to set
 *                 example: "NewPass@123"
 *     responses:
 *       201:
 *         description: Password updated successfully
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
 *                   example: "Password updated successfully"
 *       200:
 *         description: Validation error (missing fields, user not found, same password)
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
 *                   example: "Email is not registered"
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
 *                   example: "Something went wrong"
 */
router.put("/updatePassword",checkRole,updatePassword)

/**
 * @swagger
 * /auth/getUser:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Get logged-in user details
 *     description: >
 *       Returns the profile details of the authenticated user.
 *       Requires a valid JWT token in the Authorization header.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: User data fetched successfully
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
 *                   example: "User"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       description: User object
 *                       example:
 *                         _id: "67522bbd802f73b85e3b644c"
 *                         name: "John Doe"
 *                         email: "john@example.com"
 *                         phoneNumber: "9876543210"
 *                         countryCode: "+91"
 *       401:
 *         description: Unauthorized - Token missing or invalid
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
 *                   example: "Unauthorized"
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
 *                   example: "Something went wrong"
 */
router.get("/getUser",checkRole,tokenUserAuth,getUser)

/**
 * @swagger
 * /auth/editProfile:
 *   put:
 *     tags:
 *       - Auth
 *     summary: Update user profile
 *     description: >
 *       Allows an authenticated user to update their profile details, including name, email,
 *       phone number, date of birth, designation, address, gender, and profile image.
 *       Also supports uploading a profile image via multipart/form-data.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "John Doe"
 *               lastName:
 *                 type: string
 *                 example: "Smith"
 *               email:
 *                 type: string
 *                 description: Must be unique
 *                 example: "john@example.com"
 *               phoneNumber:
 *                 type: string
 *                 example: "9876543210"
 *               countryCode:
 *                 type: string
 *                 example: "91"
 *               gender:
 *                 type: string
 *                 enum: ["Male", "Female", "Other"]
 *                 example: "Male"
 *               role:
 *                 type: string
 *                 example: "User"
 *               address:
 *                 type: string
 *                 example: "123, Street Name, City"
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 example: "1998-07-21"
 *               designation:
 *                 type: string
 *                 example: "Software Developer"
 *               isProfile:
 *                 type: boolean
 *                 example: true
 *               profileImage:
 *                 type: string
 *                 format: binary
 *                 description: Profile picture upload
 *     responses:
 *       201:
 *         description: User profile updated successfully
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
 *                   example: "User updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       description: Updated user object
 *       206:
 *         description: Validation or duplicate data error (email/phone already exists)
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
 *                   example: "This email is already registered."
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
 *                   example: "Something went wrong"
 */
router.put("/editProfile",checkRole,tokenUserAuth,uploadUserImage.any(),editUserProfile)

/**
 * @swagger
 * /auth/changeUserPassword:
 *   put:
 *     summary: Change user password
 *     description: Allows an authenticated user to change their password by providing old and new passwords.
 *     tags:
 *       - Auth
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 example: "OldPassword@123"
 *               newPassword:
 *                 type: string
 *                 example: "NewPassword@123"
 *     responses:
 *       200:
 *         description: Password changed successfully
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
 *                   example: "Password changed successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64fd9a1c..."
 *                         email:
 *                           type: string
 *                           example: "test@gmail.com"
 *       206:
 *         description: Validation or password error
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
 *                     oldPasswordMissing:
 *                       value: "OLD_PASSWORD"
 *                     newPasswordMissing:
 *                       value: "NEW_PASSWORD"
 *                     invalidPassword:
 *                       value: "INVALID_PASSWORD"
 *                     samePassword:
 *                       value: "Same as old enter new password"
 *       404:
 *         description: Invalid user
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
 *                   example: "INVALID_USER"
 *       500:
 *         description: Internal Server Error
 */
router.put("/changeUserPassword",checkRole,tokenUserAuth,changePassword)


router.post("/send2FCode",checkRole,tokenUserAuth,choose2FA)
router.get("/generatekey",generate2FASecretKey)
module.exports=router