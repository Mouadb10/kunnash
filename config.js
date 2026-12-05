// Same Supabase project as "Your Love" and "Miqat": one Google account = the same data in all of Mouad's apps.
// The anon key is public by design: Row Level Security only lets each user see their own rows.
window.KUNNASH_CONFIG = {
  SUPABASE_URL: "https://ypdnhlezyyjcdmtkgera.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlwZG5obGV6eXlqY2RtdGtnZXJhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5OTg2NzQsImV4cCI6MjExMTU3NDY3NH0.SLxoZm7LOLjrq-EIy7Qs8ac2REBgnGM55uT6opQJRSA",
  TABLE: "kunnash_records",
  BUCKET: "kunnash_receipts",
  // public key for push notifications (same as حب and ميقات; the private key lives only in Supabase secrets)
  VAPID_PUBLIC_KEY: "BCJB7CHzvyzo_t9k0MomRXIMjqog3lsYnabasNuVTOV64YHqRo5dG-wnKp2FUOn41clpWHJvRAs0M0uC5DtLg1Y",
  // donate sheet (same in ميقات, دين, حب): bank first, then Cash Plus, PayPal last under "other ways"
  DONATE: { rib: "230590243919721101540043", cih: "2439197211015400", name: "معاذ البحيري", bank: "CIH Bank", cashplus: "0631519475", paypal: "Mouadbahiri0@gmail.com" }
};
