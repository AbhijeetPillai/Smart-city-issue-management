const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const issueController = require('../controllers/issueController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Multer config — store uploads locally
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ok = allowed.test(path.extname(file.originalname).toLowerCase()) &&
               allowed.test(file.mimetype);
    ok ? cb(null, true) : cb(new Error('Only JPEG, PNG, and WebP images are allowed.'));
  },
});

router.get('/', issueController.getAllIssues);
router.get('/mine', requireAuth, issueController.getMyIssues);
router.post('/', requireAuth, upload.single('image'), issueController.createIssue);
router.patch('/:id/status', requireAuth, requireAdmin, issueController.updateIssueStatus);
router.post('/:id/upvote', requireAuth, issueController.upvoteIssue);
router.delete('/:id', requireAuth, requireAdmin, issueController.deleteIssue);

module.exports = router;
