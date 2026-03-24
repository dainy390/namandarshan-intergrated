const Booking = require("../../api/models/Booking");
const Order = require("../../api/models/Order");
const Lead = require("../../api/models/Lead");

async function getTodaysLeads() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const [bookingCount, orderCount, leadCount] = await Promise.all([
    Booking.countDocuments({ createdAt: { $gte: start } }),
    Order.countDocuments({ createdAt: { $gte: start } }),
    Lead.countDocuments({ createdAt: { $gte: start } })
  ]);

  return { todaysLeads: bookingCount + orderCount + leadCount };
}

async function getTodaysConversions() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];

  const [bookingConversions, orderConversions, leadConversions] = await Promise.all([
    Booking.countDocuments({
      status: { $in: wonStatuses },
      createdAt: { $gte: start }
    }),
    Order.countDocuments({
      status: { $in: wonStatuses },
      createdAt: { $gte: start }
    }),
    Lead.countDocuments({
      currentStage: { $in: wonStatuses },
      createdAt: { $gte: start }
    })
  ]);

  return { todaysConversions: bookingConversions + orderConversions + leadConversions };
}

async function getOrdersToday() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const orders = await Order.countDocuments({
    createdAt: { $gte: start }
  });

  return { todaysOrders: orders };
}

async function getBookingsToday() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const bookings = await Booking.countDocuments({
    createdAt: { $gte: start }
  });

  return { todaysBookings: bookings };
}

async function getLeadsByDateRange({ startDate, endDate }) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const [bookingCount, orderCount, leadCount] = await Promise.all([
    Booking.countDocuments({ createdAt: { $gte: start, $lte: end } }),
    Order.countDocuments({ createdAt: { $gte: start, $lte: end } }),
    Lead.countDocuments({ createdAt: { $gte: start, $lte: end } })
  ]);

  return {
    startDate,
    endDate,
    totalRecords: bookingCount + orderCount + leadCount
  };
}

const { sendEmail } = require("../../utils/mailer");

async function getBookingsByCategory({ category, startDate, endDate }) {
  const lowerCategory = (category || "").toLowerCase();
  const query = { type: lowerCategory };

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  const [bookingCount, leadCount] = await Promise.all([
    Booking.countDocuments(query),
    Lead.countDocuments({ 'templeAndDate.serviceType': lowerCategory, ...(query.createdAt ? { createdAt: query.createdAt } : {}) })
  ]);

  let totalCount = bookingCount + leadCount;

  // Include Orders if category is prasadam
  if (lowerCategory === 'prasadam') {
    const orderCount = await Order.countDocuments(query.createdAt ? { createdAt: query.createdAt } : {});
    totalCount += orderCount;
  }

  return { category, count: totalCount, startDate: startDate || "all-time", endDate: endDate || "all-time" };
}

async function sendEmailToUser(params) {
  const to = params.to || params.recipient || params.email;
  const subject = params.subject || "Greetings from Namardarshan";
  const html = params.html || params.body || params.message || params.text;

  if (!to) {
    return { success: false, message: "Recipient email (to) is required." };
  }
  if (!html) {
    return { success: false, message: "Email content (html) is required." };
  }

  try {
    await sendEmail(to, subject, html);
    return { success: true, message: `Email successfully sent to ${to}` };
  } catch (err) {
    return { success: false, message: `Failed to send email to ${to}: ${err.message}` };
  }
}

