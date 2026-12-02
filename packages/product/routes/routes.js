const express=require("express");
const { getCommonCategories, changeCategoryStatus, deleteCategory, editCategory, viewCategory, getCategories, addCategory, changeSubCategoryStatus, deleteSubCategory, editSubCategory, viewSubCategory, getCommonSubCategories, getSubCategories, addSubCategory } = require("../controllers/category");
const checkRole = require("common/middlewares/checkRole");
const { uploadUserImage } = require("common/helpers/uploadUserImage");
const { addBranch, getBranch, viewBranch, editBranch, changeBranchStatus, deleteBranch, getCommonBranch } = require("../controllers/branch");
const router=express.Router()
const tokenUserAuth = require("common/middlewares/tokenUserAuth");
const { createVehicle, getEmployeeVehicle, viewEmployeeVehicle, viewVehicle, deleteVehicle, statusChangeOfVehicle, editVehicle, getAdminVehicle, getUserVehicle, viewUserVehicle, getCommonVehicle } = require("../controllers/vehicle");
const { addBanner, getBanner, viewBanner, changeBannerStatus, editBanner, deleteBanner, getUserBanner } = require("../controllers/banner");
const { addReports, getReportsByVehicle, viewReports, deleteReports, editReports, getUserReports } = require("../controllers/reports");



//Category Routes
/**
 * @swagger
 * paths:
 *   /product/addCategory:
 *     post:
 *       summary: Category Creation admin side
 *       tags: [Category]
 *       description: Create a new category with name and image.
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: header
 *           name: x-user-role
 *           required: true
 *           description: Role of the user (e.g., admin, editor)
 *           schema:
 *             type: string
 *             example: admin
 *       requestBody:
 *         required: true
 *         content:
 *           multipart/form-data:
 *             schema:
 *               type: object
 *               properties:
 *                 name_en:
 *                   type: string
 *                   example: tour
 *                 description_en:
 *                   type: string
 *                   example: tour
 *                 description_ar:
 *                   type: string
 *                   example: tour
 *                 name_ar:
 *                   type: string
 *                   example: نارندرا
 *                 image:
 *                   type: string
 *                   format: binary
 *                   description: Category image file
 *       responses:
 *         '201':
 *           description: Category created successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Category created successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid request or data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid data provided
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.post("/addCategory", checkRole, uploadUserImage.any(), addCategory);

/**
 * @swagger
 * /product/getCategories:
 *   patch:
 *     summary: Retrieve categories based on a search term admin side
 *     tags: [Category]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               search:
 *                 type: string
 *                 description: Search term for categories
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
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
 *                   example: Categories retrieved successfully
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: An error occurred while retrieving categories
 *                 results:
 *                   type: object
 */
router.patch("/getCategories", checkRole, getCategories);
/**
 * @swagger
 * paths:
 *   /product/viewCategories/{_id}:
 *     get:
 *       summary: Retrieve category data admin side
 *       tags: [Category]
 *       description: Get category data
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the category to retrieve
 *           schema:
 *             type: string
 *       responses:
 *         '200':
 *           description: Successfully retrieved category data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Category data retrieved successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid category ID
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid category ID
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.get("/viewCategories/:_id", checkRole, viewCategory);
/**
 * @swagger
 * paths:
 *   /product/editCategories/{_id}:
 *     put:
 *       summary: Edit category details admin side
 *       tags: [Category]
 *       description: Edit category details by providing updated information.
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the category to edit
 *           schema:
 *             type: string
 *       requestBody:
 *         required: true
 *         content:
 *           multipart/form-data:
 *             schema:
 *               type: object
 *               properties:
 *                 name_en:
 *                   type: string
 *                   example: Narendra
 *                 name_ar:
 *                   type: string
 *                 description_ar:
 *                   type: string
 *                 description_en:
 *                   type: string
 *                   example: description in english language
 *                 images:
 *                   type: string
 *                   format: binary
 *                 status:
 *                   type: boolean
 *                   example: true and false
 *                   description: true for Active and false for Inactive
 *
 *       responses:
 *         '200':
 *           description: Category updated successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Category updated successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid category ID or input data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid category ID or input data
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.put(
  "/editCategories/:_id",
  checkRole,
  uploadUserImage.any(),
  editCategory,
);

/**
 * @swagger
 * /product/deleteCategories/{id}:
 *   delete:
 *     summary: Delete a category (admin side)
 *     tags: [Category]
 *     description: Deletes a category by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the category to delete
 *       - in: header
 *         name: x-auth-token-user
 *         required: true
 *         schema:
 *           type: string
 *         description: The authentication token for the admin
 *     responses:
 *       '201':
 *         description: Category data deleted successfully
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
 *                 results:
 *                   type: object
 *       '400':
 *         description: Invalid category
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Invalid category
 *       '500':
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 results:
 *                   type: object
 *     security:
 *       - x-auth-token-user: []
 *
 * components:
 *   securitySchemes:
 *     x-auth-token-user:
 *       type: apiKey
 *       in: header
 *       name: x-auth-token-user
 */

router.delete("/deleteCategories/:_id", checkRole, deleteCategory);

