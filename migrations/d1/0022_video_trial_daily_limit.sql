-- Global accepted video trials per Shanghai calendar day. Keep this ledger
-- independent of accounts/tasks so refunds and account deletion cannot restore slots.
CREATE TABLE video_trial_daily_usage (
  day TEXT PRIMARY KEY NOT NULL,
  used_count INTEGER NOT NULL DEFAULT 0 CHECK(used_count >= 0)
);
--> statement-breakpoint
-- Include today's existing attempts, including failures/refunds. Historical usage
-- may already exceed 50; preserve the count and block further trials in that case.
INSERT INTO video_trial_daily_usage(day, used_count)
SELECT date('now', '+8 hours'), count(*)
FROM video_generation_task task
JOIN generation_credit_reservation reservation ON reservation.id=task.reservation_id
WHERE task.created_at >= unixepoch(date('now', '+8 hours'), '-8 hours') * 1000
  AND task.created_at < unixepoch(date('now', '+8 hours'), '+1 day', '-8 hours') * 1000
  AND (reservation.video_bonus_credits > 0 OR EXISTS(
    SELECT 1 FROM registered_video_trial trial WHERE trial.wallet_user_id=task.user_id
  ));
--> statement-breakpoint
-- Task creation and credit reservation share one D1 batch. Exceeding the limit
-- rolls both back before any optimizer or video provider is called.
CREATE TRIGGER video_trial_daily_limit
BEFORE INSERT ON video_generation_task
WHEN EXISTS(
  SELECT 1 FROM generation_credit_reservation reservation
  WHERE reservation.id=NEW.reservation_id AND reservation.video_bonus_credits > 0
) OR EXISTS(
  SELECT 1 FROM registered_video_trial trial WHERE trial.wallet_user_id=NEW.user_id
)
BEGIN
  INSERT INTO video_trial_daily_usage(day, used_count)
  VALUES(date('now', '+8 hours'), 1)
  ON CONFLICT(day) DO UPDATE SET used_count=used_count+1;

  SELECT CASE WHEN (
    SELECT used_count FROM video_trial_daily_usage WHERE day=date('now', '+8 hours')
  ) > 50 THEN RAISE(ABORT, 'VIDEO_TRIAL_DAILY_LIMIT_EXCEEDED') END;
END;
