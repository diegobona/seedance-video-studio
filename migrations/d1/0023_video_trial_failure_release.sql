-- A slot belongs to the submission day. Failed trials release it once, including
-- failures reported after midnight. Keep the ledger independent of account deletes.
CREATE TABLE video_trial_daily_slot (
  task_id TEXT PRIMARY KEY NOT NULL,
  day TEXT NOT NULL,
  released INTEGER NOT NULL DEFAULT 0 CHECK(released IN (0, 1))
);
--> statement-breakpoint
-- 0022 counted every accepted trial. Record the surviving tasks from counted days,
-- then return slots for failures already recorded before this migration.
INSERT INTO video_trial_daily_slot(task_id, day, released)
SELECT task.id, usage.day,
  CASE WHEN task.status IN ('failed', 'expired', 'submission_unknown') THEN 1 ELSE 0 END
FROM video_generation_task task
JOIN generation_credit_reservation reservation ON reservation.id=task.reservation_id
JOIN video_trial_daily_usage usage ON usage.day=date(task.created_at/1000, 'unixepoch', '+8 hours')
WHERE reservation.video_bonus_credits > 0 OR EXISTS(
  SELECT 1 FROM registered_video_trial trial WHERE trial.wallet_user_id=task.user_id
);
--> statement-breakpoint
UPDATE video_trial_daily_usage
SET used_count=used_count-(SELECT count(*) FROM video_trial_daily_slot slot
  WHERE slot.day=video_trial_daily_usage.day AND slot.released=1);
--> statement-breakpoint
DROP TRIGGER video_trial_daily_limit;
--> statement-breakpoint
-- Active jobs temporarily reserve capacity; successful videos retain their slot.
-- Reservation, task and slot are committed together or all rolled back by D1.
CREATE TRIGGER video_trial_daily_limit
AFTER INSERT ON video_generation_task
WHEN NEW.status IN ('submitting', 'queued', 'running', 'succeeded') AND (
  EXISTS(SELECT 1 FROM generation_credit_reservation reservation
    WHERE reservation.id=NEW.reservation_id AND reservation.video_bonus_credits > 0)
  OR EXISTS(SELECT 1 FROM registered_video_trial trial WHERE trial.wallet_user_id=NEW.user_id)
)
BEGIN
  INSERT INTO video_trial_daily_slot(task_id, day)
  VALUES(NEW.id, date('now', '+8 hours'));

  INSERT INTO video_trial_daily_usage(day, used_count)
  VALUES(date('now', '+8 hours'), 1)
  ON CONFLICT(day) DO UPDATE SET used_count=used_count+1;

  SELECT CASE WHEN (
    SELECT used_count FROM video_trial_daily_usage WHERE day=date('now', '+8 hours')
  ) > 50 THEN RAISE(ABORT, 'VIDEO_TRIAL_DAILY_LIMIT_EXCEEDED') END;
END;
--> statement-breakpoint
-- The stored release flag makes duplicate polling/timeout callbacks idempotent.
-- Use the recorded submission day rather than today's day when releasing capacity.
CREATE TRIGGER video_trial_daily_failure_release
AFTER UPDATE OF status ON video_generation_task
WHEN NEW.status IN ('failed', 'expired', 'submission_unknown')
  AND EXISTS(SELECT 1 FROM video_trial_daily_slot WHERE task_id=NEW.id AND released=0)
BEGIN
  UPDATE video_trial_daily_usage SET used_count=used_count-1
  WHERE day=(SELECT day FROM video_trial_daily_slot WHERE task_id=NEW.id AND released=0);

  UPDATE video_trial_daily_slot SET released=1 WHERE task_id=NEW.id AND released=0;
END;
