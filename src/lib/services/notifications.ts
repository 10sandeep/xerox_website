/**
 * Push notifications for order status updates.
 *
 * TODO(fcm): install `firebase`, add `public/firebase-messaging-sw.js`, then:
 *   const messaging = getMessaging(initializeApp(firebaseConfig));
 *   const token = await getToken(messaging, { vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY });
 *   -> save token against the user in Supabase `device_tokens`.
 * A Supabase database webhook on `orders.status` change should send the FCM message.
 */
import { integrations, notConfigured, type ServiceResult } from "./integrations";

export const notificationService = {
  isConfigured: integrations.fcm,

  async enableOrderUpdates(_orderId: string): Promise<ServiceResult<{ token: string }>> {
    if (!integrations.fcm) return notConfigured("Push notifications (Firebase Cloud Messaging)");
    throw new Error("TODO: implement with Firebase Cloud Messaging");
  },
};
