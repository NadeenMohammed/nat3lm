# nat3lm — Database Design

## 1. Database Engine & Compatibility
- **ORM**: Prisma 6 (`server/prisma/schema.prisma`)
- **Provider**: `mysql` (compatible with MySQL 8.0 and TiDB Cloud).
- **Migration Policy**: Strictly additive migrations; preserve all existing tables and records (`User`, `Course`, `Enrollment`, `Quiz`, `Order`, `Payment`, etc.).

## 2. Core Domain Extensions
1. **Identity & Granular RBAC**:
   - Extend `RoleType` enum with `ACADEMIC_REVIEWER`, `ACADEMY_MANAGER`, `ACCOUNTANT`, `SECURITY_ADMIN`.
   - Add `Permission`, `RolePermission`, `UserRole`, `Consent`, `SecurityEvent`.
2. **TeacherOS Academies**:
   - `Academy` (slug, nameEn/Ar, logoUrl, bioEn/Ar, ownerId, isVerified, status)
   - `AcademyMember` (academyId, userId, role, permissionsJson)
   - Link `Course.academyId` (nullable for backward compatibility with existing courses).
3. **Egyptian Curriculum Hierarchy**:
   - `AcademicYear` → `EducationalStage` → `Grade` → `Track` → `Term` → `Subject` → `Unit` → `CurriculumLesson` → `Concept`
   - `CurriculumVersion` for yearly updates and governorate variations.
   - Link `Course` to `Grade`, `Subject`, `Term`, `Track` (optional FKs).
4. **Video Tracking & Mastery**:
   - `VideoEvent` (userId, lessonId, eventType, positionSeconds, playbackRate)
   - `WatchRange` (userId, lessonId, startSecond, endSecond)
   - `MasteryRecord` (userId, conceptId, masteryScore, status, attemptsCount, lastAssessedAt)
5. **Study Planner & Error Notebook**:
   - `LearningPlan`, `StudyTask`
   - `ErrorNotebookEntry` (userId, questionId, conceptId, lessonId, userNote, aiNote, status, nextReviewAt)
6. **Examination Engine**:
   - Extend `QuizQuestionType` with `MULTIPLE_SELECT`, `SHORT_ANSWER`, `ESSAY`, `IMAGE_MCQ`.
   - Add `QuestionBankItem` (linked to `Concept`, `Subject`, `Grade`, difficulty, tags, version, `approvalStatus`), `Exam` / `Quiz` enhancements (startAt, endAt, randomizeQuestions, randomizeOptions, maxAttempts, instructions).
7. **Groups & Live Classes**:
   - `StudentGroup`, `GroupMember`, `GroupAnnouncement`.
8. **Commerce & Ledger**:
   - `Product`, `Entitlement`, `TeacherShare`, `Payout`, `LedgerEntry`, `RefundRequest`.
9. **AI Orchestration**:
   - `AIConversation`, `AIConversationMessage`, `KnowledgeSource`, `KnowledgeChunk`, `AIUsage`, `AIReport`.
