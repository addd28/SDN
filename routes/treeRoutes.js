const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/treeController');

router.get('/',              ctrl.getIndex);
router.post('/add',          ...ctrl.addTree);
router.get('/edit/:id',      ctrl.getEdit);
router.post('/edit/:id',     ...ctrl.updateTree);
router.post('/delete/:id',   ctrl.deleteTree);
router.post('/reset',        ctrl.resetAll);
router.get('/about',         ctrl.getAbout);

module.exports = router;