async function getDashboardAnalytics({ dateRange = "30", crmType = "all", month, year }) {
  const endDate = new Date();
  const startDate = new Date();
  let dateQuery = {};
  let daysInRange = 30;

  if (dateRange === 'all') {
    daysInRange = 365;
    startDate.setFullYear(2020);
    dateQuery = {};
  } else if (dateRange === 'today') {
    daysInRange = 1;
    startDate.setHours(0, 0, 0, 0);
    dateQuery = { $gte: startDate };
  } else if (dateRange === 'month' && month && year) {
    const monthIndex = parseInt(month) - 1;
    const yearNum = parseInt(year);
    startDate.setFullYear(yearNum, monthIndex, 1);
    startDate.setHours(0, 0, 0, 0);
    endDate.setFullYear(yearNum, monthIndex + 1, 0);
    endDate.setHours(23, 59, 59, 999);
    daysInRange = endDate.getDate();
    dateQuery = { $gte: startDate, $lte: endDate };
  } else {
    daysInRange = parseInt(dateRange);
    startDate.setDate(startDate.getDate() - daysInRange);
    dateQuery = { $gte: startDate, $lte: endDate };
  }

  const TYPE_MAPPINGS = {
    darshan: ['darshan', 'temple'],
    puja: ['puja'],
    astro: ['astro', 'astrology'],
    chadhava: ['chadhava', 'Chadhava Service Request'],
    prasadam: ['prasadam', 'Prasadam Service Request'],
    yatra: ['yatra', 'Yatra Inquiry', 'Yatra Service Request', 'international_inquiry', 'package'],
    inquiry: ['general', 'General Inquiry', 'inquiry']
  };

  const bookingQuery = {};
  if (Object.keys(dateQuery).length > 0) bookingQuery.createdAt = dateQuery;

  if (crmType !== "all") {
    const lowerType = crmType.toLowerCase();
    const mappedTypes = TYPE_MAPPINGS[lowerType];
    if (mappedTypes) bookingQuery.type = { $in: mappedTypes };
    else bookingQuery.type = crmType;
  }

  const orderQuery = { ...bookingQuery };
  delete orderQuery.type;
  if (crmType !== "all" && crmType.toLowerCase() !== "prasadam") orderQuery._id = null;

  const leadQuery = { ...bookingQuery };
  if (crmType !== "all") {
    const lowerType = crmType.toLowerCase();
    leadQuery['templeAndDate.serviceType'] = lowerType;
    delete leadQuery.type;
  }

  const [bookings, orders, leads] = await Promise.all([
    Booking.find(bookingQuery).select('type status createdAt bookingDetails pricing'),
    Order.find(orderQuery).select('createdAt status totalAmount prasadamTitle'),
    Lead.find(leadQuery).select('templeAndDate currentStage createdAt revenue convertedDate')
  ]);

  const normalizedItems = bookings.map(b => ({
    type: b.type,
    status: b.status,
    createdAt: b.createdAt,
    revenue: parseFloat(b.bookingDetails?.amount || b.pricing?.finalAmount || 0) || 0
  }));

  orders.forEach(o => {
    normalizedItems.push({
      type: 'prasadam',
      status: o.status,
      createdAt: o.createdAt,
      revenue: parseFloat(o.totalAmount) || 0
    });
  });

  leads.forEach(l => {
    normalizedItems.push({
      type: l.templeAndDate?.serviceType,
      status: l.currentStage,
      createdAt: l.createdAt,
      revenue: parseFloat(l.revenue) || 0
    });
  });

  const totalLeads = normalizedItems.length;
  const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];
  const conversions = normalizedItems.filter(item => item.status && wonStatuses.includes(item.status.toLowerCase())).length;
  const conversionRate = totalLeads > 0 ? ((conversions / totalLeads) * 100).toFixed(1) : 0;

  let totalRevenue = 0;
  normalizedItems.forEach(item => {
    if (item.status && wonStatuses.includes(item.status.toLowerCase())) {
      totalRevenue += item.revenue;
    }
  });

  const statusDistribution = {};
  normalizedItems.forEach(item => {
    const status = item.status || "pending";
    statusDistribution[status] = (statusDistribution[status] || 0) + 1;
  });

  // Calculate CRM stats for recommendations
  const crmStats = {
    darshan: 0, puja: 0, astro: 0, prasadam: 0, yatra: 0, chadhava: 0, inquiry: 0
  };
  
  normalizedItems.forEach(item => {
    const t = (item.type || '').toLowerCase();
    for(const [category, variants] of Object.entries(TYPE_MAPPINGS)) {
      if(variants.map(v => v.toLowerCase()).includes(t)) {
        crmStats[category]++;
        break;
      }
    }
  });

  // Calculate insights
  const servicePerformance = Object.entries(crmStats).map(([name, count]) => ({
    name,
    count,
    revenue: normalizedItems
      .filter(item => {
        const t = (item.type || '').toLowerCase();
        return TYPE_MAPPINGS[name]?.map(v => v.toLowerCase()).includes(t);
      })
      .filter(item => item.status && wonStatuses.includes(item.status.toLowerCase()))
      .reduce((sum, item) => sum + item.revenue, 0)
  })).sort((a, b) => b.revenue - a.revenue);

  const topServiceByRevenue = servicePerformance[0] || null;
  const topServiceByVolume = [...servicePerformance].sort((a, b) => b.count - a.count)[0] || null;

  const bottleneckStatus = Object.entries(statusDistribution)
    .filter(([status]) => !wonStatuses.includes(status.toLowerCase()) && !['lost', 'not interested', 'cancelled', 'duplicate/invalid'].includes(status.toLowerCase()))
    .sort((a, b) => b[1] - a[1])[0] || null;

  return {
    metrics: {
      totalRevenue,
      totalLeads,
      conversions,
      conversionRate: parseFloat(conversionRate),
      avgLeadsPerDay: (totalLeads / daysInRange).toFixed(1),
      avgConversionsPerDay: (conversions / daysInRange).toFixed(1)
    },
    crmStats,
    statusDistribution,
    dateRange: { start: startDate, end: endDate, days: daysInRange },
    insights: {
      topServiceByRevenue,
      topServiceByVolume,
      bottleneckStatus: bottleneckStatus ? { status: bottleneckStatus[0], count: bottleneckStatus[1] } : null,
      healthScore: totalLeads > 0 ? Math.min(100, (parseFloat(conversionRate) * 2) + 20).toFixed(0) : 0
    }
  };
}

