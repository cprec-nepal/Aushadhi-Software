CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT,
  google_sub TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked')),
  system_role TEXT NOT NULL DEFAULT 'user' CHECK (system_role IN ('user','platform_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS facilities (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked')),
  plan TEXT NOT NULL DEFAULT 'trial',
  license_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS memberships (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','pharmacist','storekeeper','viewer')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, facility_id)
);
CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','pharmacist','storekeeper','viewer')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid='invitations'::regclass
      AND conname='invitations_role_check'
      AND pg_get_constraintdef(oid) ILIKE '%owner%'
  ) THEN
    ALTER TABLE invitations DROP CONSTRAINT IF EXISTS invitations_role_check;
    ALTER TABLE invitations ADD CONSTRAINT invitations_role_check
      CHECK (role IN ('owner','admin','pharmacist','storekeeper','viewer'));
  END IF;
END
$migration$;
CREATE INDEX IF NOT EXISTS idx_invitations_email ON invitations(email, accepted_at, expires_at);
CREATE TABLE IF NOT EXISTS facility_snapshots (
  facility_id UUID PRIMARY KEY REFERENCES facilities(id) ON DELETE CASCADE,
  revision BIGINT NOT NULL DEFAULT 0,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS sheet_outbox (
  id BIGSERIAL PRIMARY KEY,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  revision BIGINT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  delivered_at TIMESTAMPTZ,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  UNIQUE (facility_id, revision)
);
CREATE INDEX IF NOT EXISTS idx_memberships_facility ON memberships(facility_id, status);
CREATE INDEX IF NOT EXISTS idx_sheet_outbox_pending ON sheet_outbox(created_at) WHERE delivered_at IS NULL;
