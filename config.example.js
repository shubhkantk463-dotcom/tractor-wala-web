/* ============================================================================
   TRACTOR WALA — क्लाइंट कॉन्फ़िग (टेम्पलेट)
   ----------------------------------------------------------------------------
   अपनी config.js बनाने के लिए इसी को कॉपी करके भरें:

       cp config.example.js config.js

   ⚠️ service_role key / PAT यहाँ कभी न डालें — ये सिर्फ़ "publishable"
      (सार्वजनिक) key के लिए है।
   ========================================================================== */
(function () {
  window.TW_CONFIG = {
    supabase: {
      url: 'https://YOUR-PROJECT.supabase.co',
      anonKey: 'sb_publishable_YOUR_ANON_KEY'
    },
    firebase: {
      projectId: 'tractor-wala-96c86',
      apiKey: 'YOUR_FIREBASE_WEB_API_KEY',
      dbUrl: 'https://tractor-wala-96c86-default-rtdb.firebaseio.com'
    }
  };
})();
