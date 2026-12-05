# nat3lm — Implementation Roadmap

## Phase 0 — Audit & Foundation
- [x] Codebase audit & 6 architectural documentation files.
- [x] Design system tokens (`#202B70`, `#172554`, `#F7931E`, `#FFFFFF`, `#F7F8FC`, `#20243A`, `#747B91`) & `IBM Plex Sans Arabic` + `Inter` fonts.
- [x] Full bilingual i18n architecture (`/ar` default RTL, `/en` LTR, language switcher preserving route & context).
- [x] Extended Prisma schema (10 roles, permissions, academies, Egyptian curriculum hierarchy, video/mastery, exam bank, groups, commerce, AI).
- [x] Role switching & permission-based server authorization middleware.

## Phase 1 — Core MVP
- [ ] Public bilingual website (Homepage, About, Stages, Grades, Subjects, Teachers Directory & Profile, Academies, Courses, Course Details, Pricing, Contact, FAQs, Login, Registration).
- [ ] Student onboarding (Stage, Grade, Track, Academic Year, Governorate).
- [ ] Curriculum management API & Admin UI.
- [ ] TeacherOS Academy management, Course/Lesson builder, Question Bank & Exam builder, Manual Essay grading.
- [ ] Student Dashboard, Course Player with `WatchRange` & `VideoEvent` tracking, Exam taking UI (timer, auto-save, review, results + concept mastery).
- [ ] Parent Insight Dashboard (verified linking, child switcher, learning reports).
- [ ] Admin & Reviewer Dashboards + Audit logging + Notifications.

## Phase 2 — Business & Communication
- [ ] Products, packages, coupons, entitlements, Paymob & Fawry adapters (with sandbox mode), signed webhooks, idempotency, financial ledger, teacher payouts.
- [ ] Student Groups (join codes, announcements, assignments) & Live Classes (LiveKit/Zoom adapter).
- [ ] Parent weekly/monthly reports & Support Center.

## Phase 3 — Intelligence
- [ ] AI Provider abstraction, RAG KnowledgeBase, Student AI Tutor (subscription & safety scoped), Teacher AI Copilot (draft-only).
- [ ] Smart Study Planner & Error Notebook with spaced repetition.
- [ ] Mastery Engine & Advanced Analytics.

## Phase 4 — Production Hardening
- [ ] Security audit, rate limiting, CSRF/XSS checks, signed media URLs, minor privacy compliance, load/performance testing, backup & deployment docs.