async function updateRecordStage({ id, email, stage, type = "booking" }) {
  try {
    let Model;
    let query = {};
    
    // Normalize stage name
    let normalizedStage = (stage || "").toLowerCase().trim();
    const stageMap = {
      'won': 'converted/won',
      'paid': 'converted/won',
      'confirmed': 'converted/won',
      'lost': 'lost',
      'not interested': 'not interested',
      'interested': 'interested'
    };
    if (stageMap[normalizedStage]) normalizedStage = stageMap[normalizedStage];

    if (type === "order") {
      Model = Order;
      if (id) query._id = id;
      else if (email) query["userDetails.email"] = email;
    } else if (type === "lead") {
      Model = Lead;
      if (id) query.$or = [{ _id: id }, { leadId: id }];
      else if (email) query["leadInformation.email"] = email;
    } else {
      Model = Booking;
      if (id) query._id = id;
      else if (email) query["userDetails.email"] = email;
    }

    if (Object.keys(query).length === 0) {
      return { success: false, message: "Either ID or Email is required" };
    }

    const updateField = type === "lead" ? { currentStage: normalizedStage } : { status: normalizedStage };
    const updated = await Model.findOneAndUpdate(query, updateField, { new: true });

    if (!updated) {
      if (type === "lead" && id && !id.toString().match(/^[0-9a-fA-F]{24}$/)) {
         const retryUpdate = await Lead.findOneAndUpdate({ leadId: id }, updateField, { new: true });
         if (retryUpdate) return { success: true, message: `Stage updated to ${normalizedStage} for lead ${id}`, data: retryUpdate };
      }
      return { success: false, message: "Record not found with provided " + (id ? "ID" : "Email") };
    }
    return { success: true, message: `Stage updated to ${normalizedStage} for ${type} record`, data: updated };
  } catch (err) {
    return { success: false, message: `Failed to update stage: ${err.message}` };
  }
}