/**
 * @swagger
 * paths:
 *   /product/categoryStatus/{id}:
 *     get:
 *       summary: Enable or disable category admin side
 *       tags: [Category]
 *       description: Enable or disable a category by its ID
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the category to enable or disable
 *           schema:
 *             type: string
 *       responses:
 *         '200':
 *           description: Category enabled or disabled successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Category enabled/disabled successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid category ID
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid category ID
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.put("/categoryStatus/:_id", checkRole, changeCategoryStatus);

/**
 * @swagger
 * paths:
 *   /product/getCommonCategories:
 *     get:
 *       summary: Retrieve  category list data for add deals (admin side)
 *       tags: [Category]
 *       description: Get sub category data
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the sub category to retrieve
 *           schema:
 *             type: string
 *       responses:
 *         '200':
 *           description: Successfully retrieved sub category data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Sub Category data retrieved successfully
 *                   results:
 *                     type: object
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.get("/getCommonCategories", checkRole, getCommonCategories);




///SUbCategory Routes Admin Side

/**
 * @swagger
 * paths:
 *   /product/addSubCategory:
 *     post:
 *       summary: SUbCategory Creation admin side
 *       tags: [Category]
 *       description: Create a new sub category with name and image.
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: header
 *           name: role
 *           required: true
 *           description: Role of the user (e.g., admin, editor)
 *           schema:
 *             type: string
 *             example: admin
 *       requestBody:
 *         required: true
 *         content:
 *           multipart/form-data:
 *             schema:
 *               type: object
 *               properties:
 *                 name_en:
 *                   type: string
 *                   example:
 *                 category:
 *                   type: string
 *                   example: tour
 *                 description_en:
 *                   type: string
 *                   example: tour
 *                 description_ar:
 *                   type: string
 *                   example: tour
 *                 name_ar:
 *                   type: string
 *                   example: نارندرا
 *                 image:
 *                   type: string
 *                   format: binary
 *                   description: Category image file
 *       responses:
 *         '201':
 *           description: SUb Category created successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Sub Category created successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid request or data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid data provided
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.post(
  "/addSubCategory",
  checkRole,
  uploadUserImage.any(),
addSubCategory,
);

/**
 * @swagger
 * /product/getSubCategory:
 *   patch:
 *     summary: Retrieve sub categories based on a search term admin side
 *     tags: [Category]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               search:
 *                 type: string
 *                 description: Search term for sub categories
 *     responses:
 *       200:
 *         description: Sub Categories retrieved successfully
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
 *                   example: Sub Categories retrieved successfully
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: An error occurred while retrieving categories
 *                 results:
 *                   type: object
 */
router.patch("/getSubCategory", checkRole, getSubCategories);

/**
 * @swagger
 * /product/getCommonSubCategory:
 *   patch:
 *     summary: Retrieve sub categories based on a category id term (admin side for add deals)
 *     tags: [Category]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               category:
 *                 type: string
 *                 description: category based for sub categories
 *     responses:
 *       200:
 *         description: Sub Categories retrieved successfully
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
 *                   example: Sub Categories retrieved successfully
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: An error occurred while retrieving categories
 *                 results:
 *                   type: object
 */
router.patch("/getCommonSubCategory", checkRole, getCommonSubCategories);
/**
 * @swagger
 * paths:
 *   /product/viewSubCategory/{_id}:
 *     get:
 *       summary: Retrieve sub category data admin side
 *       tags: [Category]
 *       description: Get sub category data
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the sub category to retrieve
 *           schema:
 *             type: string
 *       responses:
 *         '200':
 *           description: Successfully retrieved sub category data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Sub Category data retrieved successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid sub category ID
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid category ID
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.get("/viewSubCategory/:_id", checkRole, viewSubCategory);

/**
 * @swagger
 * paths:
 *   /product/editSubCategory/{_id}:
 *     put:
 *       summary: Edit sub category details admin side
 *       tags: [Category]
 *       description: Edit sub category details by providing updated information.
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the sub category to edit
 *           schema:
 *             type: string
 *       requestBody:
 *         required: true
 *         content:
 *           multipart/form-data:
 *             schema:
 *               type: object
 *               properties:
 *                 name_en:
 *                   type: string
 *                   example: Narendra
 *                 name_ar:
 *                   type: string
 *                 description_en:
 *                   type: string
 *                 description_ar:
 *                   type: string
 *                 images:
 *                   type: string
 *                   format: binary
 *                 status:
 *                   type: boolean
 *                   example: true and false
 *                   description: use true for active and false for inactive
 *       responses:
 *         '200':
 *           description: sub Category updated successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: sub Category updated successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid sub category ID or input data
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid sub category ID or input data
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.put(
  "/editSubCategory/:_id",
  checkRole,
  uploadUserImage.any(),
  editSubCategory,
);

/**
 * @swagger
 * /product/deleteSubCategory/{id}:
 *   delete:
 *     summary: Delete a sub category (admin side)
 *     tags: [Category]
 *     description: Deletes a sub category by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the sub category to delete
 *       - in: header
 *         name: x-auth-token-user
 *         required: true
 *         schema:
 *           type: string
 *         description: The authentication token for the admin
 *     responses:
 *       '201':
 *         description: Category data sub deleted successfully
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
 *                 results:
 *                   type: object
 *       '400':
 *         description: Invalid sub category
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Invalid category
 *       '500':
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 results:
 *                   type: object
 *     security:
 *       - x-auth-token-user: []
 *
 * components:
 *   securitySchemes:
 *     x-auth-token-user:
 *       type: apiKey
 *       in: header
 *       name: x-auth-token-user
 */
router.delete("/deleteSubCategory/:_id", checkRole, deleteSubCategory);

/**
 * @swagger
 * paths:
 *   /product/changeSubCategoryStatus/{id}:
 *     get:
 *       summary: Enable or disable sub category admin side
 *       tags: [Category]
 *       description: Enable or disable a sub category by its ID
 *       parameters:
 *         - in: header
 *           name: x-auth-token-user
 *           required: true
 *           description: The authentication token for the admin
 *           schema:
 *             type: string
 *         - in: path
 *           name: id
 *           required: true
 *           description: The ID of the sub category to enable or disable
 *           schema:
 *             type: string
 *       responses:
 *         '200':
 *           description: Sub Category enabled or disabled successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: false
 *                   message:
 *                     type: string
 *                     example: Sub Category enabled/disabled successfully
 *                   results:
 *                     type: object
 *         '400':
 *           description: Invalid category ID
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Invalid category ID
 *         '500':
 *           description: Internal server error
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   error:
 *                     type: boolean
 *                   message:
 *                     type: string
 *                   results:
 *                     type: object
 *       security:
 *         - x-auth-token-user: []
 *       components:
 *         securitySchemes:
 *           x-auth-token-user:
 *             type: apiKey
 *             in: header
 *             name: x-auth-token-user
 */
