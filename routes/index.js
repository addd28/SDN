const express = require('express');
const router = express.Router();
const { getHomePage, addTree, getAboutPage } = require('../controllers/treeController');

// ─── Home Page ────────────────────────────────────────────────────────────────
router.get('/', getHomePage);

// ─── Add Tree (POST) ──────────────────────────────────────────────────────────
// addTree là một mảng middleware [upload.single, async handler]
router.post('/add', ...addTree);

// ─── About Page ───────────────────────────────────────────────────────────────
router.get('/about', getAboutPage);

module.exports = router;
