-- Registration credits are a separate, seven-day video-only pool. Preserve
-- every old claim as a tombstone; copying rows must not replay the grant.
DROP TRIGGER video_signup_bonus_grant;
--> statement-breakpoint
CREATE TABLE video_signup_bonus_next (
 user_id TEXT PRIMARY KEY NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 network_hash TEXT NOT NULL UNIQUE,
 device_hash TEXT UNIQUE,
 granted_credits INTEGER NOT NULL CHECK(granted_credits BETWEEN 0 AND 5),
 created_at INTEGER NOT NULL DEFAULT (CAST(unixepoch('subsec') * 1000 AS INTEGER))
);
--> statement-breakpoint
INSERT INTO video_signup_bonus_next SELECT * FROM video_signup_bonus;
--> statement-breakpoint
DROP TABLE video_signup_bonus;
--> statement-breakpoint
ALTER TABLE video_signup_bonus_next RENAME TO video_signup_bonus;
--> statement-breakpoint
-- Approved transition: top up only wholly unused, still-active three-credit
-- grants. The claim change and balance increment are one atomic statement.
CREATE TRIGGER video_signup_bonus_upgrade AFTER UPDATE OF granted_credits ON video_signup_bonus
WHEN OLD.granted_credits=3 AND NEW.granted_credits=5
BEGIN
 UPDATE "user" SET credit_balance=credit_balance+2,video_bonus_credits=video_bonus_credits+2 WHERE id=NEW.user_id;
END;
--> statement-breakpoint
UPDATE video_signup_bonus SET granted_credits=5 WHERE granted_credits=3
 AND EXISTS(SELECT 1 FROM "user" u WHERE u.id=video_signup_bonus.user_id
  AND u.video_bonus_credits=3 AND u.billing_hold=0 AND u.email_verified=1
  AND u.created_at+604800000>CAST(unixepoch('subsec')*1000 AS INTEGER))
 AND NOT EXISTS(SELECT 1 FROM generation_credit_reservation r WHERE r.user_id=video_signup_bonus.user_id
  AND r.video_bonus_credits>0 AND r.status IN ('reserved','settled'));
--> statement-breakpoint
DROP TRIGGER video_signup_bonus_upgrade;
--> statement-breakpoint
-- The deadline is account creation + seven days, never first claim or login.
UPDATE "user" SET credit_balance=credit_balance-video_bonus_credits,video_bonus_credits=0
 WHERE created_at+604800000<=CAST(unixepoch('subsec')*1000 AS INTEGER) AND video_bonus_credits>0;
--> statement-breakpoint
CREATE TRIGGER video_signup_bonus_grant AFTER INSERT ON video_signup_bonus
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM "user" u WHERE u.id=NEW.user_id
  AND u.plan<>'guest' AND u.email_verified=1 AND u.billing_hold=0
  AND (NEW.granted_credits=0 OR u.created_at+604800000>CAST(unixepoch('subsec')*1000 AS INTEGER)))
  OR EXISTS(SELECT 1 FROM registered_video_trial WHERE user_id=NEW.user_id)
  THEN RAISE(ABORT,'VIDEO_BONUS_NOT_ELIGIBLE') END;
 UPDATE "user" SET credit_balance=credit_balance- CASE
   WHEN daily_credit_date IS NULL AND plan='free' THEN min(credit_balance,15)
   ELSE daily_free_credits END +NEW.granted_credits,
  daily_free_credits=0,daily_credit_date=date('now','+8 hours'),
  video_bonus_credits=video_bonus_credits+NEW.granted_credits WHERE id=NEW.user_id;
END;
--> statement-breakpoint
DROP TRIGGER video_bonus_reservation_guard;
--> statement-breakpoint
CREATE TRIGGER video_bonus_reservation_guard BEFORE INSERT ON generation_credit_reservation
BEGIN
 -- Also expire before direct/older reservation callers, so they cannot spend
 -- an expired bonus or accidentally classify it as purchased credits.
 UPDATE "user" SET credit_balance=credit_balance-video_bonus_credits,video_bonus_credits=0
  WHERE id=NEW.user_id AND created_at+604800000<=CAST(unixepoch('subsec')*1000 AS INTEGER);
 SELECT CASE WHEN NEW.video_bonus_credits>NEW.credits
  OR NEW.video_bonus_credits>(SELECT video_bonus_credits FROM "user" WHERE id=NEW.user_id)
  OR NEW.credits-NEW.video_bonus_credits>(SELECT credit_balance-video_bonus_credits FROM "user" WHERE id=NEW.user_id)
  THEN RAISE(ABORT,'Insufficient credit balance.') END;
 UPDATE "user" SET video_bonus_credits=video_bonus_credits-NEW.video_bonus_credits WHERE id=NEW.user_id;