router.get("/changeSubCategoryStatus/:_id", checkRole, changeSubCategoryStatus);

///Branch Routes

/**
 * @swagger
 * /product/addBranch:
 *   post:
 *     summary: Add a new branch
 *     description: Creates a new branch with multilingual names, descriptions, location, and an image.
 *     tags:
 *       - Category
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
 *               - name_en
 *               - name_ar
 *               - image
 *             properties:
 *               name_en:
 *                 type: string
 *                 example: Main Branch
 *               name_ar:
 *                 type: string
 *                 example: الفرع الرئيسي
 *               description_en:
 *                 type: string
 *                 example: This is the main branch
 *               description_ar:
 *                 type: string
 *                 example: هذا هو الفرع الرئيسي
 *               location:
 *                 type: string
 *                 example: Dubai Mall, Dubai
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Branch added successfully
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
 *                   example: Branch added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     branch:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: 65f1a2c9a12b4d0012abcd34
 *                         name_en:
 *                           type: string
 *                           example: Main Branch
 *                         name_ar:
 *                           type: string
 *                           example: الفرع الرئيسي
 *                         image:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Admins/12345.webp
 *                         description_en:
 *                           type: string
 *                         description_ar:
 *                           type: string
 *                         location:
 *                           type: string
 *       201:
 *         description: Validation error or branch already exists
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
 *                   example: Branch already exists
 *       500:
 *         description: Internal server error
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
 *                   example: Internal server error
 */
router.post("/addBranch",uploadUserImage.any(),checkRole,addBranch)
/**
 * @swagger
 * /product/getBranch:
 *   patch:
 *     summary: Get branch list
 *     description: Fetch all branches with search and pagination support.
 *     tags:
 *       - Category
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
 *                 example: Main
 *               page:
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *               from:
 *                 type: string
 *                 format: date
 *                 example: 2024-01-01
 *               to:
 *                 type: string
 *                 format: date
 *                 example: 2024-12-31
 *     responses:
 *       200:
 *         description: Branch list fetched successfully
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
 *                   example: Branch list fetched successfully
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
 *                     branch:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65f1a2c9a12b4d0012abcd34
 *                           name_en:
 *                             type: string
 *                             example: Main Branch
 *                           name_ar:
 *                             type: string
 *                             example: الفرع الرئيسي
 *                           image:
 *                             type: string
 *                             example: https://s3.amazonaws.com/bucket/Admins/branch.webp
 *                           description_en:
 *                             type: string
 *                           description_ar:
 *                             type: string
 *                           location:
 *                             type: string
 *                           isDeleted:
 *                             type: boolean
 *                             example: false
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *       500:
 *         description: Internal server error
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
 *                   example: Internal server error
 */
router.patch("/getBranch",checkRole,getBranch)
/**
 * @swagger
 * /product/viewBranch/{_id}:
 *   get:
 *     summary: View branch details
 *     description: Get branch details by branch ID.
 *     tags:
 *       - Category
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Branch ID
 *         schema:
 *           type: string
 *           example: 65f1a2c9a12b4d0012abcd34
 *     responses:
 *       200:
 *         description: Branch details fetched successfully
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
 *                   example: Branch details fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     branch:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name_en:
 *                           type: string
 *                           example: Main Branch
 *                         name_ar:
 *                           type: string
 *                           example: الفرع الرئيسي
 *                         image:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Admins/branch.webp
 *                         description_en:
 *                           type: string
 *                         description_ar:
 *                           type: string
 *                         location:
 *                           type: string
 *                         isDeleted:
 *                           type: boolean
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: Branch not found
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
 *                   example: Branch not found
 *       500:
 *         description: Internal server error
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
 *                   example: Something went wrong
 */
router.get("/viewBranch/:_id",checkRole,viewBranch)
/**
 * @swagger
 * /product/editBranch/{_id}:
 *   put:
 *     summary: Edit branch
 *     description: Update branch details. Image upload is optional.
 *     tags:
 *       - Category
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Branch ID
 *         schema:
 *           type: string
 *           example: 65f1a2c9a12b4d0012abcd34
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name_en:
 *                 type: string
 *                 example: Main Branch Updated
 *               name_ar:
 *                 type: string
 *                 example: الفرع الرئيسي المحدث
 *               description_en:
 *                 type: string
 *                 example: Updated branch description
 *               description_ar:
 *                 type: string
 *                 example: وصف الفرع بعد التحديث
 *               location:
 *                 type: string
 *                 example: Abu Dhabi, UAE
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Branch updated successfully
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
 *                   example: Branch updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     branch:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name_en:
 *                           type: string
 *                         name_ar:
 *                           type: string
 *                         image:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/branch/123.webp
 *                         description_en:
 *                           type: string
 *                         description_ar:
 *                           type: string
 *                         location:
 *                           type: string
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: Branch not found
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
 *                   example: Branch not found
 *       500:
 *         description: Internal server error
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
 *                   example: Something went wrong
 */
router.put("/editBranch/:_id",uploadUserImage.any(),checkRole,editBranch)

