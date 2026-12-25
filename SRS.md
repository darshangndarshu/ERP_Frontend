# Software Requirements Specification (SRS)
## Project Title: Next-Generation School Management ERP System
**Document Version:** 1.1.0  
**Status:** Approved for Implementation  
**Target Market:** K-12 Educational Institutions & Public/Private Schools (Capacity: 500 – 1,000+ Students)  
**Architecture:** 3-Tier Architecture (Web First $\rightarrow$ Native Mobile Applications)  
**Primary Tech Stack:** React (Ant Design) + Express.js + Prisma ORM + PostgreSQL  

---

## 1. Introduction & Executive Summary

### 1.1 Purpose
This document specifies the software, functional, non-functional, and architectural requirements for an enterprise-grade School Management Enterprise Resource Planning (ERP) platform. It serves as the single source of truth for engineering teams, product stakeholders, and system administrators.

### 1.2 Scope
The ERP system digitalizes end-to-end academic, administrative, and financial workflows of a school. It addresses three primary user dimensions:
1. **School Administration & Management (Admin View):** Institutional governance, student onboarding, fee structures, payroll, academic calendar configuration, staff allocation, and compliance reporting.
2. **Academic Faculty (Teacher View):** Homeroom governance, daily multi-period attendance, curriculum scheduling, homework assignments, continuous evaluation, and examination grading.
3. **Parents & Students (Student View):** Academic progression monitoring, digital timetable, attendance records, online fee invoice settlement, downloadable receipts, and official institutional circulars.

### 1.3 Key Objectives
* **Zero Data Leakage:** Strict tenant and role isolation ensuring zero unauthorized data visibility across classes, students, or administrative boundaries.
* **Peak Load Resilience:** Robust handling of burst traffic (e.g., 8:00 AM – 9:00 AM attendance marking and annual examination result publishing days).
* **Multi-Device Responsiveness:** Pixel-perfect rendering across mobile devices, tablets, standard laptops (100% and 125% DPI displays), and desktop monitors.

---

## 2. System Architecture & Technology Stack

### 2.1 Technology Stack Specifications

| Tier | Technology Choice | Version / Standard | Architectural Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **React (Vite)** | v19.x | Ultra-fast build times, component modularity, seamless state lifecycle. |
| **UI Design System** | **Ant Design (`antd`)** | v6.x / v5.x | Gold-standard enterprise dashboard components, advanced data tables, form validations. |
| **Icons & Typography** | **@ant-design/icons & Poppins** | Standardized | Modern corporate styling with distinct semantic colors per module; eliminates generic template looks. |
| **Backend Runtime** | **Node.js + Express.js** | LTS (v22+) | High-throughput asynchronous I/O, lightweight memory footprint, rapid feature deployment. |
| **ORM / Data Mapper** | **Prisma ORM** | Latest Stable | Declarative schema modeling, automatic migration generation, compile-time query type safety. |
| **Primary Database** | **PostgreSQL** | v15+ | Enterprise ACID compliance, robust concurrent transaction locking, native JSONB support, Row-Level Security (RLS). |
| **In-Memory Cache** | **Redis** | v7.x | Session tokens, API rate limiting, cache layer for frequent read queries (class routines, school metadata). |
| **Object Storage** | **AWS S3 / Cloudflare R2** | S3 API | Secure pre-signed URLs for student dossiers, birth certificates, and generated fee PDF receipts. |

---

## 3. User Roles, Personas & Permission Matrix

### 3.1 Role Descriptions
* **Super Admin / Principal:** Unrestricted administrative oversight. Creates academic sessions, manages faculty allocations, sets school-wide fee structures, audits sensitive ledger actions, and publishes institution-wide notices.
* **Teacher / Faculty Member:** Scoped access. Authorized to take daily and period-wise attendance for assigned classes, manage lesson routines, record examination marks, review submitted student assignments, and log parent communications.
* **Student / Parent Portal:** Read-oriented with transaction capabilities. Views attendance rates, homework deadlines, digital report cards, and notices. Features secure online fee payment and receipt generation.

### 3.2 Granular RBAC Permission Matrix

