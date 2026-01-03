const User = require('../models/User');

exports.getSearchResults = async (req, res) => {
    try {
        let query = req.query.q; 

        if (!query) {
            return res.redirect('/');
        }
        query = query.trim(); 
        const users = await User.find({
            $or: [
                { firstname: { $regex: '^' + query, $options: 'i' } },
                { lastname: { $regex: '^' + query, $options: 'i' } },
                { companyName: { $regex: '^' + query, $options: 'i' } } 
            ]
        }).select('firstname lastname companyName photo role bio'); 
        res.render('search/search-results', {
            pageTitle: `Résultats pour "${query}"`,
            users: users,
            query: query,
            path: '/search'
        });

    } catch (err) {
        console.log(err);
        res.redirect('/');
    }
};