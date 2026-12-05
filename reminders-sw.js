self.addEventListener('notificationclick', event => {
    event.notification.close();
    const appUrl = new URL('./', self.registration.scope);

    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        const app = windows.find(window => {
            const url = new URL(window.url);
            return url.origin === appUrl.origin && url.pathname.startsWith(appUrl.pathname);
        });
        if (app) await app.focus();
        else await self.clients.openWindow(appUrl.href);
    })());
});
