# Smart Farmer — Security Specification

## 1. Data Invariants
- Users cannot self-assign `role: "admin"` during creation or update their own `role` or `verified` flags.
- Private phone numbers and exact street addresses live only in `/users/{userId}` (`isOwner || isAdmin`). Public `/cropListings` expose only district/state and `farmerName`.
- Private farm operational records (`/expenses`, `/farmingTasks`, `/soilReports`) are readable and writable solely by `ownerId == request.auth.uid` or `isAdmin()`.
- Trade records (`/buyerOffers`, `/agreements`, `/orders`, `/videoCalls`) are readable only by `farmerId`, `buyerId`, or `isAdmin()`.
- All document IDs validated by `isValidId()`. All strings and arrays have explicit `.size()` ceilings.
- All `create` operations enforce `keys().hasAll(...) && keys().hasOnly(...)` and server timestamps (`request.time`). All `update` operations wrap action-scoped `affectedKeys().hasOnly(...)` inside the entity validation helper.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Self-Admin Escalation**: Creating `/users/{uid}` with `role: "admin"`.
2. **Profile Verification Spoof**: Farmer updating their own `/users/{uid}` with `verified: true`.
3. **Ghost Shadow Field**: Creating `/cropListings/{id}` with extra field `isFeatured: true`.
4. **PII Cross-Read**: User B reading `/users/{userA}`.
5. **Fake Ownership Listing**: User A creating `/cropListings/{id}` with `farmerId: "userB"`.
6. **Price Poisoning**: Updating `/cropListings/{id}` with `askingPricePerQuintal: "free"` (string instead of number).
7. **ID Poisoning**: Creating `/expenses/bad$id!!` with invalid characters or >128 chars.
8. **Private Expense Read**: Buyer querying `/expenses` owned by Farmer A.
9. **Agreement Tampering**: Updating `/agreements/{id}` to overwrite `farmerId` or `totalAmount` during acceptance.
10. **Terminal State Overwrite**: Updating `/agreements/{id}` after `status: "completed"` or `/buyerOffers/{id}` after `status: "accepted"`.
11. **Fake Timestamp**: Creating `/farmingTasks/{id}` with forged past `createdAt`.
12. **Unverified Admin Email Spoof**: Requesting admin access where `token.email == "thulasi910062@gmail.com"` but `token.email_verified == false`.
