const multer  = require('multer');
const path    = require('path');
const Tree    = require('../models/Tree');

// ── Multer: lưu ảnh vào public/images/ ───────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, '../public/images')),
  filename: (req, file, cb) => {
    const ext    = path.extname(file.originalname);
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, unique + ext);
  },
});
const fileFilter = (req, file, cb) => {
  /image\/(jpeg|jpg|png|gif|webp)/i.test(file.mimetype)
    ? cb(null, true)
    : cb(new Error('Chỉ chấp nhận file ảnh'));
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── Helpers ───────────────────────────────────────────────────
function validate(treename, description) {
  const errors = [];
  if (!treename || !treename.trim())    errors.push('Tree Name is required.');
  if (!description || !description.trim()) errors.push('Description is required.');
  return errors;
}

function resolveImage(file, bodyImage, fallback = '') {
  if (file) return '/images/' + file.filename;       // file vừa upload
  if (bodyImage && bodyImage.trim()) return bodyImage.trim(); // URL/path nhập tay
  return fallback;                                   // giữ nguyên ảnh cũ
}

// ── GET / ─────────────────────────────────────────────────────
exports.getIndex = async (req, res) => {
  try {
    const limit      = 5;                                   // số dòng mỗi trang
    const page       = Math.max(1, parseInt(req.query.page) || 1);
    const total      = await Tree.countDocuments();
    const totalPages = Math.ceil(total / limit);
    const safePage   = Math.min(page, Math.max(totalPages, 1));

    const trees = await Tree.find()
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * limit)
      .limit(limit);

    res.render('index', {
      trees,
      errors: [],
      old: {},
      pagination: {
        page: safePage,
        totalPages,
        total,
        limit,
        hasPrev: safePage > 1,
        hasNext: safePage < totalPages,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

// ── POST /add ────────────────────────────────────────────────
exports.addTree = [
  upload.single('imageFile'),
  async (req, res) => {
    const { treename, description, imageUrl } = req.body;
    const errors = validate(treename, description);

    if (errors.length) {
      const total      = await Tree.countDocuments();
      const limit      = 5;
      const totalPages = Math.ceil(total / limit);
      const trees = await Tree.find().sort({ createdAt: -1 }).limit(limit);
      return res.status(400).render('index', {
        trees, errors, old: { treename, description, imageUrl },
        pagination: { page: 1, totalPages, total, limit, hasPrev: false, hasNext: totalPages > 1 },
      });
    }

    await Tree.create({
      treename:    treename.trim(),
      description: description.trim(),
      image:       resolveImage(req.file, imageUrl),
    });
    res.redirect('/');
  },
];

// ── GET /edit/:id ─────────────────────────────────────────────
exports.getEdit = async (req, res) => {
  try {
    const tree = await Tree.findById(req.params.id);
    if (!tree) return res.status(404).send('Not found');
    res.render('edit', { tree, errors: [] });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

// ── POST /edit/:id ────────────────────────────────────────────
exports.updateTree = [
  upload.single('imageFile'),
  async (req, res) => {
    const { treename, description, imageUrl } = req.body;
    const errors = validate(treename, description);

    const tree = await Tree.findById(req.params.id);
    if (!tree) return res.status(404).send('Not found');

    if (errors.length) {
      return res.status(400).render('edit', { tree, errors });
    }

    tree.treename    = treename.trim();
    tree.description = description.trim();
    tree.image       = resolveImage(req.file, imageUrl, tree.image);
    await tree.save();
    res.redirect('/');
  },
];

// ── POST /delete/:id ──────────────────────────────────────────
exports.deleteTree = async (req, res) => {
  try {
    await Tree.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

// ── POST /reset ───────────────────────────────────────────────
exports.resetAll = async (req, res) => {
  try {
    await Tree.deleteMany({});
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

// ── GET /about ────────────────────────────────────────────────
exports.getAbout = (req, res) => res.render('about');
