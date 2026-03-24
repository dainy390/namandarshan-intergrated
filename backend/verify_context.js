try {
    const context = require("./server/utils/crmSchemaContext.js");
    console.log("Context loaded successfully. Length:", context.length);
} catch (e) {
    console.error("Failed to load context:");
    console.error(e);
    process.exit(1);
}