| Functional Module | System Admin | Faculty / Teacher | Student / Parent |
| :--- | :---: | :---: | :---: |
| **Academic Session & Class Setup** | `CREATE`, `READ`, `UPDATE`, `DELETE` | `READ` | `READ` |
| **User Account Provisioning** | `CREATE`, `READ`, `UPDATE`, `DELETE` | `NONE` | `NONE` |
| **Student Dossier & Enrollment** | `CREATE`, `READ`, `UPDATE`, `DELETE` | `READ` (Scoped) | `READ` (Self Only) |
| **Attendance Register** | `READ`, `OVERRIDE` | `CREATE`, `UPDATE` (Assigned Class) | `READ` (Self Only) |
| **Student Leave Approvals** | `APPROVE`, `REJECT` | `APPROVE` (Homeroom Class) | `APPLY`, `VIEW` (Self) |
| **Timetable / Routine Configuration** | `CREATE`, `READ`, `UPDATE` | `READ` | `READ` |
| **Examination Creation & Scheduling** | `CREATE`, `READ`, `UPDATE` | `READ` | `READ` |
| **Gradebook & Mark Entry** | `LOCK`, `PUBLISH` | `CREATE`, `UPDATE` (Assigned Subject) | `READ` (Self Only, when Published) |
| **Fee Structure Configuration** | `CREATE`, `READ`, `UPDATE`, `DELETE` | `NONE` | `NONE` |
| **Fee Collection & Payment Ledger** | `FULL ACCESS` | `NONE` | `PAY`, `VIEW RECEIPTS` (Self) |
| **Notice Board & Circulars** | `PUBLISH ALL` | `PUBLISH CLASS-SCOPED` | `READ ONLY` |

---

## 4. Module-by-Module Functional Specifications (FRS)

### 4.1 Module 1: Authentication, Authorization & Security Management
* **REQ-1.1:** Authentication through institutional email or system-assigned Admission ID / Employee ID with password.
* **REQ-1.2:** Token lifecycle using short-lived JWT access tokens (15-minute expiry) paired with HTTP-only, secure, SameSite refresh tokens stored with database-backed revocation lists.
* **REQ-1.3:** Role-Based Route Guards on the frontend paired with server-side Express middleware validating JWT claims and specific permission flags on every endpoint.
* **REQ-1.4:** Brute-force protection: IP and account-level rate limiting (max 5 failed attempts within 10 minutes triggering a 15-minute cooldown).

### 4.2 Module 2: Student Information System (SIS) & Admissions
* **REQ-2.1:** Standardized auto-generated Admission ID (e.g., `ADM-2026-0001`) and class roll number assignment.
* **REQ-2.2:** Master student profile: Personal details, Blood group, Medical conditions, Emergency contacts, Father/Mother/Guardian credentials.
* **REQ-2.3:** Document Repository: Encrypted storage of birth certificates, Aadhaar / National ID, previous school Transfer Certificate (TC).
* **REQ-2.4:** Academic session promotion: Batch promotion of eligible students from Class $N \rightarrow Class\ N+1$ with section allocation.

### 4.3 Module 3: Academic Structuring & Routine / Timetable
* **REQ-3.1:** Hierarchical data taxonomy: Academic Year $\rightarrow$ Class $\rightarrow$ Section $\rightarrow$ Subject $\rightarrow$ Teacher.
* **REQ-3.2:** Weekly timetable builder: Slot-based period scheduling (Periods 1 to 8 + Break/Lunch) with collision prevention preventing double-booking of teachers or physical labs.
* **REQ-3.3:** Real-time substitute assignment when a faculty member is marked on approved leave.

### 4.4 Module 4: Attendance Management Engine
* **REQ-4.1:** Multi-status recording: `Present`, `Absent`, `Late`, `Half-Day`, `Excused Leave`.
* **REQ-4.2:** Bulk attendance marking: "Mark All Present" quick action with individual status toggles.
* **REQ-4.3:** Automated threshold monitoring: Instant identification of students dropping below statutory minimum attendance thresholds (e.g., $< 75\%$).
* **REQ-4.4:** Real-time notification trigger: Automated SMS/WhatsApp alert dispatch to registered parent phone numbers when a student is marked absent without prior approved leave.

