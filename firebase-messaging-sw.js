/* Service worker: shows signal alerts and opens the chart when clicked */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyD1qdVVbnZaupb64g31GcouHNs1cA_6YG4",authDomain:"mdanalyzer-e7564.firebaseapp.com",projectId:"mdanalyzer-e7564",
  storageBucket:"mdanalyzer-e7564.firebasestorage.app",messagingSenderId:"104236654213",appId:"1:104236654213:web:81e754c12bc970db8a53ec"});
const messaging = firebase.messaging();

// data-only messages: we draw the notification ourselves
messaging.onBackgroundMessage(p => {
  const d = p.data || {};
  return self.registration.showNotification(d.title || 'New signal', {
    body: d.body || 'Tap to view it on the chart', tag: 'sig-' + (d.signalId || Date.now()),
    data: {signalId: d.signalId || ''}, requireInteraction: true
  });
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = (e.notification.data && e.notification.data.signalId) || '';
  const url = new URL('index.html' + (id ? '?signal=' + encodeURIComponent(id) : ''), self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(list => {
    for(const c of list){
      if(c.url.startsWith(self.registration.scope)){ c.postMessage({type:'OPEN_SIGNAL', id}); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});