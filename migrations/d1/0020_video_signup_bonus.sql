-- Existing ten-credit trial wallets remain available. New claims receive a
-- smaller, video-only bonus that can be combined with purchased credits.
ALTER TABLE "user" ADD COLUMN video_bonus_credits INTEGER NOT NULL DEFAULT 0 CHECK(video_bonus_credits>=0);
--> statement-breakpoint
ALTER TABLE generation_credit_reservation ADD COLUMN video_bonus_credits INTEGER NOT NULL DEFAULT 0 CHECK(video_bonus_credits>=0);
--> statement-breakpoint
CREATE TABLE video_signup_bonus (
 user_id TEXT PRIMARY KEY NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 network_hash TEXT NOT NULL UNIQUE,
 device_hash TEXT UNIQUE,
 granted_credits INTEGER NOT NULL CHECK(granted_credits BETWEEN 0 AND 3),
 created_at INTEGER NOT NULL DEFAULT (CAST(unixepoch('subsec') * 1000 AS INTEGER))
);
--> statement-breakpoint
CREATE TRIGGER video_signup_bonus_grant AFTER INSERT ON video_signup_bonus
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM "user" u JOIN account a ON a.user_id=u.id
  WHERE u.id=NEW.user_id AND u.plan<>'guest' AND u.email_verified=1 AND u.billing_hold=0 AND a.provider_id='google')
  OR EXISTS(SELECT 1 FROM registered_video_trial WHERE user_id=NEW.user_id)
  THEN RAISE(ABORT,'GOOGLE_BONUS_NOT_ELIGIBLE') END;
 UPDATE "user" SET credit_balance=credit_balance-CASE
   WHEN daily_credit_date IS NULL AND plan='free' THEN min(credit_balance,15)
   ELSE daily_free_credits END+NEW.granted_credits,
  daily_free_credits=0,daily_credit_date=date('now','+8 hours'),
  video_bonus_credits=video_bonus_credits+NEW.granted_credits WHERE id=NEW.user_id;
END;
--> statement-breakpoint
CREATE TRIGGER video_bonus_reservation_guard BEFORE INSERT ON generation_credit_reservation
BEGIN
 SELECT CASE WHEN NEW.video_bonus_credits>NEW.credits OR NEW.video_bonus_credits>(SELECT video_bonus_credits FROM "user" WHERE id=NEW.user_id)
  OR NEW.credits-NEW.video_bonus_credits>(SELECT credit_balance-video_bonus_credits FROM "user" WHERE id=NEW.user_id)
  THEN RAISE(ABORT,'Insufficient credit balance.') END;
 -- Reduce the bonus tag first, before the existing debit trigger reduces total balance.
 UPDATE "user" SET video_bonus_credits=video_bonus_credits-NEW.video_bonus_credits WHERE id=NEW.user_id;
END;
--> statement-breakpoint
CREATE TRIGGER video_bonus_refund AFTER UPDATE OF status ON generation_credit_reservation
WHEN OLD.status='reserved' AND NEW.status='refunded' AND NEW.video_bonus_credits>0
BEGIN
 -- Existing refund trigger restores the total in the same transaction.
 UPDATE "user" SET video_bonus_credits=video_bonus_credits+NEW.video_bonus_credits WHERE id=NEW.user_id;
END;
--> statement-breakpoint
CREATE TRIGGER video_bonus_partial_settle AFTER UPDATE OF status ON generation_credit_reservation
WHEN OLD.status='reserved' AND NEW.status='settled' AND NEW.fulfilled_credits IS NOT NULL AND OLD.video_bonus_credits>0
BEGIN
 UPDATE "user" SET video_bonus_credits=video_bonus_credits+max(0,OLD.video_bonus_credits-NEW.fulfilled_credits) WHERE id=NEW.user_id;
 UPDATE generation_credit_reservation SET video_bonus_credits=min(OLD.video_bonus_credits,NEW.fulfilled_credits) WHERE id=NEW.id;
END;

--> statement-breakpoint
-- Refunds revoke the purchased pack, but do not suspend the customer account.
-- Existing holds are preserved; legacy false positives are reviewed separately.
DROP TRIGGER stripe_order_revoke;
--> statement-breakpoint
CREATE TRIGGER stripe_order_revoke AFTER UPDATE OF status ON stripe_order
WHEN OLD.status != 'reversed' AND NEW.status = 'reversed'
BEGIN
  UPDATE stripe_order SET revoked_credits = NEW.credits,
    removed_credits = CASE WHEN OLD.status = 'paid' THEN
      min(NEW.credits, max(0, (SELECT credit_balance - daily_free_credits - video_bonus_credits FROM "user" WHERE id = NEW.user_id)))
      ELSE 0 END WHERE id = NEW.id;
  UPDATE "user" SET billing_hold = CASE WHEN EXISTS (
      SELECT 1 FROM stripe_reversal WHERE payment_intent_id = NEW.payment_intent_id
        AND reason NOT IN ('charge.refunded','refund.created','refund.updated','payment-refunded')
    ) THEN 1 ELSE billing_hold END,
    credit_balance = credit_balance - (SELECT removed_credits FROM stripe_order WHERE id = NEW.id)
    WHERE id = NEW.user_id;
END;
