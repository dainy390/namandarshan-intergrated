const mongoose = require('mongoose');
const CRMUser = require('./api/models/CRMUser');
require('dotenv').config({ path: './server/.env' });

async function fixHierarchy() {
  try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("Connected to MongoDB.");

      const users = await CRMUser.find({});
      
      const masterAdmins = users.filter(u => u.role === 'master_admin');
      const admins = users.filter(u => u.role === 'admin');
      const managers = users.filter(u => u.role === 'manager' || u.role === 'team');
      const agents = users.filter(u => u.role === 'agent' || !['master_admin','admin','manager','team'].includes(u.role));

      const topMaster = masterAdmins[0];
      const topAdmin = admins[0] || topMaster;
      const topManager = managers[0] || topAdmin;

      if (topMaster) {
          for (const admin of admins) {
              if (admin._id.toString() !== topMaster._id.toString() && !admin.reportsTo) {
                  admin.reportsTo = topMaster.userId;
                  await admin.save();
              }
          }
      }

      if (topAdmin) {
          for (const manager of managers) {
              if (manager._id.toString() !== topAdmin._id.toString() && !manager.reportsTo) {
                  manager.reportsTo = topAdmin.userId;
                  await manager.save();
              }
          }
      }

      if (topManager) {
          for (const agent of agents) {
              if (agent._id.toString() !== topManager._id.toString() && !agent.reportsTo) {
                  agent.reportsTo = topManager.userId;
                  await agent.save();
              }
          }
      }

      console.log("Hierarchy structure applied successfully.");
  } catch(e) { console.error(e); }
  finally { process.exit(0); }
}

fixHierarchy();
