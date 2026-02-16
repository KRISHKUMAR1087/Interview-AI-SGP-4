const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

// Protect all routes with auth and admin middleware
router.get('/dashboard-data', auth, admin, adminController.getDashboardData);
router.post('/create-admin', auth, admin, adminController.createAdmin);
router.delete('/users/:id', auth, admin, adminController.deleteUser);
router.put('/users/:id/role', auth, admin, adminController.updateUserRole);
router.get('/users/:id/details', auth, admin, adminController.getUserDetails);
// router.get('/users/:id/details', adminController.getUserDetails); // TEMP: Disable auth for debugging

module.exports = router;
