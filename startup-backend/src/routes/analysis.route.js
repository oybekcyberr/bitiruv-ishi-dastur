const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysis.controller');
const auth = require('../middleware/auth.middleware');
const awaitHandlerFactory = require('../middleware/awaitHandlerFactory.middleware');

router.get('/overview', auth(), awaitHandlerFactory(analysisController.getOverview));

module.exports = router;
