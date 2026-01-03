const Job = require('../models/Job');
const User = require('../models/User');
const Notification = require('../models/Notification');

//Lister touts les offres pour tout
exports.getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find().populate('company') .sort({ createdAt: -1 });
        res.render('jobs/index', { 
            pageTitle: 'Offres d\'emploi', 
            jobs: jobs,
            path: '/jobs'
        });
    } catch (err) {
        console.log(err);
    }
};

//Affichage de formulaire de creation d'uun offre pour entreprise seulement
exports.getCreateJob = (req, res) => {
    res.render('jobs/create', { pageTitle: 'Publier une offre' });
};

//Traitement de la creation (Entreprise seulement)
exports.postCreateJob = async (req, res) => {
    try {
        const { title, location, type, description } = req.body;
        const companyId = req.session.user._id;
        const newJob = new Job({
            title,
            location,
            type, 
            description,
            company: companyId
        });
        await newJob.save();

        const followers = await User.find({ following: companyId });
        if (followers.length > 0) {
            const notifications = followers.map(follower => ({
                recipient: follower._id,
                sender: companyId,
                type: 'alert', 
                message: `Nouvelle offre publiée : ${title}`,
                relatedJob: newJob._id,
                read: false,
                createdAt: new Date()
            }));

            await Notification.insertMany(notifications);
            console.log(`${followers.length} notifications envoyées aux abonnés.`);
        }
        res.redirect('/jobs');
    } catch (err) {
        console.log(err);
        res.status(500).send('Erreur creation offre');
    }
};

//Supprimer une offre
exports.deleteJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        await Job.findOneAndDelete({ _id: jobId, company: req.session.user._id });
        res.redirect('/jobs');
    } catch (err) {
        res.redirect('/jobs');
    }
};

//Postuler à une offre par le candidat
exports.applyToJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.session.user._id;

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({ success: false, message: "Offre introuvable." });
        }

        if (!job.applicants) {   
            job.applicants = []; 
        }

        const alreadyApplied = job.applicants.some(app => app.user.toString() === userId.toString());
        if (alreadyApplied) {
            return res.json({ success: false, message: "Vous avez déjà postulé à cette offre" });
        }

        job.applicants.push({ user: userId });
        await job.save();

        await Notification.create({
            recipient: job.company, 
            sender: userId,        
            type: 'application',    
            relatedJob: job._id,
            message: `Nouveau candidat intéressé par votre offre : ${job.title}`
        });

        res.json({ success: true, message: "Candidature envoyée avec succès !" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Erreur technique." });
    }
};

//Voir les candidats par Entreprise
exports.getJobApplicants = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('applicants.user'); 
        if (!job) {
            return res.redirect('/jobs');
        }

        res.render('jobs/applicants', { 
            pageTitle: 'Candidats',
            job: job,
            path: '/jobs'
        });

    } catch (err) {
        console.log(err);
        res.redirect('/jobs');
    }
};