async function findRecord({ query: searchQuery }) {
  if (!searchQuery || searchQuery.length < 2) {
    return { success: false, message: "Search query must be at least 2 characters" };
  }
  const regex = new RegExp(searchQuery, 'i');
  
  const [bookings, leads, orders] = await Promise.all([
    Booking.find({
      $or: [
        { 'userDetails.name': regex },
        { 'userDetails.email': regex },
        { 'userDetails.mobile': regex },
        { 'serviceName': regex }
      ]
    }).limit(10).lean(),
    Lead.find({
      $or: [
        { 'leadInformation.name': regex },
        { 'leadInformation.email': regex },
        { 'contactDetails.mobile': regex }
      ]
    }).limit(10).lean(),
    Order.find({
      $or: [
        { 'userDetails.name': regex },
        { 'userDetails.email': regex },
        { 'userDetails.mobile': regex },
        { 'prasadamTitle': regex }
      ]
    }).limit(10).lean()
  ]);

  return {
    results: [
      ...bookings.map(b => ({ ...b, source: 'booking' })),
      ...leads.map(l => ({ ...l, source: 'lead' })),
      ...orders.map(o => ({ ...o, source: 'order' }))
    ]
  };
}

async function getHistoricalConversions({ startDate, endDate }) {
  const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];
  const query = { 
    $or: [
      { status: { $in: wonStatuses } },
      { currentStage: { $in: wonStatuses } }
    ]
  };

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  const [bookingCount, orderCount, leadCount] = await Promise.all([
    Booking.countDocuments({ ...query, status: { $in: wonStatuses } }),
    Order.countDocuments({ ...query, status: { $in: wonStatuses } }),
    Lead.countDocuments({ ...query, currentStage: { $in: wonStatuses } })
  ]);

  return {
    wonStages: wonStatuses,
    totalConversions: bookingCount + orderCount + leadCount,
    breakdown: { bookings: bookingCount, orders: orderCount, leads: leadCount },
    period: { start: startDate || "all-time", end: endDate || "all-time" }
  };
}

async function getServiceBreakdown({ startDate, endDate } = {}) {
  const TYPE_MAPPINGS = {
    darshan: ['darshan', 'temple'],
    puja: ['puja'],
    astro: ['astro', 'astrology'],
    prasadam: ['prasadam', 'Prasadam Service Request'],
    yatra: ['yatra', 'Yatra Inquiry', 'Yatra Service Request', 'international_inquiry', 'package'],
    chadhava: ['chadhava', 'Chadhava Service Request'],
    inquiry: ['general', 'General Inquiry', 'inquiry']
  };

  const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];
  const results = {};
  
  const dateQuery = {};
  if (startDate) dateQuery.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dateQuery.$lte = end;
  }
  const hasDateQuery = Object.keys(dateQuery).length > 0;

  for (const [category, variants] of Object.entries(TYPE_MAPPINGS)) {
    const bookingQuery = { type: { $in: variants } };
    const leadQuery = { 'templeAndDate.serviceType': { $in: variants } };
    
    if (hasDateQuery) {
        bookingQuery.createdAt = dateQuery;
        leadQuery.createdAt = dateQuery;
    }
    
    const [bookingItems, leadItems] = await Promise.all([
      Booking.find(bookingQuery).select('status bookingDetails pricing'),
      Lead.find(leadQuery).select('currentStage revenue')
    ]);
    
    let leads = bookingItems.length + leadItems.length;
    let conversions = 0;
    let revenue = 0;

    bookingItems.forEach(item => {
      const isWon = item.status && wonStatuses.includes(item.status.toLowerCase());
      if (isWon) {
        conversions++;
        revenue += parseFloat(item.bookingDetails?.amount || item.pricing?.finalAmount || 0) || 0;
      }
    });

    leadItems.forEach(item => {
      const isWon = item.currentStage && wonStatuses.includes(item.currentStage.toLowerCase());
      if (isWon) {
        conversions++;
        revenue += parseFloat(item.revenue || 0) || 0;
      }
    });

    // Special handling for prasadam to include Orders
    if (category === 'prasadam') {
      const orderQuery = hasDateQuery ? { createdAt: dateQuery } : {};
      const orders = await Order.find(orderQuery).select('status totalAmount');
      leads += orders.length;
      orders.forEach(order => {
        const isWon = order.status && wonStatuses.includes(order.status.toLowerCase());
        if (isWon) {
          conversions++;
          revenue += parseFloat(order.totalAmount || 0) || 0;
        }
      });
    }

    results[category] = {
      leads,
      conversions,
      revenue,
      conversionRate: leads > 0 ? ((conversions / leads) * 100).toFixed(1) + '%' : '0%'
    };
  }

  return results;
}

