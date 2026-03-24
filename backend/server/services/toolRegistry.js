const crmFunctions = require("./crmTools");

const toolRegistry = {
  getTodaysLeads: crmFunctions.getTodaysLeads,
  getTodaysConversions: crmFunctions.getTodaysConversions,
  getOrdersToday: crmFunctions.getOrdersToday,
  getBookingsToday: crmFunctions.getBookingsToday,
  getLeadsByDateRange:crmFunctions.getLeadsByDateRange,
  getBookingsByCategory: crmFunctions.getBookingsByCategory,
  sendEmailToUser: crmFunctions.sendEmailToUser,
  getDashboardAnalytics: crmFunctions.getDashboardAnalytics,
  updateRecordStage: crmFunctions.updateRecordStage,
  getServiceBreakdown: crmFunctions.getServiceBreakdown,
  getHistoricalConversions: crmFunctions.getHistoricalConversions,
  findRecord: crmFunctions.findRecord,
  dynamicDataQuery: crmFunctions.dynamicDataQuery,
  calculate: crmFunctions.calculate,
  getRecordsByAgent: crmFunctions.getRecordsByAgent
};

module.exports = toolRegistry;