### 4.5 Module 5: Examination, Gradebook & Digital Report Cards
* **REQ-5.1:** Exam session lifecycle: Unit Tests, Mid-Terms, Pre-Boards, and Annual Examinations.
* **REQ-5.2:** Gradebook Mark Entry: Teacher marks entry with client- and server-side range validation against maximum subject marks.
* **REQ-5.3:** Configurable grading schemes: Support for CBSE/ICSE standard Percentage-to-Grade conversion tables ($A+, A, B, C$, GPA scales).
* **REQ-5.4:** Two-tier publishing workflow: Teacher marks entered as `Draft` $\rightarrow$ Submitted to Admin $\rightarrow$ Admin `Locks & Publishes`.
* **REQ-5.5:** Automated PDF Report Card Generator: Instant generation of branded, watermarked report cards with principal signature placeholders and performance percentage badges.

### 4.6 Module 6: Fee Management, Accounting & Online Payments
* **REQ-6.1:** Dynamic Fee Master: Category-wise fees (Tuition, Laboratory, Library, Sports, Transport, Development Fund) segmented by Class.
* **REQ-6.2:** Installment schedules: Monthly, Quarterly, and Annual billing cycles with automated generation of invoices.
* **REQ-6.3:** Scholarship & Concession Engine: Percentage-based or flat waivers (Sibling concession, Merit scholarship, Staff child waiver).
* **REQ-6.4:** Automated fine calculation: Configurable daily/weekly late penalties for payments made after the due date grace period.
* **REQ-6.5:** Payment Gateway Integration: Support for Razorpay, Stripe, and UPI QR codes with webhook confirmation.
* **REQ-6.6:** Immutable financial receipts: Serialized receipt numbers with date stamps and instant PDF downloads.

### 4.7 Module 7: Notice Board & Institutional Communications
* **REQ-7.1:** Targeted audience publication: All Campus, Faculty Only, Parents/Students Only, or specific Class levels.
* **REQ-7.2:** Categorization and priority tags: `Urgent`, `Academic`, `Holiday`, `Examinations`.
* **REQ-7.3:** Interactive rich-text notice display with publication timestamp and author credentials.

---

## 5. Non-Functional & Security Specifications

### 5.1 Security Requirements
* **Data Encryption:**
  * **In Transit:** Mandatory TLS 1.3 encryption across all client-server communications.
  * **At Rest:** AES-256 bit encryption on database volumes and cloud object storage.
  * **Password Storage:** Irreversible salted hashing using `Argon2id` or `bcrypt` (12 rounds minimum).
* **Input Validation & Sanitization:** Strict payload schema validation using `Zod` or `Joi` on all Express routes to prevent SQL Injection, NoSQL Injection, and Cross-Site Scripting (XSS).
* **Audit Trail:** Immutable audit log table recording sensitive system actions (`action`, `actor_id`, `target_entity_id`, `timestamp`, `ip_address`, `before_state`, `after_state`).

### 5.2 Scalability & Performance SLAs
* **API Response Time:** P95 response time $< 200\text{ ms}$ for standard queries; $< 500\text{ ms}$ for complex paginated database lookups.
* **Throughput:** Designed to sustain 1,000 requests/minute during morning check-in peaks without degradation.
* **Database Pagination:** Cursor-based pagination on large datasets (Students directory, Fee ledger, Attendance logs) with a default limit of 25–50 records per page.

### 5.3 UI/UX & Responsive Layout Specifications
* **Screen Adaptability:**
  * **Desktop ($> 1280\text{ px}$):** Full-width, multi-column dashboard with fixed/collapsible sidebar.
  * **Laptops ($1024\text{ px} - 1280\text{ px}$, 100% and 125% DPI scale):** Fluid card layouts with automatic text truncation to prevent multi-line header breaks.
  * **Tablets ($768\text{ px} - 1024\text{ px}$):** Auto-collapsed icon sidebar, 2-column metric cards.
  * **Mobile ($< 768\text{ px}$):** Drawer-based slide-out navigation menu, stacked single-column metric cards, responsive horizontally scrolling tables.

---

