"use client";

import { useEffect } from "react";

const SW_URL = "/sw.js";

export default function ServiceWorkerRegistrar() {
    useEffect(() => {
        if (!("serviceWorker" in navigator)) return;

        if (process.env.NODE_ENV !== "production") {
            // `next dev` and `next start` share localhost:3000; a worker left by a
            // production run would otherwise keep controlling the dev server.
            navigator.serviceWorker.getRegistrations().then((registrations) => {
                for (const registration of registrations) {
                    if (registration.active?.scriptURL.endsWith(SW_URL)) registration.unregister();
                }
            });
            return;
        }

        navigator.serviceWorker.register(SW_URL, { scope: "/", updateViaCache: "none" }).catch(() => {
            // Installability is a progressive enhancement; the site works without it.
        });
    }, []);

    return null;
}
