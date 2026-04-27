const db = require('../db/db-sequelize');
// let migration = require('./migration');
require('../models/user.model');
require('../models/faculty.model');
require('../models/group.model');
require('../models/test.model');
require('../models/question.model');
require('../models/result.model');
require('../models/assignment.model');
require('../models/assignmentSubmission.model');

module.exports = async function(){
    await db.sync();
    db.authenticate()
    .then(() => {
        console.log('Baza bilan aloqa ulandi');
        // migration();
    })
    // .catch(err => { Global exception hadler borligi uchun
    //     console.error('Baza bilan aloqa uzildi xatolik ->:', err);
    // });
}
