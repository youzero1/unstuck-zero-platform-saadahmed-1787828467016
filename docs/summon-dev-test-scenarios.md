# SUMMON A DEV — Test Scenarios & Success Criteria

## HAPPY PATH

### 1. Standard summon flow
Expected behavior: User clicks Summon, selects skills/urgency, request broadcasts to matching devs, first dev accepts, session starts with shared workspace, dev completes work, user reviews and approves, credits transfer to dev.
Success criteria: End-to-end flow completes in under 2 minutes from summon to session start. User sees real-time status at every step. Credits only transfer after user approval.

### 2. Skill-filtered match
Expected behavior: User specifies required skills (e.g. React + Supabase), system only pings devs with those skills, matched dev accepts and starts.
Success criteria: No devs without matching skills receive the request. Match accuracy is 100% based on tagged skills.

---

## NO DEV AVAILABLE

### 3. No devs online
Expected behavior: System detects zero available devs, immediately shows "No devs available right now" message with options: join notification queue, try AI-only build, or schedule for later.
Success criteria: User is never left waiting with no feedback. Message appears within 3 seconds of summon. Notification fires when a dev comes online.

### 4. No devs with matching skills
Expected behavior: System finds online devs but none match required skills. Suggests broadening requirements or offers AI-only build as alternative.
Success criteria: User sees specific feedback about which skills had no match. Broadening suggestion is actionable (one-click to remove a filter).

### 5. All matched devs busy
Expected behavior: Matching devs exist but are all in active sessions. User sees estimated wait time based on average session length. User is added to queue.
Success criteria: Wait time estimate is shown. User gets notified the moment a dev frees up. Queue position is visible.

---

## TIMEOUT / NO RESPONSE

### 6. Dev pinged but doesn't respond
Expected behavior: Dev receives request notification. If no response within 60 seconds, system automatically moves to next available dev. Original dev gets a "missed request" log.
Success criteria: User never waits more than 60 seconds per dev rotation. Escalation is automatic with no user action needed.

### 7. Multiple devs decline
Expected behavior: If 3+ devs decline in a row, system automatically widens matching criteria (e.g. relaxes skill requirements) and notifies user of the expanded search.
Success criteria: Widening happens automatically after 3 declines. User is informed criteria were broadened. New matches are attempted immediately.

### 8. No dev responds after full rotation
Expected behavior: All available devs either declined or timed out. User is offered three options: AI-only build, schedule for later (pick a time), or get notified when a dev is free.
Success criteria: Full rotation completes within 5 minutes max. User always has a clear next step. No dead ends.

---

## DEV DROPS MID-SESSION

### 9. Dev disconnects (internet drop)
Expected behavior: System detects lost connection. 2-minute grace period starts. "Dev reconnecting..." shown to user. If dev reconnects, session resumes exactly where it left off.
Success criteria: Session state (code, chat, files) is fully preserved. If dev reconnects within grace period, zero data loss. User is informed throughout.

### 10. Dev goes idle
Expected behavior: No dev activity for 5 minutes triggers a warning ping to the dev. If no response after another 3 minutes, session is flagged and user is offered reassignment.
Success criteria: Idle detection is accurate (typing, commits, chat all count as activity). Warning is sent before reassignment. User can choose to wait or reassign.

### 11. Dev explicitly abandons
Expected behavior: Dev clicks "Leave Session." User is immediately notified. System auto-searches for replacement dev with full session context transferred. User gets option for refund of unused time.
Success criteria: User notification is instant. Replacement search starts within 5 seconds. Session history and code state transfer to new dev completely.

### 12. Dev app crashes
Expected behavior: System preserves full session state server-side. Dev can reopen app and rejoin same session. User sees "Dev reconnecting" status.
Success criteria: All code changes, chat messages, and file states are preserved. Dev rejoins to exact same state. No work is lost.

---

## PAYMENT AND CREDITS

### 13. Insufficient credits
Expected behavior: User tries to summon but lacks required credits. Summon is blocked. Top-up screen appears with quick purchase options. After purchase, user can resume summon immediately.
Success criteria: Block happens before any dev is pinged. Top-up flow is 3 clicks or fewer. Summon resumes automatically after purchase.

### 14. Credits run out mid-session
Expected behavior: Warning at 80% credit usage. At 100%, session pauses (not ends). User can add credits to continue or choose to wrap up. Dev is notified of pause.
Success criteria: Warning gives enough notice to act. Pause is graceful (no lost work). Adding credits resumes session instantly.

### 15. Disputed work
Expected behavior: User marks work as unsatisfactory. Dispute flow opens: user describes issue, dev can respond, admin reviews if needed. Partial or full refund issued based on review.
Success criteria: Dispute can be filed within 48 hours of session end. Both parties can provide evidence. Resolution within 24 hours. Clear refund policy applied.

### 16. User ghosts after completion
Expected behavior: Dev marks work complete. User has 48 hours to review and approve. If no action after 48 hours, system auto-approves and releases payment to dev.
Success criteria: Reminder sent at 24 hours. Auto-approval at 48 hours. Dev is guaranteed payment for completed work.

---

## USER-SIDE EDGE CASES

### 17. User cancels before dev accepts
Expected behavior: User cancels request while it's still in "searching" state. Request is withdrawn. Full credit refund issued instantly. No dev is affected.
Success criteria: Cancel is instant. Refund is immediate (not pending). Any dev who received the ping sees it as "cancelled."

