-- Removes the HR, Attendance, Assets, Procurement and Finance/Invoices
-- sub-modules from Media Operations. The advertising module and the
-- shared cross-cutting tables (activity log, notifications) are kept.
--
-- Historical migrations that created these tables are intentionally left
-- untouched so the Flyway history stays intact; this migration only drops
-- the now-unused tables. Tables are dropped child-first so the foreign key
-- constraints between them are satisfied.

-- Procurement
DROP TABLE IF EXISTS operations_purchase_orders;
DROP TABLE IF EXISTS operations_purchase_requests;
DROP TABLE IF EXISTS operations_vendors;

-- HR (staff-owned children first)
DROP TABLE IF EXISTS operations_staff_documents;
DROP TABLE IF EXISTS operations_leave_requests;

-- Attendance
DROP TABLE IF EXISTS operations_attendance;

-- Assets
DROP TABLE IF EXISTS operations_assets;

-- Assignment (kept its assigned_staff_id FK to operations_staff)
DROP TABLE IF EXISTS operations_assignments;

-- Finance / Invoices
DROP TABLE IF EXISTS operations_invoices;
DROP TABLE IF EXISTS operations_expenses;

-- HR foundation (parents last)
DROP TABLE IF EXISTS operations_departments;
DROP TABLE IF EXISTS operations_staff;
