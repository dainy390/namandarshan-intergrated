const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../server/.env') });

const Temple = require('../api/models/Temple');
const Darshan = require('../api/models/Darshan');
const Prasadam = require('../api/models/Prasadam');
const Chadhava = require('../api/models/Chadhava');

const listEntities = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB");

        const temples = await Temple.find({}, 'name location');
        const darshans = await Darshan.find({}, 'name location');
        const prasadams = await Prasadam.find({}, 'title templeName');
        const chadhavas = await Chadhava.find({}, 'name templeName');

        console.log(JSON.stringify({ temples, darshans, prasadams, chadhavas }, null, 2));
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

listEntities();
