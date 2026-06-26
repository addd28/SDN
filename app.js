const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const treeRoutes = require('./routes/treeRoutes');

const app = express();
const PORT = 3000;

// ── Connect MongoDB ────────────────────────────────────────────
mongoose.connect('mongodb://127.0.0.1:27017/TreeShop')
  .then(() => console.log('✅ MongoDB connected — TreeShop'))
  .catch(err => console.error('❌ MongoDB error:', err));

// ── View Engine ────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Middleware ─────────────────────────────────────────────────
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Routes ─────────────────────────────────────────────────────
app.use('/', treeRoutes);

// ── Start ──────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
