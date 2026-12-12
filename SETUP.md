# Automatic payments: setup (about 20 minutes)

1. PayMongo: sign up, finish verification, activate GCash, Maya and QR Ph. Copy your SECRET key (sk_test_... first).
2. Supabase SQL Editor: run migrate-student-to-personal.sql, then payments-auto.sql.
3. Supabase CLI, from your project folder (functions go in supabase/functions/):
   supabase secrets set PAYMONGO_SECRET_KEY=sk_test_xxx SITE_URL=https://tapnext-sigma.vercel.app
   supabase functions deploy create-checkout
   supabase functions deploy paymongo-webhook --no-verify-jwt
4. PayMongo dashboard > Developers > Webhooks: add
   https://jplmkmvvdcfsvtqblghr.supabase.co/functions/v1/paymongo-webhook   event: checkout_session.payment.paid
   Copy the webhook secret (whsk_...) and run: supabase secrets set PAYMONGO_WEBHOOK_SECRET=whsk_xxx
5. Upload subscribe.html and subscribe.js. Test in test mode, then swap in the live sk_live_ key and a live webhook.
