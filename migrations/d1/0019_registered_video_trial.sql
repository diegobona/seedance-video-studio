-- One lifetime video allowance per Google account, network and device.
-- The dedicated wallet reuses atomic reservation/refund accounting without
-- mixing trial seconds with purchased credits or reviving daily gifts.
CREATE TABLE registered_video_trial (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  wallet_user_id TEXT NOT NULL UNIQUE REFERENCES "user"(id),
  network_hash TEXT NOT NULL UNIQUE,
  device_hash TEXT UNIQUE,
  created_at INTEGER NOT NULL DEFAULT (CAST(unixepoch('subsec') * 1000 AS INTEGER))
);
--> statement-breakpoint
CREATE TRIGGER registered_video_trial_owner_guard
BEFORE INSERT ON registered_video_trial
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM "user" u JOIN account a ON a.user_id=u.id
    WHERE u.id=NEW.user_id AND u.plan<>'guest' AND u.email_verified=1
      AND a.provider_id='google' AND u.billing_hold=0
  ) THEN RAISE(ABORT,'GOOGLE_LOGIN_REQUIRED') END;
END;
--> statement-breakpoint
CREATE TRIGGER registered_video_trial_billing_hold
BEFORE INSERT ON generation_credit_reservation
WHEN EXISTS(SELECT 1 FROM registered_video_trial t JOIN "user" u ON u.id=t.user_id
  WHERE t.wallet_user_id=NEW.user_id AND u.billing_hold=1)
BEGIN
  SELECT RAISE(ABORT,'BILLING_HOLD');
END;
