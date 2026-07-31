# WasteFlowBD Comprehensive Fix Plan & Audit Matrix

This document tracks all audited issues, planned fixes, risk levels, implementation phases, requirements, and completion status.

## Status Summary Legend
- `NOT_STARTED`: Issue identified, pending execution in designated phase.
- `IN_PROGRESS`: Currently being addressed in active phase.
- `BLOCKED`: Dependency on prior phase or external action.
- `COMPLETED`: Fixed, verified with tests/builds, and committed.

---

## Master Issues Matrix

| ID | Issue Description | Files Affected | Risk Level | Implementation Phase | Testing Req. | Migration Req. | User Action Req. | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | `apps/api/.env` tracked by Git | `apps/api/.env`, `.gitignore` | High | Phase 1 | No | No | Rotate database & API keys | COMPLETED |
| 2 | `apps/web/.env.local` tracked by Git | `apps/web/.env.local`, `.gitignore` | High | Phase 1 | No | No | Rotate frontend keys | COMPLETED |
| 3 | `apps/web/tsconfig.tsbuildinfo` tracked by Git | `apps/web/tsconfig.tsbuildinfo`, `.gitignore` | Low | Phase 1 | No | No | None | COMPLETED |
| 4 | Secrets existing in Git history | Git commit history | High | Phase 1 | No | No | Rotate all leaked secrets | COMPLETED |
| 5 | Environment validation using insecure defaults | `apps/api/src/config/env.ts` | High | Phase 1 | Yes | No | Provide real env variables | COMPLETED |
| 6 | API package.json script vs dist output path mismatch | `apps/api/package.json`, `apps/api/tsconfig.build.json` | Medium | Phase 2 | Yes | No | None | NOT_STARTED |
| 7 | API server not explicitly listening on `0.0.0.0` | `apps/api/src/server.ts` | Medium | Phase 2 | Yes | No | None | NOT_STARTED |
| 8 | Graceful SIGTERM/SIGINT shutdown missing | `apps/api/src/server.ts` | Medium | Phase 2 | Yes | No | None | NOT_STARTED |
| 9 | API package scripts incomplete (missing lint/test scripts) | `apps/api/package.json` | Low | Phase 2 | Yes | No | None | NOT_STARTED |
| 10 | `@types/multer` installed without runtime `multer` package | `apps/api/package.json` | High | Phase 2 | Yes | No | None | NOT_STARTED |
| 11 | REST auth signing tokens with generic `JWT_SECRET` | `apps/api/src/modules/auth/` | High | Phase 3 | Yes | No | Rotate JWT secrets | NOT_STARTED |
| 12 | Socket.IO verifying tokens with `JWT_ACCESS_SECRET` mismatch | `apps/api/src/services/socket.service.ts` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 13 | Socket.IO hardcoded fallback JWT secret fallback | `apps/api/src/services/socket.service.ts` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 14 | Auth env config default fallback secret `supersecretkey123` | `apps/api/src/config/` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 15 | Login password bypass `password123` | `apps/api/src/modules/auth/auth.service.ts` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 16 | Frontend refresh expecting HttpOnly cookie vs body format | `apps/web/src/features/auth/`, `apps/api/src/modules/auth/` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 17 | Backend refresh endpoint expecting refreshToken in body | `apps/api/src/modules/auth/auth.controller.ts` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 18 | Dashboard auth still using mock current-user data | `apps/web/src/lib/auth/current-user.ts` | Medium | Phase 3 | Yes | No | None | NOT_STARTED |
| 19 | SocketProvider reading tokens from localStorage/sessionStorage | `apps/web/src/context/SocketContext.tsx` | Medium | Phase 3 | Yes | No | None | NOT_STARTED |
| 20 | AuthProvider in-memory token store duplication/inconsistency | `apps/web/src/features/auth/components/AuthProvider.tsx` | Medium | Phase 3 | Yes | No | None | NOT_STARTED |
| 21 | Inconsistent logout implementations | `apps/web/src/components/`, `apps/web/src/features/auth/` | Medium | Phase 3 | Yes | No | None | NOT_STARTED |
| 22 | Socket room membership deriving from missing token claims | `apps/api/src/services/socket.service.ts` | Medium | Phase 3 | Yes | No | None | NOT_STARTED |
| 23 | Refresh token rotation and database revocation incomplete | `apps/api/src/modules/auth/` | High | Phase 3 | Yes | Yes | None | NOT_STARTED |
| 24 | Duplicate frontend API clients (`api-client.ts` vs `api/api-client.ts`) | `apps/web/src/lib/` | High | Phase 5 | Yes | No | None | NOT_STARTED |
| 25 | Duplicate auth contexts/providers | `apps/web/src/context/AuthContext.tsx`, `apps/web/src/features/auth/` | Medium | Phase 3 | Yes | No | None | NOT_STARTED |
| 26 | Frontend components directly invoking standard `fetch()` | `apps/web/src/app/`, `apps/web/src/components/` | Medium | Phase 5 | Yes | No | None | NOT_STARTED |
| 27 | Components directly accessing `localStorage` for token | `apps/web/src/` | Medium | Phase 5 | Yes | No | None | NOT_STARTED |
| 28 | Dashboard pages falling back to mock data silently | `apps/web/src/app/(dashboard)/` | Medium | Phase 5 | Yes | No | None | NOT_STARTED |
| 29 | `mock-dashboard-data.ts` actively used by production components | `apps/web/src/features/dashboard/data/` | High | Phase 5 | Yes | No | None | NOT_STARTED |
| 30 | Dashboards containing hardcoded static metrics | `apps/web/src/app/(dashboard)/` | Medium | Phase 18 | Yes | No | None | NOT_STARTED |
| 31 | Frontend & backend dashboard DTO shapes mismatching | `packages/shared/`, `apps/web/`, `apps/api/` | High | Phase 4 | Yes | No | None | NOT_STARTED |
| 32 | Dashboard layout using static/mock role instead of `/auth/me` | `apps/web/src/app/(dashboard)/layout.tsx` | High | Phase 3 | Yes | No | None | NOT_STARTED |
| 33 | Notification menu receiving empty/static data | `apps/web/src/components/dashboard/NotificationMenu.tsx` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 34 | Legacy `/dashboard/citizen` route remaining | `apps/web/src/app/dashboard/citizen/` | Low | Phase 5 | Yes | No | None | NOT_STARTED |
| 35 | Frontend & backend QR-confirm endpoint paths mismatch | `apps/web/src/features/pickups/`, `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | No | None | NOT_STARTED |
| 36 | QR lookup searching by `houseId` instead of scanned public code | `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | No | None | NOT_STARTED |
| 37 | Invalid or wrong QR payload accepted | `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | No | None | NOT_STARTED |
| 38 | Manual GPS verification completing pickup without manager review | `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | No | None | NOT_STARTED |
| 39 | Missing house coordinates bypassing geofence checks | `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | No | None | NOT_STARTED |
| 40 | Driver, van, area and pickup assignment checks incomplete | `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | No | None | NOT_STARTED |
| 41 | QR idempotency & concurrency protection missing | `apps/api/src/modules/pickups/` | High | Phase 8 | Yes | Yes | None | NOT_STARTED |
| 42 | One active pickup per house not concurrency-safe | `apps/api/src/modules/pickups/`, `prisma/schema.prisma` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 43 | Pickup status workflow missing required states | `prisma/schema.prisma`, `packages/shared/` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 44 | Shared `SeparationStatus` enum inconsistent across packages | `packages/shared/`, `prisma/schema.prisma` | Medium | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 45 | `ManualVan.tripCount` used as permanent counter vs daily computed | `apps/api/src/modules/vans/`, `prisma/schema.prisma` | High | Phase 9 | Yes | Yes | None | NOT_STARTED |
| 46 | Two-trip-per-day enforcement incomplete | `apps/api/src/modules/vans/` | High | Phase 9 | Yes | No | None | NOT_STARTED |
| 47 | Full van-trip lifecycle missing (`VanTrip` entity/model) | `prisma/schema.prisma`, `apps/api/src/modules/vans/` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 48 | Van assignment and active trip validation incomplete | `apps/api/src/modules/vans/` | High | Phase 9 | Yes | No | None | NOT_STARTED |
| 49 | Van overload transaction protection missing | `apps/api/src/modules/vans/` | High | Phase 9 | Yes | No | None | NOT_STARTED |
| 50 | Manual van containing fuel tracking logic | `apps/api/src/modules/vans/`, `packages/shared/` | High | Phase 9 | Yes | No | None | NOT_STARTED |
| 51 | STS verification not tied to authoritative `VanTrip` | `apps/api/src/modules/sts/` | High | Phase 10 | Yes | No | None | NOT_STARTED |
| 52 | `VanWasteVerification` records not created properly | `apps/api/src/modules/sts/` | High | Phase 10 | Yes | Yes | None | NOT_STARTED |
| 53 | One verification per `VanTrip` not enforced | `apps/api/src/modules/sts/` | High | Phase 10 | Yes | Yes | None | NOT_STARTED |
| 54 | STS overflow prevention incomplete | `apps/api/src/modules/sts/` | High | Phase 10 | Yes | No | None | NOT_STARTED |
| 55 | Van load reset & trip completion not atomic | `apps/api/src/modules/sts/` | High | Phase 10 | Yes | No | None | NOT_STARTED |
| 56 | Discrepancy creation logic incomplete | `apps/api/src/modules/sts/` | Medium | Phase 10 | Yes | No | None | NOT_STARTED |
| 57 | STS dashboard containing hardcoded values | `apps/web/src/app/(dashboard)/dashboard/sts-manager/` | Medium | Phase 18 | Yes | No | None | NOT_STARTED |
| 58 | `TruckRequest` incorrectly reusing `PickupStatus` enum | `prisma/schema.prisma` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 59 | `TruckRequest` missing lifecycle fields | `prisma/schema.prisma` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 60 | Truck recommendation engine using hardcoded values | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | No | None | NOT_STARTED |
| 61 | Driver hours calculated unreliably | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | No | None | NOT_STARTED |
| 62 | Truck capacity eligibility check incomplete | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | No | None | NOT_STARTED |
| 63 | Truck dispatch creating inconsistent state | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | No | None | NOT_STARTED |
| 64 | Truck loaded before loading step | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | No | None | NOT_STARTED |
| 65 | Overlapping active truck trips permitted | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | Yes | None | NOT_STARTED |
| 66 | Landfill receiving selecting arbitrary or first active trip | `apps/api/src/modules/landfills/` | High | Phase 12 | Yes | No | None | NOT_STARTED |
| 67 | Duplicate receiving not safely prevented | `apps/api/src/modules/landfills/` | High | Phase 12 | Yes | Yes | None | NOT_STARTED |
| 68 | `TruckWasteVerification` incomplete | `apps/api/src/modules/landfills/` | High | Phase 12 | Yes | Yes | None | NOT_STARTED |
| 69 | Driver hours not updated reliably upon trip end | `apps/api/src/modules/landfills/` | Medium | Phase 12 | Yes | No | None | NOT_STARTED |
| 70 | STS waste becoming negative on load | `apps/api/src/modules/trucks/` | High | Phase 11 | Yes | No | None | NOT_STARTED |
| 71 | Landfill capacity validation incomplete | `apps/api/src/modules/landfills/` | High | Phase 12 | Yes | No | None | NOT_STARTED |
| 72 | Reading reward account creating free points | `apps/api/src/modules/rewards/` | High | Phase 13 | Yes | No | None | NOT_STARTED |
| 73 | Registration bonus lacking matching transaction record | `apps/api/src/modules/rewards/` | High | Phase 13 | Yes | No | None | NOT_STARTED |
| 74 | Daily reward uniqueness incomplete | `apps/api/src/modules/rewards/` | High | Phase 13 | Yes | Yes | None | NOT_STARTED |
| 75 | Reward streak hardcoded | `apps/api/src/modules/rewards/` | Medium | Phase 13 | Yes | No | None | NOT_STARTED |
| 76 | 7-day and 30-day streak bonuses incomplete | `apps/api/src/modules/rewards/` | Medium | Phase 13 | Yes | No | None | NOT_STARTED |
| 77 | Honorarium/reward approval workflow incomplete | `apps/api/src/modules/rewards/` | Medium | Phase 13 | Yes | No | None | NOT_STARTED |
| 78 | Reward point values client-driven vs backend-controlled | `apps/api/src/modules/rewards/` | High | Phase 13 | Yes | No | None | NOT_STARTED |
| 79 | Duplicate concurrent reward creation possible | `apps/api/src/modules/rewards/` | High | Phase 13 | Yes | Yes | None | NOT_STARTED |
| 80 | Complaint pickup ownership check incomplete | `apps/api/src/modules/complaints/` | Medium | Phase 14 | Yes | No | None | NOT_STARTED |
| 81 | Complaint image evidence attachment incomplete | `apps/api/src/modules/complaints/` | Low | Phase 14 | Yes | No | None | NOT_STARTED |
| 82 | Complaint assignment logic incomplete | `apps/api/src/modules/complaints/` | Medium | Phase 14 | Yes | No | None | NOT_STARTED |
| 83 | Complaint history & transition validation incomplete | `apps/api/src/modules/complaints/` | Medium | Phase 14 | Yes | Yes | None | NOT_STARTED |
| 84 | Complaint dashboards partially static | `apps/web/src/app/(dashboard)/` | Medium | Phase 14 | Yes | No | None | NOT_STARTED |
| 85 | AI upload validation incomplete | `apps/api/src/modules/waste-scans/` | Medium | Phase 15 | Yes | No | None | NOT_STARTED |
| 86 | Gemini failure returning fake `UNKNOWN` result | `apps/api/src/modules/waste-scans/` | High | Phase 15 | Yes | No | None | NOT_STARTED |
| 87 | AI user correction & history integration incomplete | `apps/api/src/modules/waste-scans/` | Medium | Phase 15 | Yes | No | None | NOT_STARTED |
| 88 | Location endpoint accepting arbitrary vehicle ID | `apps/api/src/modules/locations/` | High | Phase 16 | Yes | No | None | NOT_STARTED |
| 89 | GPS writes too frequent / unthrottled | `apps/api/src/modules/locations/` | Medium | Phase 16 | Yes | No | None | NOT_STARTED |
| 90 | Route pages using hardcoded locations/waypoints | `apps/web/src/app/(dashboard)/` | Medium | Phase 16 | Yes | No | None | NOT_STARTED |
| 91 | OpenRouteService failure returning fake coordinates | `apps/api/src/services/` | High | Phase 16 | Yes | No | None | NOT_STARTED |
| 92 | Mayor live map not fully database-driven | `apps/web/src/app/(dashboard)/dashboard/mayor/live-map/` | Medium | Phase 16 | Yes | No | None | NOT_STARTED |
| 93 | ORS and Gemini API keys exposed/usable on frontend | `apps/web/`, `apps/api/` | High | Phase 16 | Yes | No | Rotate keys if exposed | NOT_STARTED |
| 94 | Socket auth failing due to JWT secret mismatch | `apps/api/src/services/socket.service.ts` | High | Phase 17 | Yes | No | None | NOT_STARTED |
| 95 | Socket connection not handling token refresh | `apps/web/src/context/SocketContext.tsx` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 96 | Socket rooms derived from incomplete token data | `apps/api/src/services/socket.service.ts` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 97 | Business services not emitting socket events consistently | `apps/api/src/modules/` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 98 | Events emitted before database transaction commit | `apps/api/src/modules/` | High | Phase 17 | Yes | No | None | NOT_STARTED |
| 99 | Frontend missing central socket-to-query cache handler | `apps/web/src/hooks/` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 100 | Fallback polling incomplete when socket disconnects | `apps/web/src/` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 101 | Notification center & unread count not dynamic in real time | `apps/web/src/components/dashboard/NotificationMenu.tsx` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 102 | Duplicate socket event handling protection missing | `apps/web/src/` | Medium | Phase 17 | Yes | No | None | NOT_STARTED |
| 103 | FK relations represented only as raw strings | `prisma/schema.prisma` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 104 | Database uniqueness rules incomplete | `prisma/schema.prisma` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 105 | Partial unique indexes missing for active states | `prisma/schema.prisma` | High | Phase 6 | Yes | Yes | None | NOT_STARTED |
| 106 | Seed script running destructively without production check | `prisma/seed.ts` | High | Phase 19 | Yes | No | None | NOT_STARTED |
| 107 | Seed data containing invalid domain rule examples | `prisma/seed.ts` | Medium | Phase 19 | Yes | No | None | NOT_STARTED |
| 108 | `DIRECT_URL` migration configuration missing/incomplete | `prisma/schema.prisma`, `apps/api/.env.example` | High | Phase 6 | Yes | Yes | Configure DIRECT_URL | NOT_STARTED |
| 109 | Transaction rollback & concurrency tests missing | `apps/api/src/test/` | High | Phase 20 | Yes | No | None | NOT_STARTED |
| 110 | Automated backend API integration tests missing | `apps/api/src/test/` | High | Phase 20 | Yes | No | None | NOT_STARTED |
| 111 | Frontend form & permission tests missing | `apps/web/src/` | High | Phase 20 | Yes | No | None | NOT_STARTED |
| 112 | Playwright end-to-end suite missing | `e2e/` | High | Phase 20 | Yes | No | None | NOT_STARTED |
| 113 | Separate test database safety missing | `apps/api/src/test/` | High | Phase 20 | Yes | No | None | NOT_STARTED |
| 114 | CI workflow pipeline missing | `.github/workflows/ci.yml` | High | Phase 22 | Yes | No | Configure GitHub Actions | NOT_STARTED |
| 115 | Production migration workflow missing | `.github/workflows/migrate.yml` | High | Phase 22 | Yes | No | Configure GitHub Actions | NOT_STARTED |
| 116 | Production CORS allowlist incomplete | `apps/api/src/app.ts` | Medium | Phase 22 | Yes | No | Configure ALLOWED_ORIGINS | NOT_STARTED |
| 117 | Production cookie security configuration requires review | `apps/api/src/` | High | Phase 3 | Yes | No | Set COOKIE_DOMAIN/HTTPS | NOT_STARTED |
| 118 | Uploads depending on ephemeral Render disk storage | `apps/api/src/modules/waste-scans/` | Medium | Phase 15 | Yes | No | Configure cloud storage | NOT_STARTED |
| 119 | Package build order validation required | `package.json` | Medium | Phase 21 | Yes | No | None | NOT_STARTED |
| 120 | Public E2E deployment verification missing | Deployment configuration | High | Phase 22 | Yes | No | Perform public test | NOT_STARTED |
