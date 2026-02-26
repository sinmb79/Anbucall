const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.onPairSessionUpdate = functions.firestore
  .document("pairSessions/{pairCode}")
  .onUpdate(async (change, context) => {
    const before = change.before.data() || {};
    const after = change.after.data() || {};
    const beforeState = before.sharedState || {};
    const afterState = after.sharedState || {};

    const prevMissed = Number(beforeState.consecutiveMissed || 0);
    const nextMissed = Number(afterState.consecutiveMissed || 0);
    if (nextMissed <= prevMissed) return null;

    const title = nextMissed >= 3 ? "CRITICAL" : "무응답 알림";
    const body = nextMissed >= 3 ? "3회 무응답 - 확인 필요" : `무응답 ${nextMissed}회 누적`;

    const fcmToken = after.familyFcmToken;
    if (fcmToken) {
      await admin.messaging().send({
        token: fcmToken,
        notification: { title, body },
        data: {
          pairCode: context.params.pairCode,
          consecutiveMissed: String(nextMissed)
        }
      });
      return null;
    }

    const expoToken = after.familyExpoToken;
    if (expoToken && expoToken.startsWith("ExponentPushToken")) {
      const payload = {
        to: expoToken,
        sound: "default",
        title,
        body,
        data: {
          pairCode: context.params.pairCode,
          consecutiveMissed: nextMissed
        }
      };

      await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
    }

    return null;
  });
