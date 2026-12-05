# nat3lm — Testing Strategy

## 1. Automated Test Layers
- **Unit Tests (`server/tests/`)**:
  - RBAC & permission resolution, role switching, academy tenant isolation.
  - Exam grading logic (MCQ, True/False, Multiple Select, Short Answer, Essay pending review) & mastery calculation (ensuring video watch time != concept mastery).
  - Watch-range merging & coverage percentage calculation.
  - Payment webhook signature verification & idempotency.
  - AI prompt-injection sanitization & privacy access checks (parents/support blocked from private student AI chats).
- **Integration Tests**:
  - End-to-end API flow using real Prisma/MySQL records: Admin creates curriculum → Teacher creates academy & course → Publishes lessons & exam → Student registers, enrolls, watches video ranges, completes exam → Mastery calculated → Teacher & Parent view authorized reports.
- **Frontend Build & Type Checks**:
  - `tsc -b` strict TypeScript compilation & `vite build` on `client`.
  - `tsc` strict TypeScript compilation on `server`.

## 2. Acceptance Criteria
- Zero TypeScript or build errors across `client` and `server`.
- All unit tests pass offline without requiring external cloud services.
- Integration tests pass when a local or remote MySQL database is configured.
- No dead buttons, no hardcoded secrets, and no fabricated platform statistics.
