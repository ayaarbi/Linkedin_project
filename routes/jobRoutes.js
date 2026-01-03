const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const isAuth = require('../middleware/is-auth'); 
const isCompany = require('../middleware/is-company');

router.use(isAuth); 

//tout le monde peuvent voir les offres
router.get('/', jobController.getAllJobs); 

//reservé au entreprises
router.get('/create', isCompany, jobController.getCreateJob);
router.post('/create', isCompany, jobController.postCreateJob);
router.post('/delete/:id', isCompany, jobController.deleteJob);
router.get('/:id/applicants', isCompany, jobController.getJobApplicants);

router.post('/apply/:id', jobController.applyToJob);

module.exports = router;