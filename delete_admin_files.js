const fs = require('fs');
const path = require('path');

const root = __dirname; 
const files = [
  'src/pages/AdminDashboard.tsx',
  'src/components/AdminRoute.tsx',
  'backend/ensure_admin_user.js',
  'backend/scripts/create_admin.js',
  'backend/src/controllers/adminController.js',
  'backend/src/routes/adminRoutes.js',
  'backend/src/middleware/adminMiddleware.js'
];

files.forEach(f => {
    const fullPath = path.join(root, f);
    try {
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(`Deleted: ${f}`);
        } else {
            console.log(`Not found: ${f}`);
        }
    } catch (e) {
        console.error(`Error deleting ${f}:`, e);
    }
});
