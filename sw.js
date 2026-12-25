// Lets phones show notifications, and opens the planner when one is tapped.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(w => w.length ? w[0].focus() : clients.openWindow('/')));
});
