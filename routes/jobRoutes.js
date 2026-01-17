const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const isAuth = require('../middleware/is-auth'); 
const isCompany = require('../middleware/is-company');

router.use(isAuth); 

//everyone can see job listings
router.get('/', jobController.getAllJobs); 

//for company: create, delete, view applicants
router.get('/create', isCompany, jobController.getCreateJob);
router.post('/create', isCompany, jobController.postCreateJob);
router.post('/delete/:id', isCompany, jobController.deleteJob);
router.get('/:id/applicants', isCompany, jobController.getJobApplicants);

router.post('/apply/:id', jobController.applyToJob);

module.exports = router;