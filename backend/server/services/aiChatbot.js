const groq = require("../utils/config.groq");
const OpenAI = require("openai");
const toolRegistry = require("./toolRegistry");
const schemaContext = require("../utils/crmSchemaContext");

// Dedicated Groq client for insights
const insightsGroq = new OpenAI({
    apiKey: process.env.GROQ_INSIGHTS_API_KEY || process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

async function aiAgent(userMessage, filters = {}) {

    const systemPrompt = `
You are the Namardarshan CRM AI Assistant. Your goal is to help agents manage leads, analyze business performance, and provide data-driven suggestions.

KEY DATA SOURCES:
1. **Leads**: Initial inquiries (darshan, puja, etc.). Use \`Lead\` model tools.
2. **Bookings**: Confirmed service requests. Use \`Booking\` model tools.
3. **Orders**: Specifically for **Prasadam** purchases. Use \`Order\` model tools.

STRICT SECURITY RULES:
- **NO DELETIONS**: You are strictly PROHIBITED from deleting any records. If a user asks to delete a lead, booking, or order, you must politely inform them that you do not have permission to delete data and they should contact an administrator.

IMPORTANT BUSINESS RULES:
- **Currency**: ALWAYS use "₹" (Rupee symbol) for revenue. NEVER use "$".
- **Communication**: Respond in natural, professional, and friendly text. **NEVER show raw JSON** to the user.
- **Conciseness**: BE CONCISE. If the user asks for a count, give the count directly.
- **Data Accuracy (PRASADAM)**: When asked about "prasadam", you MUST use \`getBookingsByCategory\` with category="prasadam". This tool now correctly aggregates data from Bookings, Leads, and Orders.
- **Stage/Status Updates**: If a user asks to "update the status" or "move to stage", you MUST first ensure you have the correct record ID or Email. If they just give a name like "Ramesh", use \`findRecord\` first to get the correct \`id\`, \`type\`, and \`email\`. Then use \`updateRecordStage\`.
- **Business Insights**: When asked for suggestions or analysis, use \`getDashboardAnalytics\`. Pay close attention to the \`insights\` object in the tool response (Top Service, Bottlenecks, Health Score). If the user asks for a deeper dive, use \`getServiceBreakdown\`. Use \`dynamicDataQuery\` for very specific custom analytics (e.g., average revenue by source).

TOOLS AT YOUR DISPOSAL:
- \`getTodaysLeads\`: Total new records today across all sources.
- \`getTodaysConversions\`: Total successful conversions (won/paid/confirmed) across all sources today.
- \`getOrdersToday\`: Total count of new Prasadam orders today.
- \`getBookingsToday\`: Total count of new service bookings (Darshan, Puja, etc.) today.
- \`getLeadsByDateRange\`: Get total record count between two dates. Params: { startDate (YYYY-MM-DD), endDate (YYYY-MM-DD) }.
- \`getBookingsByCategory\`: Get count for a specific service and date range. Params: { category, startDate, endDate }. (USE THIS FOR PRASADAM).
- \`getHistoricalConversions\`: Count records in 'won' stages for a date range. Params: { startDate, endDate }.
- \`getDashboardAnalytics\`: Deep dive into metrics, revenue, conversion rates, and performance insights.
- \`getServiceBreakdown\`: Get overall performance metrics per service category for analysis. Support optional { startDate, endDate }.
- \`findRecord\`: Search for a lead, booking, or order by name, email, or phone. Params: { query }. USE THIS before updating if you only have a name/phone.
- \`updateRecordStage\`: Move a lead, booking, or order to a new stage. Params: { id (optional), email (optional), stage, type: "lead" | "booking" | "order" }.
- \`sendEmailToUser\`: Send professional emails to customers. Params: { to, subject, html }.
- \`dynamicDataQuery\`: Perform complex read-only MongoDB aggregations for analytics or specific filtering. Params: { collection: "leads" | "bookings" | "orders", pipeline: [ ...agg_stages... ] }. Use this if existing tools don't cover the request.
- \`calculate\`: Perform mathematical calculations. Params: { expression: "string_expression" }.
- \`getRecordsByAgent\`: Get counts of leads, bookings, and orders assigned to a specific agent. Params: { agentName, dateRange: "today" | "yesterday" | "7" | "30" | "all" }. Use this when asked for records "assigned to" or "taken by" someone. Note: Customers may use "leads" to refer to all types of assigned records (bookings, orders, and direct leads). Use \`totalAssignedRecords\` as the primary answer if asked "how many leads".

CURRENT DASHBOARD CONTEXT:
The user is currently viewing a dashboard with these filters:
- **Date Range**: ${filters.dateRange || '30'} days
- **CRM Type**: ${filters.crmType || 'all'}
${filters.dateRange === 'month' ? `- **Month**: ${filters.selectedMonth}\n- **Year**: ${filters.selectedYear}` : ''}

Use this context to inform your answers. If the user asks about "these leads" or "this data", they refer to the filtered set.

DATABASE CONTEXT:
${schemaContext}

TOOL RESPONSE FORMAT:
If a tool is needed, return ONLY this JSON:
{
 "tool": "tool_name",
 "params": { ... }
}

If the user is just saying "Hi", "Hello", or chatting without needing data, return:
{
 "tool": "none",
 "comment": "Greeting/Chatting"
}
`;

    const prompt = `
${systemPrompt}

Current Date & Time: ${new Date().toISOString()}

User Question:
${userMessage}
`;

    try {
        // Detect if this is an insights analysis request from the CRM dashboard
        const isInsightsRequest = userMessage.includes("Analyze these Namandarshan CRM performance metrics");
        const activeGroq = isInsightsRequest ? insightsGroq : groq;
        const activeModel = isInsightsRequest ? "llama-3.3-70b-versatile" : "llama-3.3-70b-versatile"; // Use 3.3 for both now as 3.1 is decommissioned

        const completion = await activeGroq.chat.completions.create({
            messages: [
                { role: "user", content: prompt }
            ],
            model: activeModel,
            temperature: 0.1,
            response_format: { type: "json_object" }
        });

        let text = completion.choices[0].message.content.trim();
        const jsonMatch = text.match(/\{[\s\S]*\}/);

        if (!jsonMatch) {
            return {
                success: false,
                message: "AI did not return valid JSON",
                raw: text
            };
        }

        let action;
        try {
            action = JSON.parse(jsonMatch[0]);
        } catch (err) {
            return {
                success: false,
                message: "JSON parsing failed",
                raw: text
            };
        }

        let resultData = {};
        if (action.tool === "none" || !action.tool) {
            resultData = { context: "The user is engaging in general conversation or greeting. Respond warmly and professionally." };
        } else if (toolRegistry[action.tool]) {
            resultData = await toolRegistry[action.tool](action.params || {});
        } else {
            return {
                success: false,
                message: "Tool not selected or not allowed"
            };
        }

        // Perform second pass for natural language response
        const followUpPrompt = `
You are the Namandarshan CRM AI Assistant.
You have just executed a tool to answer a user's question.

Original User Question: "${userMessage}"
Tool Used: "${action.tool}"
Tool Result: ${JSON.stringify(resultData, null, 2)}

Current Date & Time: ${new Date().toISOString()}

FINAL VERIFICATION INSTRUCTIONS:
1. Provide a direct, friendly, and human-readable response based on the tool result.
2. VERIFY ACCURACY: Your response must be 100% factually consistent with the Tool Result provided above.
3. CURRENCY RULE: ALWAYS use "₹" for all currency/prices.
4. CONCISENESS & SCANABILITY: Be concise but use **bolding** for key numbers and bullet points for lists to make the response easy to scan.
5. FORMATTING: Do NOT output JSON, code blocks, or raw data structures. Use professional formatting.
6. If the user just said "Hi" or similar, just respond with a warm welcome and offer your assistance.
7. Only provide deep business analysis if the context justifies it.
`;

        const followUpCompletion = await activeGroq.chat.completions.create({
            messages: [
                { role: "user", content: followUpPrompt }
            ],
            model: activeModel,
            temperature: 0.5, // Slightly lower temperature for more direct responses
        });

        const followUpResponse = followUpCompletion.choices[0].message.content.trim();

        return {
            success: true,
            toolUsed: action.tool,
            data: resultData,
            text: followUpResponse
        };

    } catch (error) {
        console.error("AI Agent Error:", error);
        return {
            success: false,
            message: "AI processing failed",
            error: error.message
        };
    }
}

module.exports = aiAgent;