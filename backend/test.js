const mongoose = require('mongoose');
const CRMUser = require('./api/models/CRMUser');
require('dotenv').config({ path: './server/.env' });

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const users = await CRMUser.find({}).select('userId role reportsTo agentName');
  console.log(users);
  process.exit(0);
}
check();
