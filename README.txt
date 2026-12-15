1. Firebase Console > Project settings > Cloud Messaging > Web Push certificates > Generate key pair
2. Paste that key into public/index.html:  const VAPID_KEY = '...'
3. Put your other site files (vip.html etc.) into public/ too
4. cd to this folder, then run:
     npm i -g firebase-tools
     firebase login
     cd functions && npm install && cd ..
     firebase deploy --only hosting,functions      (Blaze plan needed)
5. Each VIP member: Account > "Enable signal alerts" > Allow (once)
