-- Hanya ada satu jenis akun (admin). Hapus akun seed "admin acara" beserta log-nya.
DELETE FROM "audit_logs" WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" = 'acara@jcbpermata.org');
DELETE FROM "users" WHERE "email" = 'acara@jcbpermata.org';

-- Hapus role dari users.
ALTER TABLE "users" DROP COLUMN "role";
DROP TYPE "Role";

-- Fitur Acara dihapus.
DROP TABLE "events";
DROP TYPE "EventStatus";