### 18. User cancels after dev accepts, before work starts
Expected behavior: User cancels after a dev accepted but before the session workspace opens. Dev is notified. Small cancellation fee may apply (configurable). Remaining credits refunded.
Success criteria: Dev is immediately freed up for other requests. Cancellation policy is clearly shown before user confirms cancel.

### 19. User cancels mid-session
Expected behavior: User clicks "End Session." Confirmation dialog shows time used and charges. Dev is notified. User pays for time/credits consumed. Dev is released.
Success criteria: Charges are calculated accurately to the minute. Code/work completed so far is saved and accessible to user. Dev gets paid for time worked.

### 20. Vague or empty request
Expected behavior: AI pre-screens the request. If too vague, prompts user with clarifying questions before broadcasting to devs. Minimum detail threshold enforced.
Success criteria: No dev receives a request that's just "help me with my app." AI asks 2-3 targeted questions. Request quality improves before matching.

### 21. User summons while in active session
Expected behavior: System detects existing active session. User is asked: "You have an active session. Start a new parallel session?" Parallel sessions allowed but clearly separated.
Success criteria: Sessions are fully isolated. Credits tracked separately. No cross-session confusion for user or devs.

---

## DEV-SIDE EDGE CASES

### 22. Dev accepts but never starts
Expected behavior: Dev accepts but no activity within 3 minutes. Warning sent. If still no activity after 2 more minutes, session is reassigned. Dev gets a reliability flag.
Success criteria: User waits no more than 5 minutes total. Dev's reliability score is affected. Reassignment is seamless.

### 23. Dev marks complete but work is incomplete
Expected behavior: User reviews and rejects completion. Specific feedback required. Dev can continue working or dispute. If pattern repeats, dev's account is flagged.
Success criteria: User can clearly indicate what's missing. Dev sees specific rejection reasons. Escalation path available for both sides.

### 24. Dev requests more time/credits
Expected behavior: Dev sends extension request with reason and new estimate. User receives notification with approve/decline options. Session pauses until user decides.
Success criteria: Extension request shows clearly: additional time needed, additional cost, and reason. User can negotiate or decline. Session doesn't auto-charge extra.

### 25. Dev tries to go off-platform
Expected behavior: Content moderation detects sharing of personal contact info, external links for payment, or "let's move to Discord" type messages. Warning issued to dev. Repeated offense leads to suspension.
Success criteria: Detection catches phone numbers, personal emails, Venmo/PayPal links, and "DM me" requests. First offense is a warning. Third offense is review/suspension.

---

## REASSIGNMENT AND ESCALATION

### 26. User requests different dev
Expected behavior: User clicks "Request New Dev." Current dev is notified gracefully. Full session context (code, chat, requirements) transfers to new dev. Previous dev gets paid for time worked.
Success criteria: New dev has complete context without user repeating anything. Handoff takes under 2 minutes. Previous dev's payment is fair.

### 27. Dev requests transfer
Expected behavior: Dev realizes task is beyond their skill. Clicks "Transfer to Senior Dev." Session context transfers. Original dev is not penalized (honesty is rewarded).
Success criteria: Transfer doesn't count against dev's rating. Senior dev gets full context. User is informed and can approve the transfer.

### 28. Auto quality escalation
Expected behavior: If session exceeds 2x the original time estimate, system flags it for review. Admin or senior dev can check in. User is notified that extra attention is being given.
Success criteria: Flag triggers automatically. Check-in is non-intrusive. User feels supported, not alarmed.

---

## POST-SESSION

### 29. User rates dev
Expected behavior: After session ends, user sees rating screen: 1-5 stars plus optional written feedback. Rating affects dev's visibility and match priority.
Success criteria: Rating is required to close the session fully. Feedback is optional but encouraged. Rating updates dev's profile score in real time.

### 30. Dev rates user (internal)
Expected behavior: Dev rates the user on clarity of requirements and difficulty of task. This data is internal only (user never sees it). Helps with future matching.
Success criteria: Rating is quick (under 30 seconds). Data feeds into matching algorithm. Never exposed to users.

### 31. Repeat hire / favorite dev
Expected behavior: User can mark a dev as "favorite." Next summon shows option to request that specific dev. If favorite dev is available, they get priority ping.
Success criteria: Favorite list is persistent. Priority ping goes out before general broadcast. If favorite is unavailable, fallback to normal matching.

### 32. Follow-up request (same project)
Expected behavior: User summons again for same project. System detects it's a follow-up and offers to match with the same dev. Previous session context auto-loads.
Success criteria: Context carries over (no repeating requirements). Same dev gets first right of refusal. New dev gets full history if original is unavailable.

---

## TRUST AND SAFETY

### 33. New dev's first job
Expected behavior: Unverified/new devs get limited scope on first 3 jobs. Extra monitoring enabled. Session is flagged for quality review. Dev badge shows "New" status.
Success criteria: Limitations are clear to the dev during onboarding. Quality review happens within 24 hours. Good performance fast-tracks full access.

### 34. User reports inappropriate behavior
Expected behavior: User clicks "Report" at any time. Session ends immediately. Report goes to admin queue. Dev account is suspended pending review. User gets full refund.
Success criteria: Report button is always accessible. Session termination is instant. Dev cannot contact user after report. Review starts within 1 hour.

### 35. Suspicious activity
Expected behavior: Rate limiting prevents spam summons (max 5 per hour). Bot detection on signup. Unusual patterns (rapid create/cancel cycles) trigger account review.
Success criteria: Rate limits enforce without false positives on normal usage. Flagged accounts are reviewed within 24 hours. Legitimate users are never blocked incorrectly.
