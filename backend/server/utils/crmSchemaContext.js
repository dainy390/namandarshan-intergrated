const schemaContext = `
CRM DATABASE SCHEMA

Collection: leads
Description: Stores initial inquiries or potential service requests.
Fields:
leadId (string) - LEAD000001
leadInformation.name (string)
leadInformation.email (string)
leadInformation.source (website | call | whatsapp | referral | etc.)
contactDetails.mobile (string)
contactDetails.whatsapp (string)
templeAndDate.temple (string)
templeAndDate.preferredDate (date)
templeAndDate.serviceType (darshan | puja | prasadam | chadhava | yatra | astro | other)
currentStage (new lead | contacted | not reachable | interested | follow-up schedule | proposal shared | negotiation | converted/won | not interested | lost | duplicate/invalid | maybe later)
assignedTo (string) - agent userId
revenue (number)
createdAt (date)

--------------------------------------------------

Collection: bookings
Description: Stores confirmed bookings or service requests (Darshan, Puja, Astro, Yatra, etc.).

Fields:
type (darshan | puja | prasadam | chadhava | temple | general | package | astro | yatra | international_inquiry)
serviceId (string)
serviceName (string)
source (website | call | whatsapp | referral | travel agent | social media | other)
referredBy (string)
userDetails.name (string)
userDetails.mobile (string)
userDetails.whatsapp (string)
userDetails.email (string)
userDetails.address (string)
assignedTo (string) – agent name
notes (string)
maybeLaterDate (date)
bookingDetails (object)
status (new lead | contacted | not reachable | interested | follow-up schedule | proposal shared | negotiation | converted/won | not interested | lost | duplicate/invalid | maybe later | pending | confirmed | completed | cancelled)
isTripCompleted (boolean)
createdAt (date)

--------------------------------------------------

Collection: orders
Description: Stores prasadam or product orders.

Fields:
prasadamId (string)
prasadamTitle (string)
quantity (number)
totalAmount (number)
userDetails.name (string)
userDetails.mobile (string)
userDetails.email (string)
userDetails.whatsapp (string)
userDetails.address (string)
status (new lead | contacted | not reachable | interested | follow-up schedule | proposal shared | negotiation | converted/won | not interested | lost | duplicate/invalid | maybe later | pending | confirmed | shipped | delivered | cancelled)
assignedTo (string)
notes (string)
createdAt (date)

--------------------------------------------------

Collection: formdumps
Description: Tracks incomplete or abandoned forms.

Fields:
sessionId (string)
formType (darshan | puja | prasadam | chadhava | yatra | astro | general | temple | package | international_inquiry)
serviceName (string)
pageUrl (string)
status (in_progress | abandoned | converted)
userAgent (string)
isNotified (boolean)
createdAt (date)

--------------------------------------------------

Collection: temples
Fields:
id (number)
name (string)
slug (string)
location (string)
description (string)
image (string)
darshanTimings (string)
address (string)
createdAt (date)
updatedAt (date)
`;

module.exports = schemaContext;