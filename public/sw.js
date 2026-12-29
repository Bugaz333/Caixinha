// Recebe o lembrete diário e abre o app ao tocar nele
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(self.registration.showNotification(data.title || 'Caixinha', {
    body: data.body, icon: '/icon-192.png', tag: 'lembrete-diario',
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) =>
    list.length ? list[0].focus() : self.clients.openWindow('/')));
});
