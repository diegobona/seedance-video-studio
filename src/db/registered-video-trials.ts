import { NEW_VIDEO_BONUS_CREDITS } from '../../app/video-credit-pricing.mjs'
import { isD1Database, type AppDatabase } from './index'

export type RegisteredVideoTrial = { walletUserId: string; remaining: number; kind?: 'legacy_trial' | 'bonus' }

export async function isGoogleAccount(database: AppDatabase, userId: string) {
  if (!isD1Database(database)) return false
  return Boolean(await database.prepare(`SELECT u.id FROM "user" u JOIN account a ON a.user_id=u.id
    WHERE u.id=? AND u.plan<>'guest' AND u.email_verified=1 AND a.provider_id='google' LIMIT 1`).bind(userId).first())
}

export function createRegisteredVideoTrialStore(database: AppDatabase) {
  if (!isD1Database(database)) throw new Error('Registered video trials require D1.')
  const db = database
  const get = (userId: string) => db.prepare(`SELECT t.wallet_user_id AS walletUserId,u.credit_balance AS remaining, 'legacy_trial' AS kind
    FROM registered_video_trial t JOIN "user" u ON u.id=t.wallet_user_id WHERE t.user_id=?
    UNION ALL SELECT b.user_id AS walletUserId,u.video_bonus_credits AS remaining, 'bonus' AS kind
    FROM video_signup_bonus b JOIN "user" u ON u.id=b.user_id WHERE b.user_id=? LIMIT 1`)
    .bind(userId,userId).first<RegisteredVideoTrial>()
  const bind = async (userId: string,networkHash: string,deviceHash: string | null) => {
    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO guest_network_claim(network_hash,user_id) VALUES(?,?)`).bind(networkHash,userId),
      ...(deviceHash ? [db.prepare(`INSERT OR IGNORE INTO guest_device_claim(kind,device_hash,user_id) VALUES('video',?,?)`).bind(deviceHash,userId)] : []),
    ])
  }
  return {
    get,
    async claim(userId: string, networkHash: string, deviceHash: string | null): Promise<RegisteredVideoTrial | null> {
      if (!/^[a-f0-9]{64}$/.test(networkHash) || deviceHash !== null && !/^[a-f0-9]{64}$/.test(deviceHash)) throw new Error('Invalid trial identity.')
      const existing = await get(userId)
      if (existing) { if (existing.remaining > 0) await bind(userId,networkHash,deviceHash); return existing }
      // The unique claim and grant trigger form one serialized D1 transaction.
      await db.prepare(`INSERT OR IGNORE INTO video_signup_bonus(user_id,network_hash,device_hash,granted_credits)
        SELECT ?,?,?,max(0,?-(SELECT coalesce(sum(v.duration),0) FROM video_generation_task v
          JOIN generation_credit_reservation r ON r.id=v.reservation_id
          JOIN "user" old ON old.id=v.user_id AND old.plan='guest'
          WHERE r.status IN ('reserved','settled') AND v.user_id IN (
            SELECT user_id FROM guest_video_trial WHERE network_hash=?
            UNION SELECT user_id FROM guest_device_claim WHERE kind='video' AND device_hash=?
            UNION SELECT guest_user_id FROM guest_credit_claim WHERE user_id=?)))
        FROM "user" owner WHERE owner.id=? AND owner.plan<>'guest' AND owner.email_verified=1 AND owner.billing_hold=0
          AND EXISTS(SELECT 1 FROM account WHERE user_id=owner.id AND provider_id='google')
          AND NOT EXISTS(SELECT 1 FROM registered_video_trial WHERE user_id=? OR network_hash=? OR device_hash=?)
          AND NOT EXISTS(SELECT 1 FROM guest_network_claim n WHERE n.network_hash=? AND n.user_id<>?
            AND (EXISTS(SELECT 1 FROM registered_video_trial t WHERE t.user_id=n.user_id) OR EXISTS(SELECT 1 FROM video_signup_bonus b WHERE b.user_id=n.user_id)))
          AND NOT EXISTS(SELECT 1 FROM guest_device_claim d WHERE d.kind='video' AND d.device_hash=? AND d.user_id<>?
            AND (EXISTS(SELECT 1 FROM registered_video_trial t WHERE t.user_id=d.user_id) OR EXISTS(SELECT 1 FROM video_signup_bonus b WHERE b.user_id=d.user_id)))`)
        .bind(userId,networkHash,deviceHash,NEW_VIDEO_BONUS_CREDITS,networkHash,deviceHash,userId,userId,userId,networkHash,deviceHash,networkHash,userId,deviceHash,userId).run()
      const claimed = await get(userId)
      if (claimed && claimed.remaining > 0) await bind(userId,networkHash,deviceHash)
      return claimed
    },
  }
}
