const {onDocumentCreated} = require('firebase-functions/v2/firestore');
const {initializeApp} = require('firebase-admin/app');
const {getFirestore, FieldValue} = require('firebase-admin/firestore');
const {getMessaging} = require('firebase-admin/messaging');
initializeApp();

exports.pushNewSignal = onDocumentCreated('signals/{id}', async ev => {
  const s = ev.data && ev.data.data(); if(!s || s.published === false) return;
  const db = getFirestore(), now = Date.now();
  const users = await db.collection('users').where('isVip', '==', true).get();
  const tokens = [], owner = {};
  users.forEach(u => {
    const d = u.data(); if(Number(d.vipExpiresAt) <= now) return;
    (d.fcmTokens || []).forEach(t => { tokens.push(t); owner[t] = u.ref; });
  });
  if(!tokens.length) return;
  const msg = {data:{title:'New signal: ' + s.pair + ' ' + s.direction, body:(s.timeframe ? s.timeframe + ' · ' : '') + 'Tap to view it on the chart', signalId: ev.params.id},
    webpush:{headers:{Urgency:'high', TTL:'3600'}}};
  for(let i = 0; i < tokens.length; i += 500){
    const chunk = tokens.slice(i, i + 500);
    const r = await getMessaging().sendEachForMulticast({...msg, tokens: chunk});
    await Promise.all(r.responses.map((x, j) => !x.success && /registration-token-not-registered|invalid-argument/.test(x.error.code)
      ? owner[chunk[j]].update({fcmTokens: FieldValue.arrayRemove(chunk[j])}) : null));
  }
});