/**
 * @swagger
 * /product/changeBranchStatus/{_id}:
 *   get:
 *     summary: Change branch status
 *     description: Enable or disable a branch by toggling its current status.
 *     tags:
 *       - Category
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Branch ID
 *         schema:
 *           type: string
 *           example: 65f1a2c9a12b4d0012abcd34
 *     responses:
 *       201:
 *         description: Branch status updated successfully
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
 *                   example: Branch Enabled
 *                 data:
 *                   type: object
 *                   properties:
 *                     branch:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         status:
 *                           type: boolean
 *                           example: true
 *       404:
 *         description: Branch not found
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
 *                   example: Branch not found
 *       500:
 *         description: Internal server error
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
 *                   example: Something went wrong
 */
router.get("/changeBranchStatus/:_id",checkRole,changeBranchStatus)

/**
 * @swagger
 * /product/deleteBranch/{_id}:
 *   delete:
 *     summary: Delete branch
 *     description: Soft delete a branch by setting isDeleted to true.
 *     tags:
 *       - Category
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Branch ID
 *         schema:
 *           type: string
 *           example: 65f1a2c9a12b4d0012abcd34
 *     responses:
 *       200:
 *         description: Branch deleted successfully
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
 *                   example: Branch deleted successfully
 *                 data:
 *                   type: object
 *                   example: {}
 *       404:
 *         description: Branch not found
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
 *                   example: Branch not found
 *       500:
 *         description: Internal server error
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
 *                   example: Something went wrong
 */
router.delete("/deleteBranch/:_id",checkRole,deleteBranch)

/**
 * @swagger
 * /product/getCommonBranch:
 *   get:
 *     summary: Get active branches (common)
 *     description: Fetch all active and non-deleted branches for common use (dropdowns, public listing, etc.).
 *     tags:
 *       - Category
 *     security:
 *       - token: []
 *       - language: []
 *     responses:
 *       200:
 *         description: Active branch list fetched successfully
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
 *                   example: Branch list fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     branch:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65f1a2c9a12b4d0012abcd34
 *                           name_en:
 *                             type: string
 *                             example: Main Branch
 *                           name_ar:
 *                             type: string
 *                             example: الفرع الرئيسي
 *                           image:
 *                             type: string
 *                             example: https://s3.amazonaws.com/bucket/branch/branch.webp
 *                           location:
 *                             type: string
 *                           status:
 *                             type: boolean
 *                             example: true
 *       500:
 *         description: Internal server error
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
 *                   example: Internal server error
 */
router.get("/getCommonBranch",checkRole,getCommonBranch)

