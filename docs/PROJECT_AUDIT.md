# nat3lm — Project Audit Report

## 1. Repository Overview
- **Location**: `c:\Users\20127\Downloads\nat3alm\nat3lm`
- **Structure**: npm workspaces monorepo (`client`, `server`) with legacy `api/` Vercel wrapper, `docker-compose.yml`, `render.yaml`, and `vercel.json`.
- **Current Brand State**: Partially transitioned from `CODLY` (coding LMS) to `nat3lm` (Egyptian K-12 EdTech platform). `Nat3lmLogo.tsx`, `HomePage.tsx`, and `public.routes.ts` reflect `nat3lm`, while `package.json`, `server/src/index.ts`, `PlatformSettings`, and storage keys still reference `CODLY`.

## 2. Technology Stack (Preserved)
- **Frontend (`client/`)**: React 18.3, TypeScript 5.7, Vite 6.0, React Router DOM 6.28, TanStack React Query 5.62, Axios 1.7, Socket.IO Client 4.8, Lucide React, Zod.
- **Backend (`server/`)**: Node.js, Express 4.21, TypeScript 5.7, Prisma ORM 6.0, MySQL (`mysql` provider in `schema.prisma`, configured for TiDB Cloud / MySQL 8), Socket.IO 4.8 with `@socket.io/redis-adapter`, `bcryptjs`, `jsonwebtoken`, `zod`, `helmet`, `express-rate-limit`.
- **Testing**: Node built-in test runner (`node --import tsx --test tests/*.test.ts`).

## 3. What Already Works
- **Authentication & Sessions**: JWT access + rotating refresh tokens, TOTP 2FA setup/verification, password reset tokens, device session tracking (`auth.routes.ts`).
- **RBAC Middleware**: `requireAuth`, `optionalAuth`, `requireRoles`, `requireCourseAccess`, `requireParentAccess` (`rbac.middleware.ts`).
- **Real-time Synchronization**: Socket.IO server with optional Redis adapter, per-user rooms (`user:${uid}`), online presence tracking, typing indicators, live notifications (`realtime.service.ts`).
- **Core LMS Entities**: Courses, Sections, Lessons, LessonProgress, LessonNotes, LessonBookmarks, Quizzes, Assignments, Submissions, Grades, LiveSessions, Attendance, Certificates, Reviews, Enrollments, Orders, Payments, Subscriptions, Coupons, DirectMessaging, SupportTickets, CrmLeads, PromoBanners, AuditLogs.
- **Public & Portal Pages**: Public homepage, catalog, course details, learning paths, pricing, checkout, blog, contact, certificate verification, login/register, and role portals for Student, Instructor, Admin, Parent, Support.
- **Unit Tests**: Pure unit tests in `server/tests/data-integrity.test.ts` (tests 1–5) and `server/tests/direct-messaging.test.ts` (tests 1–2) pass; DB-dependent tests require reachable MySQL/TiDB.

## 4. Gaps & Technical Debt Identified
1. **Roles & Permissions**: Only 7 `RoleType` values exist. Missing `ACADEMIC_REVIEWER`, `ACADEMY_MANAGER`, `ACCOUNTANT`, `SECURITY_ADMIN`, granular `Permission` model, multi-role assignment (`UserRole`), and secure role switching.
2. **Multi-Tenant TeacherOS (Academies)**: Courses belong directly to `instructorId` without an `Academy` tenant entity, `AcademyMember` isolation, or academy branding/settings.
3. **Egyptian Curriculum Hierarchy**: Grades are matched via slug/title substrings instead of normalized `AcademicYear → EducationalStage → Grade → Track → Term → Subject → Unit → Lesson → Concept` + `CurriculumVersion`.
4. **Mastery vs. Video Coverage**: `LessonProgress` only stores `watchedSeconds` and `isCompleted`. Missing `VideoEvent`, `WatchRange`, and concept-level `MasteryRecord`.
5. **Exam Engine**: `Quiz` lacks `QuestionBank`, `MULTIPLE_SELECT`, `SHORT_ANSWER`, `ESSAY`, image-based questions, concept linking, question versioning, teacher approval, exam time windows, randomization, attempt limits, and manual essay grading.
6. **Study Planner & Error Notebook**: Not yet implemented in schema, API, or UI.
7. **Live Classes & Groups**: No `StudentGroup`, `GroupMember`, join codes, announcements, or LiveKit/Zoom provider abstraction.
8. **Egyptian Commerce**: No `Product`, `Entitlement`, `TeacherShare`, `Payout`, `LedgerEntry`, `Refund`, or Paymob/Fawry adapters.
9. **AI Learning Intelligence**: Frontend `AiAssistantWidget.tsx` has no backend RAG orchestration, `AIConversation`, `KnowledgeSource`, usage/cost tracking, or minor-privacy enforcement.
10. **i18n & Design System**: Default language is `'en'` instead of `'ar'`; routes lack `/ar` and `/en` prefixes; `IBM Plex Sans Arabic` font and exact `#202B70` / `#172554` / `#F7931E` / `#F7F8FC` / `#20243A` / `#747B91` tokens need alignment; `styles.css` (12,840 lines) and large page files need modularization.

## 5. Risks & Dependencies
- **Database Connectivity**: Production/staging `.env` points to TiDB Cloud (`gateway01.eu-central-1.prod.aws.tidbcloud.com:4000`) which is unreachable in offline/sandboxed environments; local MySQL or Docker MySQL must be used for local migrations/tests, and all schema changes must be additive (`prisma migrate` / safe SQL) without destroying existing data.
- **External Providers**: Paymob, Fawry, LiveKit/Zoom, and LLM API keys are not configured in `.env`; clean provider interfaces with explicitly labeled sandbox/test-mode adapters are required.
