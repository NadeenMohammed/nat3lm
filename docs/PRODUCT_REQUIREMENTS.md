# nat3lm — Product Requirements Document (PRD)

## 1. Vision & Scope
**nat3lm** is a bilingual (Arabic default RTL / English LTR) educational operating system for Egyptian preparatory (1st–3rd Prep) and secondary (1st–3rd Sec) students, teachers, parents, and platform operators.

## 2. Three Interconnected Products
1. **Student Academy**:
   - Onboarding by stage, grade, track, governorate, and academic year.
   - Dashboard with today's study plan, weekly progress, weak concepts, upcoming exams, pending assignments, and recent results.
   - Course player with video range tracking, chapters, timestamped notes, attachments, "Ask Teacher", and "I Don't Understand" signals.
   - Examination engine (MCQ, True/False, Multiple Select, Short Answer, Essay, Image-based) with countdown timer, auto-save, review flag, and concept mastery breakdown.
   - Personalized Study Planner and Error Notebook (spaced repetition + personal/AI notes).
   - AI Tutor (RAG-backed, curriculum-grounded, subscription-scoped).
2. **TeacherOS**:
   - Isolated logical `Academy` per teacher with custom branding, public academy page, and team/TA delegated permissions.
   - Course, unit, lesson, video, and attachment management with draft/review/published workflow and versioning.
   - Question Bank & Exam Builder with concept tagging and manual essay grading.
   - Student Groups with join codes, announcements, assignments, and live class scheduling (LiveKit/Zoom abstraction).
   - Commerce & Payouts: products, packages, coupons, orders, commissions, and payouts.
   - Teacher AI Copilot (drafts only until teacher-approved).
3. **Parent Insight**:
   - Verified parent-child linking with consent.
   - Multi-child switcher.
   - Weekly/monthly learning reports separating video coverage from actual assessment mastery.
   - Exam results, missing assignments, attendance, subscriptions, payment history, and approved teacher communication.
   - Private student AI conversations remain hidden from parents and support staff by default.

## 3. Roles & Authorization (10 Roles)
1. `STUDENT`
2. `INSTRUCTOR` (Teacher)
3. `PARENT`
4. `TEACHING_ASSISTANT`
5. `ACADEMIC_REVIEWER`
6. `SUPER_ADMIN`
7. `ADMIN` / `ACADEMY_MANAGER`
8. `ACCOUNTANT`
9. `SUPPORT_AGENT`
10. `SECURITY_ADMIN`

Users may hold multiple role assignments via `UserRole` and switch active role context securely via server-verified tokens/endpoints.