// Vehicle Routes
/**
 * @swagger
 * /product/addVehicle:
 *   post:
 *     summary: Create vehicle
 *     description: Create a new vehicle with details and upload auction, yard, and branch photos.
 *     tags:
 *       - Vehicle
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
 *               - name_en
 *               - name_ar
 *               - price
 *               - brand
 *               - category
 *               - make
 *               - model
 *               - yearOfManufacture
 *               - color
 *               - mileage
 *               - engineType
 *               - transmission
 *               - fuelType
 *               - branch
 *               - lotNumber
 *               - vinNumber
 *             properties:
 *               name_en:
 *                 type: string
 *                 example: Toyota Corolla
 *               name_ar:
 *                 type: string
 *                 example: تويوتا كورولا
 *               price:
 *                 type: number
 *                 example: 8500
 *               brand:
 *                 type: string
 *                 example: Toyota
 *               category:
 *                 type: string
 *                 example: Sedan
 *               make:
 *                 type: string
 *                 example: Toyota
 *               model:
 *                 type: string
 *                 example: Corolla
 *               yearOfManufacture:
 *                 type: number
 *                 example: 2020
 *               color:
 *                 type: string
 *                 example: White
 *               mileage:
 *                 type: number
 *                 example: 45000
 *               engineType:
 *                 type: string
 *                 example: Petrol
 *               transmission:
 *                 type: string
 *                 example: Automatic
 *               fuelType:
 *                 type: string
 *                 example: Petrol
 *               branch:
 *                 type: string
 *                 example: Dubai
 *               lotNumber:
 *                 type: string
 *                 example: LOT12345
 *               vinNumber:
 *                 type: string
 *                 example: JTDBR32E720123456
 *               addKey:
 *                 type: string
 *                 example: Yes
 *               exportCountry:
 *                 type: string
 *                 example: UAE
 *               carCondition:
 *                 type: string
 *                 example: Used
 *               seats:
 *                 type: number
 *                 example: 5
 *               address:
 *                 type: string
 *                 example: Dubai Auto Market
 *               auctionPhotos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               yardPhotos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               branchPhotos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Vehicle created successfully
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
 *                   example: Vehicle added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: object
 *       206:
 *         description: Validation error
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
 *                   example: Provide vehicle name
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
router.post("/addVehicle",checkRole,tokenUserAuth,uploadUserImage.any(),createVehicle)
/**
 * @swagger
 * /product/getEmployeeVehicle:
 *   patch:
 *     summary: Get employee vehicles list
 *     description: Fetch paginated vehicle list with search, brand, and category filters.
 *     tags:
 *       - Vehicle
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
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *               search:
 *                 type: string
 *                 example: Toyota
 *               brand:
 *                 type: string
 *                 example: Toyota
 *               category:
 *                 type: string
 *                 description: Category ObjectId
 *                 example: 64f1a7b2d5a3e3e2b7b8c9d1
 *     responses:
 *       200:
 *         description: Vehicles fetched successfully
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
 *                   example: Deals fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     deals:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65a1b2c3d4e5f6a7b8c9d0e1
 *                           name_en:
 *                             type: string
 *                             example: Toyota Corolla
 *                           brand:
 *                             type: string
 *                             example: Toyota
 *                           category:
 *                             type: object
 *                             properties:
 *                               name_en:
 *                                 type: string
 *                                 example: Sedan
 *                               name_ar:
 *                                 type: string
 *                                 example: سيدان
 *                           price:
 *                             type: number
 *                             example: 8500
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
 *                       example: 45
 *                     totalPage:
 *                       type: number
 *                       example: 5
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
router.patch("/getEmployeeVehicle",checkRole,tokenUserAuth,getEmployeeVehicle)

/**
 * @swagger
 * /product/viewVehicle/{_id}:
 *   get:
 *     summary: View vehicle details
 *     description: Fetch a single vehicle by ID with category details.
 *     tags:
 *       - Vehicle
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Vehicle ID
 *         schema:
 *           type: string
 *           example: 65a1b2c3d4e5f6a7b8c9d0e1
 *     responses:
 *       201:
 *         description: Vehicle fetched successfully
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
 *                   example: Vehicle fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: array
 *                       description: Aggregation result array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65a1b2c3d4e5f6a7b8c9d0e1
 *                           name_en:
 *                             type: string
 *                             example: Toyota Corolla
 *                           name_ar:
 *                             type: string
 *                             example: تويوتا كورولا
 *                           brand:
 *                             type: string
 *                             example: Toyota
 *                           price:
 *                             type: number
 *                             example: 8500
 *                           category:
 *                             type: object
 *                             properties:
 *                               name_en:
 *                                 type: string
 *                                 example: Sedan
 *                               name_ar:
 *                                 type: string
 *                                 example: سيدان
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       206:
 *         description: Vehicle not found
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
 *                   example: Deal not found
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
router.get("/viewVehicle/:_id",checkRole,tokenUserAuth,viewVehicle)
/**
 * @swagger
 * /product/deleteVehicle/{_id}:
 *   delete:
 *     summary: Delete vehicle
 *     description: Soft delete a vehicle by setting isDeleted to true.
 *     tags:
 *       - Vehicle
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Vehicle ID
 *         schema:
 *           type: string
 *           example: 65a1b2c3d4e5f6a7b8c9d0e1
 *     responses:
 *       201:
 *         description: Vehicle deleted successfully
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
 *                   example: Vehicle deleted successfully
 *                 data:
 *                   type: object
 *                   example: {}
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
router.delete("/deleteVehicle/:_id",checkRole,tokenUserAuth,deleteVehicle)
/**
 * @swagger
 * /product/changeVehicleStatus/{_id}:
 *   get:
 *     summary: Change vehicle status
 *     description: Toggle vehicle active/inactive status.
 *     tags:
 *       - Vehicle
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Vehicle ID
 *         schema:
 *           type: string
 *           example: 65a1b2c3d4e5f6a7b8c9d0e1
 *     responses:
 *       200:
 *         description: Vehicle status updated successfully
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
 *                   example: Status Enabled
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: 65a1b2c3d4e5f6a7b8c9d0e1
 *                         status:
 *                           type: boolean
 *                           example: true
 *       206:
 *         description: Vehicle not found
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
 *                   example: No vehicle found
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
router.get("/changeVehicleStatus/:_id",checkRole,tokenUserAuth,statusChangeOfVehicle)

/**
 * @swagger
 * /product/getCommonVehicle:
 *   get:
 *     summary: Get common vehicles of logged-in user
 *     description: Fetch all non-deleted vehicles associated with the authenticated user.
 *     tags:
 *       - Vehicle
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vehicle fetched successfully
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
 *                   example: Vehicle fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65a12bcf9c1234567890abcd
 *                           brand:
 *                             type: string
 *                             example: Honda
 *                           model:
 *                             type: string
 *                             example: City
 *                           year:
 *                             type: number
 *                             example: 2022
 *                           isDeleted:
 *                             type: boolean
 *                             example: false
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *       401:
 *         description: Unauthorized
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
 *                   example: Unauthorized access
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
 *                   example: Internal Server Error
 */
router.get("/getCommonVehicle",checkRole,tokenUserAuth,getCommonVehicle)