END;
--> statement-breakpoint
-- Combine total and tagged refunds in one UPDATE. Separate triggers can turn
-- an expired gift into purchased credits or depend on trigger execution order.
DROP TRIGGER video_bonus_refund;
--> statement-breakpoint
DROP TRIGGER video_bonus_partial_settle;
--> statement-breakpoint
DROP TRIGGER credit_reservation_refund;
--> statement-breakpoint
CREATE TRIGGER credit_reservation_refund AFTER UPDATE OF status ON generation_credit_reservation
WHEN OLD.status='reserved' AND NEW.status='refunded'
BEGIN
 UPDATE "user" SET
  credit_balance=credit_balance- CASE
    WHEN daily_credit_date IS NULL AND plan='free' THEN min(credit_balance,15) ELSE daily_free_credits END
   - CASE WHEN created_at+604800000<=CAST(unixepoch('subsec')*1000 AS INTEGER) THEN video_bonus_credits ELSE 0 END
   +NEW.credits-NEW.daily_free_credits-NEW.video_bonus_credits
   + CASE WHEN created_at+604800000>CAST(unixepoch('subsec')*1000 AS INTEGER) THEN NEW.video_bonus_credits ELSE 0 END ,
  video_bonus_credits= CASE WHEN created_at+604800000>CAST(unixepoch('subsec')*1000 AS INTEGER)
   THEN video_bonus_credits+NEW.video_bonus_credits ELSE 0 END ,
  daily_free_credits=0,daily_credit_date=date('now','+8 hours'),updated_at=NEW.updated_at
 WHERE id=NEW.user_id AND NOT EXISTS(SELECT 1 FROM guest_credit_claim WHERE guest_user_id=NEW.user_id);
END;
--> statement-breakpoint
DROP TRIGGER credit_reservation_partial_settle;
--> statement-breakpoint
CREATE TRIGGER credit_reservation_partial_settle AFTER UPDATE OF status ON generation_credit_reservation
WHEN OLD.status='reserved' AND NEW.status='settled' AND NEW.fulfilled_credits IS NOT NULL
BEGIN
 SELECT CASE WHEN NEW.fulfilled_credits<0 OR NEW.fulfilled_credits>OLD.credits
  THEN RAISE(ABORT,'Invalid fulfilled credits.') END;
 UPDATE "user" SET
  credit_balance=credit_balance- CASE
    WHEN daily_credit_date IS NULL AND plan='free' THEN min(credit_balance,15) ELSE daily_free_credits END
   - CASE WHEN created_at+604800000<=CAST(unixepoch('subsec')*1000 AS INTEGER) THEN video_bonus_credits ELSE 0 END
   +min(OLD.credits-NEW.fulfilled_credits,OLD.credits-OLD.daily_free_credits-OLD.video_bonus_credits)
   + CASE WHEN created_at+604800000>CAST(unixepoch('subsec')*1000 AS INTEGER)
     THEN max(0,OLD.video_bonus_credits-NEW.fulfilled_credits) ELSE 0 END ,
  video_bonus_credits= CASE WHEN created_at+604800000>CAST(unixepoch('subsec')*1000 AS INTEGER)
   THEN video_bonus_credits+max(0,OLD.video_bonus_credits-NEW.fulfilled_credits) ELSE 0 END ,
  daily_free_credits=0,daily_credit_date=date('now','+8 hours')
 WHERE id=NEW.user_id AND NOT EXISTS(SELECT 1 FROM guest_credit_claim WHERE guest_user_id=NEW.user_id);
 UPDATE generation_credit_reservation SET credits=NEW.fulfilled_credits,
  daily_free_credits=min(OLD.daily_free_credits,NEW.fulfilled_credits),
  video_bonus_credits=min(OLD.video_bonus_credits,NEW.fulfilled_credits) WHERE id=NEW.id;
END;