async function dynamicDataQuery({ collection, pipeline }) {
  const allowedCollections = {
    leads: Lead,
    bookings: Booking,
    orders: Order
  };

  const Model = allowedCollections[collection.toLowerCase()];
  if (!Model) {
    return { success: false, message: `Invalid collection: ${collection}. Allowed: leads, bookings, orders.` };
  }

  // Security: Block data-modifying stages
  const forbiddenStages = ['$out', '$merge', '$set', '$unset', '$addFields', '$replaceRoot', '$replaceWith'];
  const hasForbiddenStage = pipeline.some(stage => {
    const stageKey = Object.keys(stage)[0];
    return forbiddenStages.includes(stageKey);
  });

  if (hasForbiddenStage) {
    return { success: false, message: "Security Violation: Data modification stages are not allowed." };
  }

  try {
    const results = await Model.aggregate(pipeline);
    return { success: true, count: results.length, results };
  } catch (err) {
    return { success: false, message: `Query failed: ${err.message}` };
  }
}

async function calculate({ expression }) {
  try {
    // Basic safety: allow only numbers and math operators
    if (/[^0-9+\-*/().\s% ]/.test(expression)) {
       return { success: false, message: "Invalid characters in expression. Only basic math allowed." };
    }
    // Simple calculation using Function constructor (safer than eval)
    const result = new Function(`return ${expression}`)();
    return { success: true, expression, result };
  } catch (err) {
    return { success: false, message: `Calculation failed: ${err.message}` };
  }
}

async function getRecordsByAgent({ agentName, dateRange = 'all' }) {
  const endDate = new Date();
  const startDate = new Date();
  let dateQuery = {};

  if (dateRange === 'today') {
    startDate.setHours(0, 0, 0, 0);
    dateQuery = { $gte: startDate };
  } else if (dateRange === 'yesterday') {
    startDate.setDate(startDate.getDate() - 1);
    startDate.setHours(0, 0, 0, 0);
    const endOfYesterday = new Date(startDate);
    endOfYesterday.setHours(23, 59, 59, 999);
    dateQuery = { $gte: startDate, $lte: endOfYesterday };
  } else if (dateRange !== 'all') {
    const daysInRange = parseInt(dateRange) || 30;
    startDate.setDate(startDate.getDate() - daysInRange);
    startDate.setHours(0, 0, 0, 0);
    dateQuery = { $gte: startDate, $lte: endDate };
  }

  let query = {};
  if (!agentName || agentName.toLowerCase() === 'unassigned' || agentName.toLowerCase() === 'none') {
    query = { $or: [{ assignedTo: null }, { assignedTo: '' }] };
  } else {
    query = { assignedTo: new RegExp(agentName, 'i') };
  }
  if (Object.keys(dateQuery).length > 0) {
    query.createdAt = dateQuery;
  }

  const [bookingCount, orderCount, leadCount] = await Promise.all([
    Booking.countDocuments(query),
    Order.countDocuments(query),
    Lead.countDocuments(query)
  ]);

  return {
    agentName: agentName || 'Unassigned',
    dateRange,
    totalAssignedRecords: bookingCount + orderCount + leadCount,
    breakdown: {
      bookings: bookingCount,
      prasadamOrders: orderCount,
      directLeads: leadCount
    }
  };
}

module.exports = {
  getTodaysLeads,
  getTodaysConversions,
  getOrdersToday,
  getBookingsToday,
  getLeadsByDateRange,
  getBookingsByCategory,
  sendEmailToUser,
  getDashboardAnalytics,
  updateRecordStage,
  getServiceBreakdown,
  getHistoricalConversions,
  findRecord,
  dynamicDataQuery,
  calculate,
  getRecordsByAgent
};