/**
 * @swagger
 * /product/editVehicle/{_id}:
 *   put:
 *     summary: Edit vehicle
 *     description: Update vehicle details and replace auction, yard, or branch photos.
 *     tags:
 *       - Vehicle
 *     security:
 *       - token: []
 *       - role: []
 *       - language: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Vehicle ID
 *         schema:
 *           type: string
 *           example: 65a1b2c3d4e5f6a7b8c9d0e1
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name_en:
 *                 type: string
 *                 example: Toyota Corolla
 *               name_ar:
 *                 type: string
 *                 example: تويوتا كورولا
 *               price:
 *                 type: number
 *                 example: 9000
 *               brand:
 *                 type: string
 *                 example: Toyota
 *               category:
 *                 type: string
 *                 example: 64f1a7b2d5a3e3e2b7b8c9d1
 *               make:
 *                 type: string
 *                 example: Toyota
 *               model:
 *                 type: string
 *                 example: Corolla
 *               yearOfManufacture:
 *                 type: number
 *                 example: 2021
 *               color:
 *                 type: string
 *                 example: Black
 *               mileage:
 *                 type: number
 *                 example: 42000
 *               engineType:
 *                 type: string
 *                 example: Petrol
 *               transmission:
 *                 type: string
 *                 example: Automatic
 *               fuelType:
 *                 type: string
 *                 example: Petrol
 *               branch:
 *                 type: string
 *                 example: Abu Dhabi
 *               lotNumber:
 *                 type: string
 *                 example: LOT99887
 *               vinNumber:
 *                 type: string
 *                 example: JTDBR32E720999999
 *               addKey:
 *                 type: string
 *                 example: Yes
 *               exportCountry:
 *                 type: string
 *                 example: UAE
 *               carCondition:
 *                 type: string
 *                 example: Used
 *               seats:
 *                 type: number
 *                 example: 5
 *               address:
 *                 type: string
 *                 example: Abu Dhabi Auto Yard
 *               auctionPhotos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               yardPhotos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               branchPhotos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Vehicle updated successfully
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
 *                   example: Vehicle updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: object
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
router.put("/editVehicle/:_id",checkRole,tokenUserAuth,uploadUserImage.any(),editVehicle)

/**
 * @swagger
 * /product/getAdminVehicle:
 *   patch:
 *     summary: Get admin vehicle list
 *     description: Fetch paginated list of vehicles for admin with search and date range filters.
 *     tags:
 *       - Vehicle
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
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *               search:
 *                 type: string
 *                 description: Search by vehicle name or description
 *                 example: Toyota
 *               from:
 *                 type: string
 *                 format: date
 *                 description: Start date (createdAt)
 *                 example: 2024-01-01
 *               to:
 *                 type: string
 *                 format: date
 *                 description: End date (createdAt)
 *                 example: 2024-12-31
 *     responses:
 *       200:
 *         description: Vehicles fetched successfully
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
 *                   example: Vehicle fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65a1b2c3d4e5f6a7b8c9d0e1
 *                           name_en:
 *                             type: string
 *                             example: Toyota Corolla
 *                           brand:
 *                             type: string
 *                             example: Toyota
 *                           price:
 *                             type: number
 *                             example: 8500
 *                           category:
 *                             type: object
 *                             properties:
 *                               name_en:
 *                                 type: string
 *                                 example: Sedan
 *                               name_ar:
 *                                 type: string
 *                                 example: سيدان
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
 *                       example: 45
 *                     totalPage:
 *                       type: number
 *                       example: 5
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
router.patch("/getAdminVehicle",checkRole,tokenUserAuth,getAdminVehicle)

/**
 * @swagger
 * /product/getUserVehicle:
 *   patch:
 *     summary: Get vehicles for users
 *     description: Fetch vehicles with pagination, search, category, brand and sorting filters.
 *     tags:
 *       - Vehicle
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
 *               search:
 *                 type: string
 *                 example: "SUV"
 *               brand:
 *                 type: string
 *                 example: "Toyota"
 *               category:
 *                 type: string
 *                 example: 65f2c9c7a8d4a91234567890
 *               filter:
 *                 type: string
 *                 enum:
 *                   - low_to_high
 *                   - high_to_low
 *                   - new_arrival
 *                 example: new_arrival
 *     responses:
 *       200:
 *         description: Vehicle list fetched successfully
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
 *                   example: Vehicle fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name_en:
 *                             type: string
 *                             example: "Fortuner"
 *                           description_en:
 *                             type: string
 *                           price:
 *                             type: number
 *                             example: 2500000
 *                           brand:
 *                             type: string
 *                             example: Toyota
 *                           category:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                               name_en:
 *                                 type: string
 *                                 example: "SUV"
 *                               name_ar:
 *                                 type: string
 *                                 example: "سيارات الدفع الرباعي"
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
 *                       example: 45
 *                     totalPage:
 *                       type: number
 *                       example: 5
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.patch("/getUserVehicle",checkRole,getUserVehicle)

/**
 * @swagger
 * /product/viewUserVehicle/{_id}:
 *   get:
 *     summary: View vehicle details (User)
 *     description: Fetch detailed information of a single vehicle by ID for users.
 *     tags:
 *       - Vehicle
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
 *         description: Vehicle details fetched successfully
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
 *                   example: Vehicle fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehicle:
 *                       type: array
 *                       description: Aggregation result array with one vehicle object
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name_en:
 *                             type: string
 *                             example: "Fortuner"
 *                           description_en:
 *                             type: string
 *                           price:
 *                             type: number
 *                             example: 2500000
 *                           brand:
 *                             type: string
 *                             example: Toyota
 *                           category:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                               name_en:
 *                                 type: string
 *                                 example: SUV
 *                               name_ar:
 *                                 type: string
 *                                 example: سيارات الدفع الرباعي
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       400:
 *         description: Invalid vehicle ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Vehicle not found
 *       500:
 *         description: Internal server error
 */
router.get("/viewUserVehicle/:_id",checkRole,viewUserVehicle)


//Banner Routes
/**
 * @swagger
 * /product/addBanner:
 *   post:
 *     summary: Add new banner
 *     description: Upload a banner image and create a banner with category, subCategory, and name.
 *     tags:
 *       - Banner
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
 *               - name
 *               - image
 *             properties:
 *               category:
 *                 type: string
 *                 example: "Health"
 *               subCategory:
 *                 type: string
 *                 example: "Dental"
 *               name:
 *                 type: string
 *                 example: "Summer Offer Banner"
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Banner image file (jpg, png, webp)
 *     responses:
 *       200:
 *         description: Banner added successfully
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
 *                   example: Banner added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     banner:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: 65f2c9c7a8d4a91234567890
 *                         category:
 *                           type: string
 *                           example: Health
 *                         subCategory:
 *                           type: string
 *                           example: Dental
 *                         name:
 *                           type: string
 *                           example: Summer Offer Banner
 *                         image:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Banner/17123456789.webp
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/addBanner",checkRole,tokenUserAuth,uploadUserImage.any(),addBanner)

/**
 * @swagger
 * /product/getBanner:
 *   patch:
 *     summary: Get banner list
 *     description: Fetch banners with pagination and search by banner name.
 *     tags:
 *       - Banner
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
 *                 type: number
 *                 example: 1
 *               pageSize:
 *                 type: number
 *                 example: 10
 *               search:
 *                 type: string
 *                 example: "summer"
 *     responses:
 *       200:
 *         description: Banner list fetched successfully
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
 *                   example: Banners fetched successfully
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
 *                     banner:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65f2c9c7a8d4a91234567890
 *                           name:
 *                             type: string
 *                             example: "Summer Offer"
 *                           image:
 *                             type: string
 *                             example: https://s3.amazonaws.com/bucket/Banner/17123456789.webp
 *                           category:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 example: 65a1b2c3d4e5f67890123456
 *                               name_en:
 *                                 type: string
 *                                 example: "Health"
 *                               name_ar:
 *                                 type: string
 *                                 example: "الصحة"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.patch("/getBanner",checkRole,tokenUserAuth,getBanner)
/**
 * @swagger
 * /product/viewBanner/{_id}:
 *   get:
 *     summary: View banner details
 *     description: Fetch a single banner by banner ID.
 *     tags:
 *       - Banner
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
 *         description: Banner ID
 *         example: 65f2c9c7a8d4a91234567890
 *     responses:
 *       200:
 *         description: Banner details fetched successfully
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
 *                   example: Banner fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     banner:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: "Summer Offer Banner"
 *                         image:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Banner/17123456789.webp
 *                         category:
 *                           type: object
 *                           properties:
 *                             _id:
 *                               type: string
 *                             name_en:
 *                               type: string
 *                               example: "Health"
 *                             name_ar:
 *                               type: string
 *                               example: "الصحة"
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Invalid banner ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Banner not found
 *       500:
 *         description: Internal server error
 */
