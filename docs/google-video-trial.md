# Google account video credits

Video generation now requires an authenticated account linked to Google. Email/password sign-up and sign-in are disabled worldwide through `app/auth-methods.mjs`. Anonymous video cookies are retained only for access to earlier results; they cannot authorize a new video or reference upload.

The new policy awards eligible Google users a one-time video-only bonus of **30 displayed credits** (3 internal accounting units). The current minimum video costs **40 displayed credits** (4 seconds at 768P); a 5-second video costs **50 displayed credits**. The bonus alone cannot generate a video. It combines with purchased credits for video generation and cannot be spent on images. The backend checks eligibility, computes the cost, and reserves the bonus and purchased portions atomically. Confirmed failures return credits to their original balances. Signing in again, deleting cookies, changing dates or repeating simultaneous requests does not refill the bonus.

`assets/credit-units.mjs`, re-exported by `app/credit-units.mjs`, applies the 10× display denomination. Static pricing modules import the public `/assets/` path because `/app/` is reserved for workspace routes. Database balances, API amounts, provider settings, existing purchase quantities and dollar prices keep their internal units. Apply the conversion only when rendering amounts to users; do not multiply values written back to the API.

Previously claimed Google video trial wallets retain their existing balances and original 5-second/768P restrictions. Those accounts do not receive an additional new-user bonus. Legacy trial requests remain separate from normal video credit requests, and a depleted legacy trial never silently falls back to purchased credits.

Video requests use `x-seedance-credit-source: video` for the combined video bonus and purchased balance. `paid` explicitly uses purchased credits only. `trial` is reserved for eligible legacy wallets. Tasks remain accessible only to the signed-in owner, including their mapped legacy wallet, or a retained legacy cookie for a legacy task.

Guest image generation remains unchanged: two images without signing in, with the existing verification, network/device checks and refund rules. Sending an image onward to video requires Google sign-in.

Apply migration `0020_video_signup_bonus.sql` before deploying the corresponding Worker and static assets. The migration, Worker and static pages were deployed and verified on 2026-11-11, following the earlier Google-only video-trial release. `GUEST_VIDEO_PROVIDER` controls legacy trial submissions; regular video generation follows the configured paid workflow. No daily credit grant is enabled.

The local-only Turnstile preload experiment remains excluded from production builds. Google sign-in and one-time account/network/device checks do not guarantee one person per account. A site-wide supplier-cost budget is a separate control and is not introduced by this copy or denomination change.
