const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/', categoryController.getAllCategories);
router.post('/', verifyToken, requireRole('ADMIN'), categoryController.createCategory);

module.exports = router;