router.get("/viewBanner/:_id",checkRole,tokenUserAuth,viewBanner)

/**
 * @swagger
 * /product/changeBannerStatus/{_id}:
 *   get:
 *     summary: Change banner status
 *     description: Enable or disable a banner by toggling its status.
 *     tags:
 *       - Banner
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
 *         description: Banner ID
 *         example: 65f2c9c7a8d4a91234567890
 *     responses:
 *       201:
 *         description: Banner status updated successfully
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
 *                   example: Banner Enabled
 *                 data:
 *                   type: object
 *                   properties:
 *                     banner:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         status:
 *                           type: boolean
 *                           example: true
 *       400:
 *         description: Invalid banner ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Banner not found
 *       500:
 *         description: Internal server error
 */
router.get("/changeBannerStatus/:_id",checkRole,tokenUserAuth,changeBannerStatus)
/**
 * @swagger
 * /product/editBanner/{_id}:
 *   put:
 *     summary: Edit banner
 *     description: Update banner details such as category, name, type, and image.
 *     tags:
 *       - Banner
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
 *         description: Banner ID
 *         example: 65f2c9c7a8d4a91234567890
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               category:
 *                 type: string
 *                 example: 65a1b2c3d4e5f67890123456
 *               name:
 *                 type: string
 *                 example: "Updated Banner Name"
 *               type:
 *                 type: string
 *                 example: "Home"
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: New banner image (optional)
 *     responses:
 *       200:
 *         description: Banner updated successfully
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
 *                   example: Banner updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     banner:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         type:
 *                           type: string
 *                         image:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Admins/17123456789.webp
 *                         category:
 *                           type: string
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Banner not found
 *       500:
 *         description: Internal server error
 */
router.put("/editBanner/:_id",checkRole,tokenUserAuth,uploadUserImage.any(),editBanner)
/**
 * @swagger
 * /product/deleteBanner/{_id}:
 *   delete:
 *     summary: Delete banner
 *     description: Soft delete a banner by setting isDeleted to true.
 *     tags:
 *       - Banner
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
 *         description: Banner ID
 *         example: 65f2c9c7a8d4a91234567890
 *     responses:
 *       200:
 *         description: Banner deleted successfully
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
 *                   example: Banner deleted successfully
 *                 data:
 *                   type: object
 *                   example: {}
 *       400:
 *         description: Invalid banner ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Banner not found
 *       500:
 *         description: Internal server error
 */
router.delete("/deleteBanner/:_id",checkRole,tokenUserAuth,deleteBanner)
/**
 * @swagger
 * /product/getUserBanner:
 *   get:
 *     summary: Get active banners for users
 *     description: Fetch all active banners (status = true) that are not deleted.
 *     tags:
 *       - Banner
 *     security:
 *       - token: []
 *       - language: []
 *     responses:
 *       200:
 *         description: Active banners fetched successfully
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
 *                   example: Banners fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     banner:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                             example: "Summer Offer"
 *                           image:
 *                             type: string
 *                             example: https://s3.amazonaws.com/bucket/Banner/17123456789.webp
 *                           category:
 *                             type: string
 *                           status:
 *                             type: boolean
 *                             example: true
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/getUserBanner",checkRole,getUserBanner)


///Reports Routes

/**
 * @swagger
 * /product/addReports:
 *   post:
 *     summary: Add vehicle inspection report
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - vehicle
 *               - vehicleCondition
 *               - exteriorComponents
 *               - interiorComponents
 *               - mechanicalSystem
 *               - electricalSystem
 *               - inspectionSystem
 *             properties:
 *               vehicle:
 *                 type: string
 *                 example: "64f1a2bc9d1234567890abcd"
 *               vehicleCondition:
 *                 type: string
 *                 example: "EXCELLENT"
 *               exteriorComponents:
 *                 type: string
 *                 description: JSON string
 *                 example: >
 *                   [
 *                     {"name":"Body Panels","status":"Excellent"},
 *                     {"name":"Paint Quality","status":"Excellent"}
 *                   ]
 *               interiorComponents:
 *                 type: string
 *                 description: JSON string
 *                 example: >
 *                   [
 *                     {"name":"Seats & Upholstery","status":"Excellent"},
 *                     {"name":"Dashboard & Trim","status":"Excellent"}
 *                   ]
 *               mechanicalSystem:
 *                 type: string
 *                 description: JSON string
 *                 example: >
 *                   [
 *                     {"name":"Engine Performance","status":"Excellent"},
 *                     {"name":"Braking System","status":"Excellent"}
 *                   ]
 *               electricalSystem:
 *                 type: string
 *                 description: JSON string
 *                 example: >
 *                   [
 *                     {"name":"Battery & Charging","status":"Excellent"},
 *                     {"name":"Infotainment System","status":"Excellent"}
 *                   ]
 *               inspectionSystem:
 *                 type: string
 *                 description: JSON string
 *                 example: >
 *                   [
 *                     {"name":"Pristine Paint Condition","status":"Excellent"},
 *                     {"name":"Flawless Interior","status":"Excellent"}
 *                   ]
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Upload inspection PDF file
 *     responses:
 *       200:
 *         description: Report added successfully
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
 *                   example: REPORTS_ADDED
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: object
 *       206:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */
