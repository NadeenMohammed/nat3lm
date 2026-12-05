# nat3lm — System Architecture

## 1. Architecture Style
Modular Monolith on **Node.js + Express + TypeScript + Prisma (MySQL)** backend and **React + TypeScript + Vite** SPA frontend, with **Socket.IO** (+ optional Redis adapter) for real-time events.

## 2. Backend Logical Modules (`server/src/`)
- `modules/identity/` (Auth, Multi-Role RBAC, Permissions, Role Switching, Sessions, Audit)
- `modules/curriculum/` (AcademicYear, Stage, Grade, Track, Term, Subject, Unit, Lesson, Concept, Versions)
- `modules/academies/` (TeacherOS multi-tenant academies, branding, members, TA permissions)
- `modules/learning/` (Courses, Sections, Lessons, VideoEvents, WatchRanges, Notes, Bookmarks)
- `modules/assessments/` (QuestionBank, Exams, Attempts, Answers, Grading, Assignments)
- `modules/mastery/` (MasteryRecords, ErrorNotebook, StudyPlanner)
- `modules/groups-live/` (StudentGroups, JoinCodes, Announcements, LiveSession provider abstraction)
- `modules/commerce/` (Products, Orders, Coupons, Subscriptions, Entitlements, Paymob/Fawry adapters, Ledger, Payouts)
- `modules/ai/` (Provider abstraction, RAG KnowledgeSource/Chunks, Student AI Tutor, Teacher Copilot, Usage/Moderation)
- `modules/parent-insight/` (Verified linking, child reports, consent)
- `modules/notifications/` (In-app, preferences, email/WhatsApp adapter)
- `modules/admin/` (Governance, approvals, curriculum management, financial & security oversight)

## 3. Frontend Architecture (`client/src/`)
- **Design System (`client/src/styles/tokens.css`, `client/src/components/ui/`)**:
  - Brand tokens: Primary Navy `#202B70`, Secondary Navy `#172554`, Accent Orange `#F7931E`, Background `#FFFFFF`, Soft Background `#F7F8FC`, Text `#20243A`, Muted `#747B91`.
  - Typography: `IBM Plex Sans Arabic` (AR/RTL) and `Inter` (EN/LTR).
- **Internationalization (`client/src/i18n/`)**:
  - Default language: `ar` (RTL).
  - Route prefixing: `/ar/...` and `/en/...` with backward-compatible redirects from unprefixed paths, preserving current path and query string on language switch.
  - Structured dictionary + `t()` hook for navigation, forms, validation, notifications, and dashboards.
- **Role-Separated Portals**:
  - Student Academy (`/student/*`)
  - TeacherOS (`/teacher/*` + `/instructor/*` alias)
  - Parent Insight (`/parent/*`)
  - Operations & Admin (`/admin/*`, `/reviewer/*`, `/accountant/*`, `/support/*`, `/security/*`)
