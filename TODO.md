# Blast Mail Test Email Fix - TODO

## Plan Status: ✅ APPROVED

### Steps:
- [✅] 1. Create `backend/api/middleware/auth.js` (shared requireAuthenticated, requireAdminOrAbove with x-user-id support)
- [✅] 2. Update `backend/api/routes/blastmail.js` 
  - Import shared auth middleware
  - `/blast/status` → requireAuthenticated 
  - `/blast` POST → requireAuthenticated (test+full, internal testOnly logic)
  - Add logging for user role/headers
- [✅] 3. Update `backend/api/routes/whatsapp-crm.js` (switch to shared middleware import)
- [✅] 4. Frontend `src/pages/CRM/BlastMail.tsx`: Add console.log debugging in handleSendTest
- [ ] 5. Backend restart: `cd namandarshan/backend && npm start`
- [ ] 6. Test \"Send Test Email\" button → success + logs
- [ ] 7. Verify EmailLog: Check weekly-stats shows test entry

**Current: Step 1**