router.post("/addReports",checkRole,tokenUserAuth,uploadUserImage.any(),addReports)

/**
 * @swagger
 * /product/getReportsByVehicle/{_id}:
 *   get:
 *     summary: Get inspection report by vehicle ID
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         description: Vehicle ID
 *         schema:
 *           type: string
 *           example: "64f1a2bc9d1234567890abcd"
 *     responses:
 *       200:
 *         description: Report fetched successfully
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
 *                   example: REPORTS_List
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: object
 *                       nullable: true
 *       404:
 *         description: Report not found
 *       500:
 *         description: Internal server error
 */
router.get("/getReportsByVehicle/:_id",checkRole,getReportsByVehicle)
/**
 * @swagger
 * /product/viewReports/{id}:
 *   get:
 *     summary: View report details
 *     description: Fetch a single report by ID along with associated vehicle details.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Report ID
 *     responses:
 *       201:
 *         description: Report fetched successfully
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
 *                   example: Reports fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: 65a12bcf9c1234567890abcd
 *                         vehicleCondition:
 *                           type: string
 *                           example: Good
 *                         reportPdf:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Document/report.pdf
 *                         vehicle:
 *                           type: object
 *                           properties:
 *                             _id:
 *                               type: string
 *                               example: 65a12bcf9c1234567890aaaa
 *                             name_en:
 *                               type: string
 *                               example: Toyota Corolla
 *                             name_ar:
 *                               type: string
 *                               example: تويوتا كورولا
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                           example: 2025-01-10T12:30:00Z
 *                 statusCode:
 *                   type: number
 *                   example: 201
 *       206:
 *         description: Report not found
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
 *                   example: Reports not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
router.get("/viewReports/:_id",checkRole,tokenUserAuth,viewReports)

/**
 * @swagger
 * /product/deleteReports/{id}:
 *   delete:
 *     summary: Delete a report
 *     description: Soft delete a report by setting isDeleted to true.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Report ID
 *     responses:
 *       201:
 *         description: Report deleted successfully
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
 *                   example: Reports deleted successfully
 *                 data:
 *                   type: object
 *                   example: {}
 *                 statusCode:
 *                   type: number
 *                   example: 201
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Report not found
 *       500:
 *         description: Internal Server Error
 */
router.delete("/deleteReports/:_id",checkRole,tokenUserAuth,deleteReports)

/**
 * @swagger
 * /product/editReports/{id}:
 *   put:
 *     summary: Edit report details
 *     description: Update report inspection details and upload report PDF for an existing report.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Report ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               reportPdf:
 *                 type: string
 *                 format: binary
 *                 description: PDF report document
 *               vehicleCondition:
 *                 type: string
 *                 example: Good
 *               exteriorComponents:
 *                 type: string
 *                 example: '[{"part":"Door","status":"OK"}]'
 *               interiorComponents:
 *                 type: string
 *                 example: '[{"part":"Seat","status":"OK"}]'
 *               mechanicalSystem:
 *                 type: string
 *                 example: '[{"part":"Engine","status":"OK"}]'
 *               electricalSystem:
 *                 type: string
 *                 example: '[{"part":"Battery","status":"OK"}]'
 *               inspectionSystem:
 *                 type: string
 *                 example: '[{"stage":"Final","status":"Passed"}]'
 *     responses:
 *       200:
 *         description: Report updated successfully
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
 *                   example: REPORTS_UPDATED
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: 65a12bcf9c1234567890abcd
 *                         vehicleCondition:
 *                           type: string
 *                           example: Good
 *                         reportPdf:
 *                           type: string
 *                           example: https://s3.amazonaws.com/bucket/Document/report.pdf
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Report not found
 *       500:
 *         description: Internal Server Error
 */
router.put("/editReports/:_id",checkRole,tokenUserAuth,uploadUserImage.any(),editReports)
/**
 * @swagger
 * /product/getAllReports:
 *   patch:
 *     summary: Get logged-in user reports
 *     description: Fetch paginated reports created by the authenticated user along with vehicle details.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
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
 *         description: Reports fetched successfully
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
 *                   example: Reports fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     reports:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65a12bcf9c1234567890abcd
 *                           reason:
 *                             type: string
 *                             example: Incorrect vehicle details
 *                           description:
 *                             type: string
 *                             example: Vehicle year does not match documents
 *                           vehicle:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 example: 65a12bcf9c1234567890aaaa
 *                               name_en:
 *                                 type: string
 *                                 example: Toyota Corolla
 *                               name_ar:
 *                                 type: string
 *                                 example: تويوتا كورولا
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             example: 2025-01-10T12:30:00Z
 *                     page:
 *                       type: number
 *                       example: 1
 *                     pageSize:
 *                       type: number
 *                       example: 10
 *                     total:
 *                       type: number
 *                       example: 45
 *                     totalPage:
 *                       type: number
 *                       example: 5
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *       401:
 *         description: Unauthorized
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
 *                   example: Unauthorized access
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
 *                   example: Internal Server Error
 */
router.patch("/getAllReports",checkRole,tokenUserAuth,getUserReports)
module.exports=router