## 6. Database Schema Design (Prisma Schema Blueprint)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  ADMIN
  TEACHER
  STUDENT
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  LATE
  LEAVE
}

enum FeeStatus {
  PAID
  DUE
  PARTIAL
}

model User {
  id           String    @id @default(uuid())
  email        String    @unique
  passwordHash String
  role         Role
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  
  studentProfile Student?
  teacherProfile Teacher?
}

model Student {
  id            String       @id @default(uuid())
  userId        String       @unique
  user          User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  admissionId   String       @unique
  rollNumber    String
  firstName     String
  lastName      String
  gender        String
  bloodGroup    String?
  dateOfBirth   DateTime
  admissionDate DateTime
  parentName    String
  parentPhone   String
  parentEmail   String?
  sectionId     String
  section       Section      @relation(fields: [sectionId], references: [id])
  
  attendances   Attendance[]
  marks         ExamMark[]
  feeInvoices   FeeInvoice[]
}

model Teacher {
  id            String       @id @default(uuid())
  userId        String       @unique
  user          User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  employeeCode  String       @unique
  firstName     String
  lastName      String
  phone         String
  qualification String
  joiningDate   DateTime
  
  homeroomClass Section?     @relation("HomeroomTeacher")
  routines      RoutineSlot[]
}

model Class {
  id            String       @id @default(uuid())
  name          String       // e.g., "Class 6"
  academicYear  String       // e.g., "2026-2027"
  sections      Section[]
}

model Section {
  id            String       @id @default(uuid())
  name          String       // e.g., "A", "B"
  classId       String
  class         Class        @relation(fields: [classId], references: [id])
  teacherId     String?      @unique
  teacher       Teacher?     @relation("HomeroomTeacher", fields: [teacherId], references: [id])
  
  students      Student[]
  routines      RoutineSlot[]
}

model Attendance {
  id            String           @id @default(uuid())
  studentId     String
  student       Student          @relation(fields: [studentId], references: [id])
  date          DateTime         @db.Date
  status        AttendanceStatus
  remarks       String?
  createdAt     DateTime         @default(now())
  
  @@unique([studentId, date])
}

model FeeInvoice {
  id            String       @id @default(uuid())
  invoiceNumber String       @unique
  studentId     String
  student       Student      @relation(fields: [studentId], references: [id])
  feeType       String       // e.g., "Tuition Fee - Q1"
  totalAmount   Decimal      @db.Decimal(10, 2)
  paidAmount    Decimal      @default(0.00) @db.Decimal(10, 2)
  dueDate       DateTime
  status        FeeStatus    @default(DUE)
  paidAt        DateTime?
  paymentMethod String?      // "UPI", "CARD", "CASH"
}
```

---

## 7. Implementation Roadmap & Milestones

* [x] **Milestone 1: Frontend Architecture & Prototype (Completed)**
  * Scaffolded in `D:\school-erp-frontend` with React, Vite, and Ant Design.
  * Built all 3 role perspectives: Admin Dashboard, Teacher homeroom, and Parent/Student dashboard.
  * Implemented responsive layout with sliding mobile drawer and laptop viewport optimizations.
  * Created bespoke visual theme (Midnight Slate `#1E293B` & Obsidian `#0F172A` with Electric Indigo `#6366F1` accents) and distinct module icon colors.
* [ ] **Milestone 2: Database Modeling & Prisma Schema Migration**
  * PostgreSQL database provisioning.
  * Prisma schema initialization, migration files, and database seed scripts.
* [ ] **Milestone 3: Express.js Backend Architecture & Security Middleware**
  * Express server boilerplate with clean architectural layering (`routes`, `controllers`, `services`, `middlewares`).
  * JWT authentication with refresh token rotation and RBAC authorization decorators.
* [ ] **Milestone 4: RESTful API Development & Frontend Integration**
  * End-to-end integration replacing mock data with live database API endpoints.
  * Payment gateway webhook settlement and PDF generation engine.
* [ ] **Milestone 5: Production Hardening, Audit & Mobile App Launch**
  * Security penetration testing, rate limiting verification, and Docker deployment.
  * Development of cross-platform mobile app for parents and teachers.
