const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');
const isAuth = require('../middleware/is-auth');

router.get('/', isAuth, searchController.getSearchResults);

module.exports = router;