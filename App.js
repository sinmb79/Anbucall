import AsyncStorage from "@react-native-async-storage/async-storage";
import { Video } from "expo-av";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from "react-native";
import {
  firebaseReady,
  joinPairSession,
  pushSharedState,
  replacePairSession,
  savePushToken,
  uploadCriticalPhoto,
  uploadGreetingVideo,
  subscribePairSession
} from "./firebase";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

const STORAGE_KEY = "anbucall_state_v1";
const SLOT_KEYS = ["morning", "afternoon", "evening"];

const STRINGS = {
  ko: {
    appName: "안부콜",
    onboardingTitle: "역할을 선택하세요",
    chooseLanguage: "언어",
    roleChild: "가족(자녀) 모드",
    roleParent: "부모님(수신) 모드",
    switchRole: "모드 전환",
    launchFrameMode: "디지털 액자 모드",
    exitFrameMode: "디지털 액자 모드 해제",
    frameModeOnly: "액자 전용 모드",
    frameModeOnlyHint: "체크인이 없을 때 액자 화면으로 유지",
    pairingTitle: "기기 페어링",
    pairingHelpChild: "이 코드를 부모님 기기에서 입력하세요.",
    pairingHelpParent: "가족 기기의 코드를 입력하고 연결하세요.",
    createCode: "새 코드 만들기",
    enterCode: "페어링 코드 입력",
    pairNow: "연결하기",
    paired: "연결 완료",
    firebaseReady: "실시간 동기화(Firebase)",
    firebaseMissing: "Firebase 미설정: 현재 로컬 데모 모드",
    pairingFailed: "페어링 실패",
    pairingManage: "페어링 관리",
    currentCode: "현재 코드",
    updateCode: "새 코드 입력",
    applyCode: "코드 적용",
    regenerateCode: "새 코드 발급",
    pairingUpdated: "페어링 코드가 갱신되었습니다.",
    invalidCode: "6자리 코드를 입력하세요.",
    resetPairing: "페어링 다시하기",
    home: "홈",
    settings: "설정",
    alerts: "알림",
    today: "오늘",
    checkinState: "체크인 상태",
    responseWindow: "응답 유효시간",
    mins: "분",
    gpsMode: "GPS 옵션",
    gpsOff: "끄기",
    gpsWarning: "경고 시만",
    gpsAlways: "항상",
    criticalPhoto: "Critical 시 사진 전송",
    critical: "CRITICAL",
    missedCount: "연속 무응답",
    sendGreeting: "오늘 안부 영상 전송(시뮬)",
    sendGreetingVideo: "오늘 안부 영상 업로드",
    chooseGreetingVideo: "영상 선택",
    sendChosenVideo: "선택 영상 전송",
    chosenVideoReady: "전송할 영상이 선택되었습니다.",
    chooseVideoFirst: "먼저 영상을 선택하세요.",
    uploading: "업로드 중...",
    videoSent: "안부 영상이 전송되었습니다.",
    videoSavedLocal: "Firebase 미설정 상태라 이 기기에만 저장되었습니다.",
    videoReady: "오늘 영상 준비됨",
    videoMissing: "오늘 영상 없음(템플릿 사용)",
    playVideo: "오늘 영상 재생",
    recordReplyVideo: "영상으로 답장",
    replyUploading: "답장 업로드 중...",
    replySent: "영상 답장이 전송되었습니다.",
    replySavedLocal: "Firebase 미설정 상태라 답장이 이 기기에만 저장되었습니다.",
    latestReply: "최근 부모님 영상 답장",
    latestCriticalPhoto: "최근 Critical 사진",
    criticalPhotoCountdown: "3초 후 사진을 전송합니다",
    capturingPhoto: "사진 촬영 중...",
    cameraPermissionNeeded: "카메라 권한이 필요합니다.",
    uploadFailed: "영상 업로드 실패",
    pushTitle: "알림 설정",
    pushEnabled: "알림 권한 허용됨",
    pushDisabled: "알림 권한 필요",
    enablePush: "알림 권한 요청",
    noVideo: "오늘 영상이 없으면 템플릿 영상 재생",
    parentStandby: "부모님 대기 화면",
    frameMode: "디지털 액자 모드",
    startCheckinNow: "안부 전하기",
    checkinInProgress: "체크인 진행 중",
    checkinPrompt: "안녕하세요. 오늘 컨디션은 어떠세요?",
    good: "좋아요",
    okay: "그냥 그래요",
    uncomfortable: "불편해요",
    needHelp: "도움 필요",
    thankYou: "응답 감사합니다",
    noResponse: "응답이 없습니다",
    criticalNeedConfirm: "3회 무응답 - 확인 필요",
    callNow: "바로 전화",
    viewLocation: "위치 확인",
    viewPhoto: "최근 사진 보기",
    locationSent: "Critical 위치 전송됨",
    locationUnavailable: "위치 정보 없음",
    history: "최근 기록",
    offline: "오프라인",
    connected: "연결됨",
    battery: "배터리",
    language: "언어 변경",
    colorTheme: "색상 테마",
    themeSand: "샌드",
    themeMint: "민트",
    themeSunset: "선셋",
    themeSlate: "슬레이트",
    resetDemo: "데이터 초기화",
    tabDashboard: "대시보드",
    tabHistory: "기록",
    tabSettings: "설정",
    morning: "오전",
    afternoon: "오후",
    evening: "저녁",
    pending: "대기",
    responded: "응답",
    missed: "무응답",
    save: "저장",
    connectedState: "기기 상태",
    sampleDate: "2026년 2월 24일 화요일"
  },
  en: {
    appName: "AnbuCall",
    onboardingTitle: "Choose your role",
    chooseLanguage: "Language",
    roleChild: "Family Mode",
    roleParent: "Parent Mode",
    switchRole: "Switch mode",
    launchFrameMode: "Digital frame mode",
    exitFrameMode: "Exit digital frame mode",
    frameModeOnly: "Frame-only mode",
    frameModeOnlyHint: "Stay in frame view when no active check-in",
    pairingTitle: "Device Pairing",
    pairingHelpChild: "Enter this code on parent device.",
    pairingHelpParent: "Enter the family device code to pair.",
    createCode: "Generate Code",
    enterCode: "Enter Pairing Code",
    pairNow: "Pair Now",
    paired: "Paired",
    firebaseReady: "Realtime sync (Firebase)",
    firebaseMissing: "Firebase not configured: local demo mode",
    pairingFailed: "Pairing failed",
    pairingManage: "Pairing",
    currentCode: "Current code",
    updateCode: "Enter new code",
    applyCode: "Apply code",
    regenerateCode: "Generate new code",
    pairingUpdated: "Pairing code updated.",
    invalidCode: "Enter a 6-digit code.",
    resetPairing: "Re-pair",
    home: "Home",
    settings: "Settings",
    alerts: "Alerts",
    today: "Today",
    checkinState: "Check-in Status",
    responseWindow: "Response Window",
    mins: "min",
    gpsMode: "GPS Mode",
    gpsOff: "Off",
    gpsWarning: "Warning Only",
    gpsAlways: "Always",
    criticalPhoto: "Send photo on Critical",
    critical: "CRITICAL",
    missedCount: "Consecutive misses",
    sendGreeting: "Send today's greeting video (sim)",
    sendGreetingVideo: "Upload today's greeting video",
    chooseGreetingVideo: "Choose video",
    sendChosenVideo: "Send selected video",
    chosenVideoReady: "A video is selected and ready to send.",
    chooseVideoFirst: "Choose a video first.",
    uploading: "Uploading...",
    videoSent: "Greeting video sent.",
    videoSavedLocal: "Firebase is not configured, so the video was saved only on this device.",
    videoReady: "Today's video ready",
    videoMissing: "No video today (template fallback)",
    playVideo: "Play today's video",
    recordReplyVideo: "Reply with video",
    replyUploading: "Uploading reply...",
    replySent: "Video reply sent.",
    replySavedLocal: "Firebase is not configured, so the reply is saved only on this device.",
    latestReply: "Latest parent video reply",
    latestCriticalPhoto: "Latest critical photo",
    criticalPhotoCountdown: "Sending photo in 3 seconds",
    capturingPhoto: "Capturing photo...",
    cameraPermissionNeeded: "Camera permission is required.",
    uploadFailed: "Video upload failed",
    pushTitle: "Notification settings",
    pushEnabled: "Notifications enabled",
    pushDisabled: "Notifications permission required",
    enablePush: "Enable notifications",
    noVideo: "Fallback to template video if none today",
    parentStandby: "Parent standby",
    frameMode: "Digital frame mode",
    startCheckinNow: "Send greeting",
    checkinInProgress: "Check-in in progress",
    checkinPrompt: "Hi. How are you feeling today?",
    good: "I'm good",
    okay: "Okay",
    uncomfortable: "Uncomfortable",
    needHelp: "Need help",
    thankYou: "Thanks for your response",
    noResponse: "No response",
    criticalNeedConfirm: "3 missed check-ins - action needed",
    callNow: "Call now",
    viewLocation: "View location",
    viewPhoto: "View latest photo",
    locationSent: "Critical location sent",
    locationUnavailable: "Location unavailable",
    history: "Recent history",
    offline: "Offline",
    connected: "Connected",
    battery: "Battery",
    language: "Language",
    colorTheme: "Color theme",
    themeSand: "Sand",
    themeMint: "Mint",
    themeSunset: "Sunset",
    themeSlate: "Slate",
    resetDemo: "Reset data",
    tabDashboard: "Dashboard",
    tabHistory: "History",
    tabSettings: "Settings",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    pending: "Pending",
    responded: "Responded",
    missed: "Missed",
    save: "Save",
    connectedState: "Device status",
    sampleDate: "Tue, February 24, 2026"
  }
};

const defaultState = {
  deviceId: "",
  language: "ko",
  themeKey: "sand",
  role: null,
  paired: false,
  pairCode: "",
  inputCode: "",
  frameModeOnly: false,
  pushPermission: false,
  pushTokenExpo: "",
  pushTokenFcm: "",
  gpsMode: "warning",
  criticalPhoto: false,
  slots: {
    morning: "08:30",
    afternoon: "13:00",
    evening: "20:30"
  },
  responseWindowMin: 30,
  todayDate: "",
  todayStatus: {
    morning: "pending",
    afternoon: "pending",
    evening: "pending"
  },
  consecutiveMissed: 0,
  activeCheckin: null,
  selectedGreetingVideo: null,
  todayVideo: null,
  parentReplies: [],
  lastCriticalPhoto: null,
  lastCriticalLocation: null,
  lastPhotoSentForMissed: 0,
  lastLocationSentForMissed: 0,
  alerts: [],
  history: []
};

const COLOR_THEMES = {
  sand: {
    appBg: "#e9eaed",
    cardBg: "#efe9dc",
    cardBorder: "#d7ccb6",
    accent: "#315b7b",
    accentBorder: "#27465f",
    onAccent: "#f7f8f8"
  },
  mint: {
    appBg: "#e6efec",
    cardBg: "#edf6f2",
    cardBorder: "#b8d6cb",
    accent: "#1f766a",
    accentBorder: "#185e55",
    onAccent: "#f2fbf8"
  },
  sunset: {
    appBg: "#f3ebe6",
    cardBg: "#f8eee8",
    cardBorder: "#e4c5b5",
    accent: "#b6552f",
    accentBorder: "#964424",
    onAccent: "#fff5ef"
  },
  slate: {
    appBg: "#e7ebf2",
    cardBg: "#edf1f8",
    cardBorder: "#c8d1e2",
    accent: "#35507d",
    accentBorder: "#2a4065",
    onAccent: "#f3f6fb"
  }
};

function getDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

function createEmptyTodayStatus() {
  return { morning: "pending", afternoon: "pending", evening: "pending" };
}

function resetForNewDay(prev, todayDate) {
  return {
    ...prev,
    todayDate,
    todayStatus: createEmptyTodayStatus(),
    activeCheckin: null,
    consecutiveMissed: 0,
    todayVideo: null,
    lastPhotoSentForMissed: 0,
    lastLocationSentForMissed: 0
  };
}

function createAlert(level, message, extra = {}) {
  return { at: new Date().toISOString(), type: "alert", level, message, ...extra };
}

function createHistory(slot, result, detail = "") {
  return { at: new Date().toISOString(), type: "history", slot, result, detail };
}

function appendAlert(prev, level, message, extra = {}) {
  return [createAlert(level, message, extra), ...(prev.alerts || [])].slice(0, 100);
}

function appendHistory(prev, slot, result, detail = "") {
  return [createHistory(slot, result, detail), ...(prev.history || [])].slice(0, 100);
}

function parseMinutes(hhmm) {
  const [hh, mm] = hhmm.split(":").map(Number);
  return hh * 60 + mm;
}

function nowMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

function makeRandomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function makeDeviceId() {
  return `dev_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function extractSharedState(state) {
  return {
    gpsMode: state.gpsMode,
    criticalPhoto: state.criticalPhoto,
    slots: state.slots,
    responseWindowMin: state.responseWindowMin,
    todayDate: state.todayDate,
    todayStatus: state.todayStatus,
    consecutiveMissed: state.consecutiveMissed,
    activeCheckin: state.activeCheckin,
    todayVideo: state.todayVideo,
    parentReplies: state.parentReplies,
    lastCriticalPhoto: state.lastCriticalPhoto,
    lastCriticalLocation: state.lastCriticalLocation,
    lastPhotoSentForMissed: state.lastPhotoSentForMissed,
    lastLocationSentForMissed: state.lastLocationSentForMissed,
    alerts: state.alerts,
    history: state.history
  };
}

function pickSharedState(shared = {}) {
  return {
    gpsMode: shared.gpsMode ?? "warning",
    criticalPhoto: !!shared.criticalPhoto,
    slots: shared.slots || { morning: "08:30", afternoon: "13:00", evening: "20:30" },
    responseWindowMin: Number(shared.responseWindowMin || 30),
    todayDate: shared.todayDate || getDateKey(),
    todayStatus: shared.todayStatus || { morning: "pending", afternoon: "pending", evening: "pending" },
    consecutiveMissed: Number(shared.consecutiveMissed || 0),
    activeCheckin: shared.activeCheckin || null,
    todayVideo: shared.todayVideo || null,
    parentReplies: Array.isArray(shared.parentReplies) ? shared.parentReplies : [],
    lastCriticalPhoto: shared.lastCriticalPhoto || null,
    lastCriticalLocation: shared.lastCriticalLocation || null,
    lastPhotoSentForMissed: Number(shared.lastPhotoSentForMissed || 0),
    lastLocationSentForMissed: Number(shared.lastLocationSentForMissed || 0),
    alerts: Array.isArray(shared.alerts) ? shared.alerts : [],
    history: Array.isArray(shared.history) ? shared.history : []
  };
}

function cardStyle(status) {
  if (status === "responded") return styles.stateOk;
  if (status === "missed") return styles.stateMissed;
  return styles.statePending;
}

async function requestNotificationPermission() {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return !!requested.granted;
}

const KEEP_AWAKE_TAG = "anbucall-always-on";

function getKeepAwakeModule() {
  try {
    return require("expo-keep-awake");
  } catch {
    try {
      return require("expo/node_modules/expo-keep-awake");
    } catch {
      return null;
    }
  }
}
const KEEP_AWAKE = getKeepAwakeModule();

export default function App() {
  const [state, setState] = useState(defaultState);
  const t = STRINGS[state.language];
  const theme = COLOR_THEMES[state.themeKey] || COLOR_THEMES.sand;
  const [tab, setTab] = useState("dashboard");
  const [saving, setSaving] = useState(false);
  const [pairingError, setPairingError] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingReply, setUploadingReply] = useState(false);
  const [criticalCapture, setCriticalCapture] = useState({ active: false, countdown: 3, isCapturing: false });
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const ignorePushRef = useRef(false);
  const deviceIdRef = useRef("");
  const lastMissedRef = useRef(0);
  const lastCheckinNotifiedRef = useRef("");
  const cameraRef = useRef(null);

  useEffect(() => {
    if (!KEEP_AWAKE?.activateKeepAwakeAsync || !KEEP_AWAKE?.deactivateKeepAwake) return;
    if (state.frameModeOnly) {
      KEEP_AWAKE.activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    } else {
      KEEP_AWAKE.deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    }
    return () => {
      KEEP_AWAKE.deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [state.frameModeOnly]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const initial = { ...defaultState, todayDate: getDateKey(), deviceId: makeDeviceId() };
          deviceIdRef.current = initial.deviceId;
          setState(initial);
          return;
        }
        const parsed = JSON.parse(raw);
        const todayDate = getDateKey();
        if (!parsed.deviceId) parsed.deviceId = makeDeviceId();
        deviceIdRef.current = parsed.deviceId;
        if (parsed.todayDate !== todayDate) {
          Object.assign(parsed, resetForNewDay({ ...defaultState, ...parsed }, todayDate));
        }
        setState({ ...defaultState, ...parsed });
      } catch {
        const initial = { ...defaultState, todayDate: getDateKey(), deviceId: makeDeviceId() };
        deviceIdRef.current = initial.deviceId;
        setState(initial);
      }
    })();
  }, []);

  useEffect(() => {
    if (!state.todayDate) return;
    (async () => {
      setSaving(true);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaving(false);
    })();
  }, [state]);

  useEffect(() => {
    if (!firebaseReady || !state.paired || !state.pairCode) return;
    const unsubscribe = subscribePairSession(state.pairCode, (remote) => {
      if (!remote || !remote.sharedState) return;
      if (remote.updatedBy === deviceIdRef.current) return;
      ignorePushRef.current = true;
      setState((prev) => ({
        ...prev,
        ...pickSharedState(remote.sharedState)
      }));
    });
    return () => unsubscribe();
  }, [state.paired, state.pairCode]);

  useEffect(() => {
    if (!firebaseReady || !state.paired || !state.pairCode || !state.todayDate) return;
    if (ignorePushRef.current) {
      ignorePushRef.current = false;
      return;
    }
    pushSharedState(state.pairCode, deviceIdRef.current, extractSharedState(state)).catch(() => {});
  }, [
    state.gpsMode,
    state.criticalPhoto,
    state.slots,
    state.responseWindowMin,
    state.todayDate,
    state.todayStatus,
    state.consecutiveMissed,
    state.activeCheckin,
    state.todayVideo,
    state.parentReplies,
    state.lastCriticalPhoto,
    state.lastCriticalLocation,
    state.lastPhotoSentForMissed,
    state.lastLocationSentForMissed,
    state.alerts,
    state.history,
    state.paired,
    state.pairCode
  ]);

  useEffect(() => {
    if (state.role !== "child" || !state.paired) return;
    const current = state.consecutiveMissed;
    if (current < lastMissedRef.current) {
      lastMissedRef.current = current;
      return;
    }
    if (current === lastMissedRef.current) return;
    lastMissedRef.current = current;
    const body = current >= 3 ? t.criticalNeedConfirm : `${t.noResponse} (${current})`;
    Notifications.scheduleNotificationAsync({
      content: {
        title: t.critical,
        body
      },
      trigger: null
    }).catch(() => {});
  }, [state.consecutiveMissed, state.role, state.paired, t.critical, t.criticalNeedConfirm, t.noResponse]);

  useEffect(() => {
    if (!state.pushPermission || state.role !== "parent" || !state.activeCheckin) return;
    const id = `${state.activeCheckin.slot}:${state.activeCheckin.startedAt || ""}`;
    if (!id || id === lastCheckinNotifiedRef.current) return;
    lastCheckinNotifiedRef.current = id;
    Notifications.scheduleNotificationAsync({
      content: {
        title: t.checkinInProgress,
        body: `${t[state.activeCheckin.slot]} · ${t.checkinPrompt}`
      },
      trigger: null
    }).catch(() => {});
  }, [state.pushPermission, state.role, state.activeCheckin, t]);

  useEffect(() => {
    if (!firebaseReady || !state.paired || !state.pairCode || !state.pushPermission) return;
    if (state.pushTokenExpo) {
      savePushToken({
        pairCode: state.pairCode,
        role: state.role,
        token: state.pushTokenExpo,
        tokenType: "expo",
        deviceId: deviceIdRef.current
      }).catch(() => {});
    }
    if (state.pushTokenFcm) {
      savePushToken({
        pairCode: state.pairCode,
        role: state.role,
        token: state.pushTokenFcm,
        tokenType: "fcm",
        deviceId: deviceIdRef.current
      }).catch(() => {});
    }
  }, [state.paired, state.pairCode, state.pushPermission, state.pushTokenExpo, state.pushTokenFcm, state.role]);

  useEffect(() => {
    const shouldSendLocation =
      state.role === "parent" &&
      state.paired &&
      state.consecutiveMissed >= 3 &&
      state.gpsMode !== "off" &&
      state.lastLocationSentForMissed < state.consecutiveMissed;
    if (!shouldSendLocation) return;

    (async () => {
      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (!perm.granted) return;
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });
        setState((prev) => ({
          ...prev,
          lastCriticalLocation: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            at: new Date().toISOString()
          },
          lastLocationSentForMissed: prev.consecutiveMissed,
          alerts: appendAlert(prev, "info", t.locationSent)
        }));
      } catch {
        // ignore location failures in MVP
      }
    })();
  }, [state.role, state.paired, state.consecutiveMissed, state.gpsMode, state.lastLocationSentForMissed, t.locationSent]);

  useEffect(() => {
    const shouldCapture =
      state.role === "parent" &&
      state.paired &&
      state.consecutiveMissed >= 3 &&
      state.criticalPhoto &&
      state.lastPhotoSentForMissed < state.consecutiveMissed &&
      !criticalCapture.active;
    if (!shouldCapture) return;
    (async () => {
      if (!cameraPermission?.granted) {
        const asked = await requestCameraPermission();
        if (!asked.granted) return;
      }
      setCriticalCapture({ active: true, countdown: 3, isCapturing: false });
    })();
  }, [
    state.role,
    state.paired,
    state.consecutiveMissed,
    state.criticalPhoto,
    state.lastPhotoSentForMissed,
    criticalCapture.active,
    cameraPermission,
    requestCameraPermission
  ]);

  useEffect(() => {
    if (!criticalCapture.active || criticalCapture.isCapturing) return;
    if (criticalCapture.countdown <= 0) return;
    const timer = setTimeout(() => {
      setCriticalCapture((prev) => ({ ...prev, countdown: prev.countdown - 1 }));
    }, 1000);
    return () => clearTimeout(timer);
  }, [criticalCapture]);

  useEffect(() => {
    if (!criticalCapture.active || criticalCapture.countdown > 0 || criticalCapture.isCapturing) return;
    (async () => {
      try {
        setCriticalCapture((prev) => ({ ...prev, isCapturing: true }));
        const shot = await cameraRef.current?.takePictureAsync({ quality: 0.6, skipProcessing: true });
        if (!shot?.uri) throw new Error("capture_failed");
        let url = shot.uri;
        let path = "";
        if (firebaseReady && state.pairCode) {
          const uploaded = await uploadCriticalPhoto({
            pairCode: state.pairCode,
            deviceId: deviceIdRef.current,
            uri: shot.uri
          });
          if (uploaded.ok) {
            url = uploaded.downloadUrl;
            path = uploaded.path;
          }
        }
        setState((prev) => ({
          ...prev,
          lastCriticalPhoto: { url, path, at: new Date().toISOString() },
          lastPhotoSentForMissed: prev.consecutiveMissed,
          alerts: appendAlert(prev, "critical", t.latestCriticalPhoto)
        }));
      } catch {
        // ignore failure and allow retry on next critical increment
      } finally {
        setCriticalCapture({ active: false, countdown: 3, isCapturing: false });
      }
    })();
  }, [criticalCapture, state.pairCode, t.latestCriticalPhoto]);

  useEffect(() => {
    const timer = setInterval(() => {
      setState((prev) => {
        if (!prev.paired) return prev;
        const today = getDateKey();
        let next = { ...prev };
        if (next.todayDate !== today) {
          next = resetForNewDay(next, today);
        }

        // Auto check-in engine runs only on parent device.
        if (next.role !== "parent") {
          return next;
        }
        // Frame-only mode: keep the digital frame view without active check-ins.
        if (next.frameModeOnly) {
          if (next.activeCheckin) next.activeCheckin = null;
          return next;
        }

        if (next.activeCheckin) {
          const end = new Date(next.activeCheckin.expiresAt).getTime();
          if (Date.now() > end && next.todayStatus[next.activeCheckin.slot] === "pending") {
            next = markMissed(next, next.activeCheckin.slot);
            next.activeCheckin = null;
          }
        }

        if (next.activeCheckin) return next;
        const currentMin = nowMinutes();
        for (const slot of SLOT_KEYS) {
          const slotMin = parseMinutes(next.slots[slot]);
          if (currentMin >= slotMin && next.todayStatus[slot] === "pending") {
            const expiresAt = new Date(Date.now() + next.responseWindowMin * 60 * 1000).toISOString();
            next.activeCheckin = { slot, startedAt: new Date().toISOString(), expiresAt };
            return next;
          }
        }
        return next;
      });
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const onEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert(t.pushDisabled);
      return;
    }
    let expoToken = "";
    let fcmToken = "";
    try {
      const pushed = await Notifications.getExpoPushTokenAsync();
      expoToken = pushed.data || "";
    } catch {
      expoToken = "";
    }
    try {
      const nativeToken = await Notifications.getDevicePushTokenAsync();
      if (Platform.OS === "android") fcmToken = String(nativeToken.data || "");
    } catch {
      fcmToken = "";
    }
    setState((prev) => ({ ...prev, pushPermission: true, pushTokenExpo: expoToken, pushTokenFcm: fcmToken }));
  };

  const onUploadVideo = async () => {
    if (state.role !== "child") return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("미디어 접근 권한이 필요합니다.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    const pickedUri = result.assets[0].uri;
    setState((prev) => ({
      ...prev,
      selectedGreetingVideo: { uri: pickedUri, pickedAt: new Date().toISOString() }
    }));
    Alert.alert(t.chosenVideoReady);
  };

  const onSendVideo = async () => {
    if (state.role !== "child") return;
    const pickedUri = state.selectedGreetingVideo?.uri;
    if (!pickedUri) {
      Alert.alert(t.chooseVideoFirst);
      return;
    }
    if (!firebaseReady || !state.pairCode) {
      const localVideo = { url: pickedUri, createdAt: new Date().toISOString(), by: "child", localOnly: true };
      setState((prev) => ({
        ...prev,
        todayVideo: localVideo,
        selectedGreetingVideo: null
      }));
      Alert.alert(t.videoSavedLocal);
      return;
    }
    setUploadingVideo(true);
    try {
      const upload = await uploadGreetingVideo({
        pairCode: state.pairCode,
        deviceId: deviceIdRef.current,
        role: state.role,
        uri: pickedUri
      });
      if (!upload.ok) throw new Error(upload.reason || "upload_failed");
      const sentVideo = {
        url: upload.downloadUrl,
        path: upload.path,
        createdAt: new Date().toISOString(),
        by: "child"
      };
      setState((prev) => ({
        ...prev,
        todayVideo: sentVideo,
        alerts: appendAlert(prev, "info", t.sendGreetingVideo),
        selectedGreetingVideo: null
      }));
      Alert.alert(t.videoSent);
    } catch {
      Alert.alert(t.uploadFailed);
    } finally {
      setUploadingVideo(false);
    }
  };

  const onRecordParentReply = async () => {
    if (state.role !== "parent") return;
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t.cameraPermissionNeeded);
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7,
      videoMaxDuration: 20
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    const sourceUri = result.assets[0].uri;
    setUploadingReply(true);
    try {
      let videoUrl = sourceUri;
      let path = "";
      let uploadedRemotely = false;
      if (firebaseReady && state.pairCode) {
        const upload = await uploadGreetingVideo({
          pairCode: state.pairCode,
          deviceId: deviceIdRef.current,
          role: "parent_reply",
          uri: sourceUri
        });
        if (!upload.ok) throw new Error(upload.reason || "upload_failed");
        videoUrl = upload.downloadUrl;
        path = upload.path;
        uploadedRemotely = true;
      }
      setState((prev) => {
        const reply = {
          url: videoUrl,
          path,
          createdAt: new Date().toISOString(),
          by: "parent"
        };
        const next = {
          ...prev,
          parentReplies: [reply, ...(prev.parentReplies || [])].slice(0, 30)
        };
        if (prev.activeCheckin) {
          const slot = prev.activeCheckin.slot;
          next.todayStatus = { ...prev.todayStatus, [slot]: "responded" };
          next.consecutiveMissed = 0;
          next.activeCheckin = null;
          next.history = appendHistory(prev, slot, "responded", t.recordReplyVideo);
        }
        return next;
      });
      Alert.alert(uploadedRemotely ? t.replySent : t.replySavedLocal);
    } catch {
      Alert.alert(t.uploadFailed);
    } finally {
      setUploadingReply(false);
    }
  };

  const onApplyPairCode = async () => {
    const nextCode = state.inputCode.trim();
    if (!/^\d{6}$/.test(nextCode)) {
      Alert.alert(t.invalidCode);
      return;
    }
    if (firebaseReady) {
      const result =
        state.role === "child"
          ? await replacePairSession({
              previousPairCode: state.pairCode,
              nextPairCode: nextCode,
              deviceId: deviceIdRef.current
            })
          : await joinPairSession(nextCode, deviceIdRef.current);
      if (!result.ok) {
        Alert.alert(t.pairingFailed);
        return;
      }
    }
    setPairingError("");
    setState((prev) => ({ ...prev, pairCode: nextCode, inputCode: "" }));
    Alert.alert(t.pairingUpdated);
  };

  const onRegeneratePairCode = async () => {
    if (state.role !== "child") return;
    const nextCode = makeRandomCode();
    if (firebaseReady) {
      const result = await replacePairSession({
        previousPairCode: state.pairCode,
        nextPairCode: nextCode,
        deviceId: deviceIdRef.current
      });
      if (!result.ok) {
        Alert.alert(t.pairingFailed);
        return;
      }
    }
    setPairingError("");
    setState((prev) => ({ ...prev, pairCode: nextCode }));
    Alert.alert(t.pairingUpdated);
  };

  const onResetPairing = () => {
    setPairingError("");
    setState((prev) => ({ ...prev, paired: false, inputCode: "", frameModeOnly: false }));
    setTab("dashboard");
  };

  const onSwitchRole = (nextRole) => {
    if (!nextRole || nextRole === state.role) return;
    setPairingError("");
    setTab("dashboard");
    setState((prev) => ({
      ...prev,
      role: nextRole,
      paired: false,
      pairCode: "",
      inputCode: "",
      frameModeOnly: false,
      selectedGreetingVideo: null
    }));
  };

  const onLaunchFrameMode = () => {
    setPairingError("");
    setTab("dashboard");
    setState((prev) => ({
      ...prev,
      role: "parent",
      paired: true,
      frameModeOnly: true
    }));
  };

  if (!state.role) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.appBg }]}>
        <StatusBar style="dark" />
        <View style={styles.container}>
          <Text style={styles.brand}>{t.appName}</Text>
          <Text style={styles.title}>{t.onboardingTitle}</Text>
          <Text style={styles.label}>{t.chooseLanguage}</Text>
          <View style={styles.segment}>
            {["ko", "en"].map((lang) => (
              <Pressable
                key={lang}
                onPress={() => setState((prev) => ({ ...prev, language: lang }))}
                style={[styles.segmentBtn, state.language === lang && { backgroundColor: theme.accent }]}
              >
                <Text style={[styles.segmentText, state.language === lang && { color: theme.onAccent }]}>
                  {lang === "ko" ? "한국어" : "English"}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            style={[styles.primaryBtn, { backgroundColor: theme.accent, borderColor: theme.accentBorder }]}
            onPress={() => setState((prev) => ({ ...prev, role: "child" }))}
          >
            <Text style={styles.primaryText}>{t.roleChild}</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryBtn, styles.secondaryBtn]}
            onPress={() => setState((prev) => ({ ...prev, role: "parent" }))}
          >
            <Text style={[styles.primaryText, styles.secondaryText]}>{t.roleParent}</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryBtn, styles.secondaryBtn]}
            onPress={() => setState((prev) => ({ ...prev, role: "parent", paired: true, frameModeOnly: true }))}
          >
            <Text style={[styles.primaryText, styles.secondaryText]}>{t.launchFrameMode}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!state.paired) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.appBg }]}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.brand}>{t.appName}</Text>
          <Text style={styles.title}>{t.pairingTitle}</Text>
          {state.role === "child" ? (
            <>
              <Text style={styles.help}>{t.pairingHelpChild}</Text>
              <View style={[styles.codeBox, { borderColor: theme.accent }]}>
                <Text style={styles.codeText}>{state.pairCode || "------"}</Text>
              </View>
              <Pressable
                style={[styles.primaryBtn, { backgroundColor: theme.accent, borderColor: theme.accentBorder }]}
                onPress={async () => {
                  const code = makeRandomCode();
                  if (firebaseReady) {
                    const result = await replacePairSession({
                      previousPairCode: state.pairCode,
                      nextPairCode: code,
                      deviceId: deviceIdRef.current
                    });
                    if (!result.ok) {
                      setPairingError(t.pairingFailed);
                      return;
                    }
                  }
                  setPairingError("");
                  setState((prev) => ({ ...prev, pairCode: code }));
                }}
              >
                <Text style={styles.primaryText}>{t.createCode}</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.help}>{t.pairingHelpParent}</Text>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={state.inputCode}
                onChangeText={(text) => setState((prev) => ({ ...prev, inputCode: text.replace(/[^0-9]/g, "") }))}
                placeholder={t.enterCode}
                placeholderTextColor="#8f8f8f"
                maxLength={6}
              />
            </>
          )}
          <Pressable
            style={[styles.primaryBtn, { backgroundColor: theme.accent, borderColor: theme.accentBorder }]}
            onPress={async () => {
              if (state.role === "child") {
                const ok = !!state.pairCode;
                setState((prev) => ({ ...prev, paired: ok }));
                return;
              }
              if (state.inputCode.length !== 6) return;
              if (firebaseReady) {
                const result = await joinPairSession(state.inputCode, deviceIdRef.current);
                if (!result.ok) {
                  setPairingError(t.pairingFailed);
                  return;
                }
              }
              setPairingError("");
              setState((prev) => ({ ...prev, pairCode: prev.inputCode, paired: true }));
            }}
          >
            <Text style={styles.primaryText}>{t.pairNow}</Text>
          </Pressable>
          <Text style={styles.syncText}>{firebaseReady ? t.firebaseReady : t.firebaseMissing}</Text>
          {pairingError ? <Text style={styles.errorText}>{pairingError}</Text> : null}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.appBg }]}>
      <StatusBar style="dark" />
      <View style={styles.mainWrap}>
        <View style={[styles.header, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <Text style={styles.brand}>{t.appName}</Text>
          <Text style={styles.headerSub}>
            {state.role === "child" ? t.roleChild : t.roleParent} · {t.paired}
          </Text>
        </View>

        <View style={styles.tabs}>
          {[
            { key: "dashboard", label: t.tabDashboard },
            { key: "history", label: t.tabHistory },
            { key: "settings", label: t.tabSettings }
          ].map((x) => (
            <Pressable
              key={x.key}
              onPress={() => setTab(x.key)}
              style={[styles.tab, tab === x.key && { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.tabText, tab === x.key && { color: theme.onAccent }]}>{x.label}</Text>
            </Pressable>
          ))}
        </View>

        <ScrollView style={styles.scroll}>
          {tab === "dashboard" && (
            <>
              {state.role === "parent" ? (
                <ParentDashboard
                  state={state}
                  setState={setState}
                  t={t}
                  theme={theme}
                  onRecordParentReply={onRecordParentReply}
                  uploadingReply={uploadingReply}
                />
              ) : (
                <ChildDashboard
                  state={state}
                  setState={setState}
                  t={t}
                  theme={theme}
                  onUploadVideo={onUploadVideo}
                  onSendVideo={onSendVideo}
                  uploadingVideo={uploadingVideo}
                />
              )}
            </>
          )}
          {tab === "history" && <HistoryView state={state} t={t} theme={theme} />}
          {tab === "settings" && (
            <SettingsView
              state={state}
              setState={setState}
              t={t}
              theme={theme}
              onEnableNotifications={onEnableNotifications}
              onApplyPairCode={onApplyPairCode}
              onRegeneratePairCode={onRegeneratePairCode}
              onResetPairing={onResetPairing}
              onSwitchRole={onSwitchRole}
              onLaunchFrameMode={onLaunchFrameMode}
            />
          )}
        </ScrollView>
      </View>
      {criticalCapture.active ? (
        <View style={styles.captureOverlay}>
          <CameraView ref={cameraRef} style={styles.captureCamera} facing="front" />
          <View style={styles.captureMask}>
            <Text style={styles.captureText}>
              {criticalCapture.isCapturing
                ? t.capturingPhoto
                : `${t.criticalPhotoCountdown} (${Math.max(criticalCapture.countdown, 0)})`}
            </Text>
          </View>
        </View>
      ) : null}
      {saving ? <Text style={styles.saving}>...</Text> : null}
    </SafeAreaView>
  );
}

function ParentDashboard({ state, setState, t, theme, onRecordParentReply, uploadingReply }) {
  const now = new Date();
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const answer = (label) => {
    setState((prev) => {
      if (!prev.activeCheckin) return prev;
      const slot = prev.activeCheckin.slot;
      const next = { ...prev };
      next.todayStatus = { ...prev.todayStatus, [slot]: "responded" };
      next.consecutiveMissed = 0;
      next.activeCheckin = null;
      next.history = appendHistory(prev, slot, "responded", label);
      return next;
    });
  };

  return (
    <View style={styles.sectionWrap}>
      <View style={[styles.frameCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
        <Text style={styles.bigClock}>{clock}</Text>
        <Text style={styles.dateText}>{t.sampleDate}</Text>
        <View style={styles.heroPhoto} />
        <Text style={styles.frameLabel}>{t.frameMode}</Text>
        <Text style={styles.deviceStatus}>
          {t.connectedState}: {t.connected} · {t.battery} 84%
        </Text>
        <View style={styles.statusPills}>
          <Text style={styles.statusPill}>o {t.morning} 09:00</Text>
          <Text style={styles.statusPill}>o {t.evening} 19:00</Text>
        </View>
        <Text style={styles.videoStateText}>{state.todayVideo?.url ? t.videoReady : t.videoMissing}</Text>
        <Pressable
          style={[styles.primaryBtn, styles.secondaryBtn, { borderColor: theme.cardBorder }]}
          onPress={() =>
            setState((prev) => ({
              ...prev,
              frameModeOnly: !prev.frameModeOnly,
              activeCheckin: prev.frameModeOnly ? prev.activeCheckin : null
            }))
          }
        >
          <Text style={[styles.primaryText, styles.secondaryText]}>
            {state.frameModeOnly ? t.exitFrameMode : t.launchFrameMode}
          </Text>
        </Pressable>
      </View>

      {state.frameModeOnly ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.frameModeOnly}</Text>
          <Text style={styles.hint}>{t.frameModeOnlyHint}</Text>
        </View>
      ) : state.activeCheckin ? (
        <View style={styles.checkinCard}>
          <Text style={styles.checkinBadge}>{t.checkinInProgress}</Text>
          {state.todayVideo?.url ? (
            <Video
              source={{ uri: state.todayVideo.url }}
              style={styles.videoPlayer}
              useNativeControls
              resizeMode="cover"
              shouldPlay
              isLooping={false}
            />
          ) : null}
          <Text style={styles.prompt}>{t.checkinPrompt}</Text>
          <View style={styles.answerGrid}>
            <AnswerButton text={t.good} tone="good" onPress={() => answer(t.good)} />
            <AnswerButton text={t.okay} tone="okay" onPress={() => answer(t.okay)} />
            <AnswerButton text={t.uncomfortable} tone="bad" onPress={() => answer(t.uncomfortable)} />
            <AnswerButton text={t.needHelp} tone="help" onPress={() => answer(t.needHelp)} />
          </View>
          <Pressable style={styles.replyBtn} onPress={onRecordParentReply}>
            <Text style={styles.replyBtnText}>{uploadingReply ? t.replyUploading : t.recordReplyVideo}</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          style={[styles.primaryBtn, { backgroundColor: theme.accent, borderColor: theme.accentBorder }]}
          onPress={() =>
            setState((prev) => startCheckin(prev, getFirstPendingSlot(prev.todayStatus) || "morning"))
          }
        >
          <Text style={styles.primaryText}>{t.startCheckinNow}</Text>
        </Pressable>
      )}
    </View>
  );
}

function ChildDashboard({ state, setState, t, theme, onUploadVideo, onSendVideo, uploadingVideo }) {
  return (
    <View style={styles.sectionWrap}>
      {state.consecutiveMissed >= 3 ? (
        <View style={styles.criticalCard}>
          <Text style={styles.criticalTitle}>{t.critical}</Text>
          <Text style={styles.criticalBody}>{t.criticalNeedConfirm}</Text>
          <Text style={styles.locationText}>
            {state.lastCriticalLocation
              ? `${t.viewLocation}: ${state.lastCriticalLocation.lat.toFixed(5)}, ${state.lastCriticalLocation.lng.toFixed(5)}`
              : t.locationUnavailable}
          </Text>
          <View style={styles.actionRow}>
            <MiniButton text={t.callNow} tone="call" />
            <MiniButton text={t.viewLocation} tone="location" />
            <MiniButton text={t.viewPhoto} tone="photo" />
          </View>
          {state.lastCriticalPhoto?.url ? <Image source={{ uri: state.lastCriticalPhoto.url }} style={styles.criticalPhoto} /> : null}
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.today} · {t.checkinState}</Text>
        {SLOT_KEYS.map((slot) => (
          <View key={slot} style={styles.rowBetween}>
            <Text style={styles.slotLabel}>{t[slot]}</Text>
            <Text style={[styles.stateChip, cardStyle(state.todayStatus[slot])]}>
              {t[state.todayStatus[slot]]}
            </Text>
          </View>
        ))}
        <Text style={styles.missedText}>
          {t.missedCount}: {state.consecutiveMissed}
        </Text>
      </View>

      <Pressable style={[styles.primaryBtn, { backgroundColor: theme.accent, borderColor: theme.accentBorder }]} onPress={onUploadVideo}>
        <Text style={styles.primaryText}>{t.chooseGreetingVideo}</Text>
      </Pressable>
      <Pressable
        style={[
          styles.primaryBtn,
          { backgroundColor: theme.accent, borderColor: theme.accentBorder },
          !state.selectedGreetingVideo && styles.primaryBtnDisabled
        ]}
        onPress={onSendVideo}
        disabled={!state.selectedGreetingVideo || uploadingVideo}
      >
        <Text style={styles.primaryText}>{uploadingVideo ? t.uploading : t.sendChosenVideo}</Text>
      </Pressable>
      {state.selectedGreetingVideo?.uri ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.chosenVideoReady}</Text>
          <Video
            source={{ uri: state.selectedGreetingVideo.uri }}
            style={styles.videoPreview}
            useNativeControls
            resizeMode="cover"
          />
        </View>
      ) : null}
      {state.todayVideo?.url ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.videoReady}</Text>
          <Video source={{ uri: state.todayVideo.url }} style={styles.videoPreview} useNativeControls resizeMode="cover" />
        </View>
      ) : null}
      {state.parentReplies?.[0]?.url ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.latestReply}</Text>
          <Video source={{ uri: state.parentReplies[0].url }} style={styles.videoPreview} useNativeControls resizeMode="cover" />
        </View>
      ) : null}
      <Text style={styles.hint}>{t.noVideo}</Text>
    </View>
  );
}

function SettingsView({
  state,
  setState,
  t,
  theme,
  onEnableNotifications,
  onApplyPairCode,
  onRegeneratePairCode,
  onResetPairing,
  onSwitchRole,
  onLaunchFrameMode
}) {
  const themeOptions = [
    { key: "sand", label: t.themeSand },
    { key: "mint", label: t.themeMint },
    { key: "sunset", label: t.themeSunset },
    { key: "slate", label: t.themeSlate }
  ];

  return (
    <View style={styles.sectionWrap}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.switchRole}</Text>
        <View style={styles.segment}>
          {[
            { key: "child", label: t.roleChild },
            { key: "parent", label: t.roleParent }
          ].map((x) => (
            <Pressable
              key={x.key}
              onPress={() => onSwitchRole(x.key)}
              style={[styles.segmentBtn, state.role === x.key && { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.segmentText, state.role === x.key && { color: theme.onAccent }]}>{x.label}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={[styles.primaryBtn, styles.secondaryBtn]} onPress={onLaunchFrameMode}>
          <Text style={[styles.primaryText, styles.secondaryText]}>{t.launchFrameMode}</Text>
        </Pressable>
      </View>

      {state.role ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.pairingManage}</Text>
          <Text style={styles.hint}>
            {t.currentCode}: {state.pairCode || "------"}
          </Text>
          <TextInput
            style={[styles.input, { marginTop: 10 }]}
            keyboardType="number-pad"
            value={state.inputCode}
            onChangeText={(text) => setState((prev) => ({ ...prev, inputCode: text.replace(/[^0-9]/g, "") }))}
            placeholder={t.updateCode}
            placeholderTextColor="#8f8f8f"
            maxLength={6}
          />
          <Pressable
            style={[styles.primaryBtn, { marginTop: 10, backgroundColor: theme.accent, borderColor: theme.accentBorder }]}
            onPress={onApplyPairCode}
          >
            <Text style={styles.primaryText}>{t.applyCode}</Text>
          </Pressable>
          {state.role === "child" ? (
            <Pressable style={[styles.primaryBtn, styles.secondaryBtn]} onPress={onRegeneratePairCode}>
              <Text style={[styles.primaryText, styles.secondaryText]}>{t.regenerateCode}</Text>
            </Pressable>
          ) : null}
          <Pressable style={[styles.primaryBtn, styles.secondaryBtn]} onPress={onResetPairing}>
            <Text style={[styles.primaryText, styles.secondaryText]}>{t.resetPairing}</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.language}</Text>
        <View style={styles.segment}>
          {["ko", "en"].map((lang) => (
            <Pressable
              key={lang}
              onPress={() => setState((prev) => ({ ...prev, language: lang }))}
              style={[styles.segmentBtn, state.language === lang && { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.segmentText, state.language === lang && { color: theme.onAccent }]}>
                {lang === "ko" ? "한국어" : "English"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.colorTheme}</Text>
        <View style={styles.segment}>
          {themeOptions.map((x) => (
            <Pressable
              key={x.key}
              onPress={() => setState((prev) => ({ ...prev, themeKey: x.key }))}
              style={[styles.segmentBtn, state.themeKey === x.key && { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.segmentText, state.themeKey === x.key && { color: theme.onAccent }]}>{x.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>{t.pushTitle}</Text>
          <Text style={styles.hint}>{state.pushPermission ? t.pushEnabled : t.pushDisabled}</Text>
        </View>
        <Pressable
          style={[styles.primaryBtn, { marginTop: 0, backgroundColor: theme.accent, borderColor: theme.accentBorder }]}
          onPress={onEnableNotifications}
        >
          <Text style={styles.primaryText}>{t.enablePush}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>{t.frameModeOnly}</Text>
          <Switch
            value={!!state.frameModeOnly}
            onValueChange={(v) => setState((prev) => ({ ...prev, frameModeOnly: v, role: "parent", paired: true }))}
          />
        </View>
        <Text style={styles.hint}>{t.frameModeOnlyHint}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.gpsMode}</Text>
        {[
          { key: "off", label: t.gpsOff },
          { key: "warning", label: t.gpsWarning },
          { key: "always", label: t.gpsAlways }
        ].map((x) => (
          <Pressable
            key={x.key}
            onPress={() => setState((prev) => ({ ...prev, gpsMode: x.key }))}
            style={[styles.option, state.gpsMode === x.key && styles.optionActive]}
          >
            <Text style={[styles.optionText, state.gpsMode === x.key && styles.optionTextActive]}>{x.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>{t.criticalPhoto}</Text>
          <Switch value={state.criticalPhoto} onValueChange={(v) => setState((prev) => ({ ...prev, criticalPhoto: v }))} />
        </View>
      </View>

      <Pressable
        style={[styles.primaryBtn, styles.secondaryBtn]}
        onPress={() =>
          setState((prev) => ({
            ...defaultState,
            todayDate: getDateKey(),
            deviceId: prev.deviceId || makeDeviceId(),
            language: prev.language,
            themeKey: prev.themeKey
          }))
        }
      >
        <Text style={[styles.primaryText, styles.secondaryText]}>{t.resetDemo}</Text>
      </Pressable>
    </View>
  );
}

function HistoryView({ state, t, theme }) {
  const rows = [...(state.history || []), ...(state.alerts || [])]
    .map((x) => {
      if (x.type === "alert" || x.level) return { ...x, result: "alert" };
      return { ...x, result: x.result || "responded" };
    })
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return (
    <View style={styles.sectionWrap}>
      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
        <Text style={styles.cardTitle}>{t.history}</Text>
        {rows.length === 0 ? (
          <Text style={styles.hint}>-</Text>
        ) : (
          rows.slice(0, 30).map((x, idx) => (
            <View key={`${x.at}-${idx}`} style={styles.historyRow}>
              <Text style={styles.historyTime}>{new Date(x.at).toLocaleString()}</Text>
              <Text style={styles.historyBody}>
                {x.result === "alert"
                  ? `[${String(x.level || "info").toUpperCase()}] ${x.message || ""}`
                  : `${t[x.slot]} · ${t[x.result]} ${x.detail ? `· ${x.detail}` : ""}`}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function AnswerButton({ text, onPress, tone }) {
  const toneStyle =
    tone === "good"
      ? styles.answerBtnGood
      : tone === "okay"
        ? styles.answerBtnOkay
        : tone === "bad"
          ? styles.answerBtnBad
          : styles.answerBtnHelp;
  return (
    <Pressable onPress={onPress} style={[styles.answerBtn, toneStyle]}>
      <Text style={styles.answerText}>{text}</Text>
    </Pressable>
  );
}

function MiniButton({ text, tone }) {
  const toneStyle =
    tone === "call"
      ? styles.miniBtnCall
      : tone === "location"
        ? styles.miniBtnLocation
        : styles.miniBtnPhoto;
  return (
    <Pressable style={[styles.miniBtn, toneStyle]}>
      <Text style={styles.miniText}>{text}</Text>
    </Pressable>
  );
}

function startCheckin(prev, slot) {
  const expiresAt = new Date(Date.now() + prev.responseWindowMin * 60 * 1000).toISOString();
  return { ...prev, activeCheckin: { slot, startedAt: new Date().toISOString(), expiresAt } };
}

function getFirstPendingSlot(status) {
  return SLOT_KEYS.find((slot) => status[slot] === "pending");
}

function markMissed(prev, slot) {
  const missed = prev.consecutiveMissed + 1;
  const tr = STRINGS[prev.language] || STRINGS.en;
  const next = { ...prev };
  next.todayStatus = { ...prev.todayStatus, [slot]: "missed" };
  next.consecutiveMissed = missed;
  next.history = appendHistory(prev, slot, "missed");
  const message = missed >= 3 ? tr.criticalNeedConfirm : `${tr.noResponse} (${missed})`;
  next.alerts = appendAlert(prev, missed >= 3 ? "critical" : "warning", message);
  return next;
}

const SOFT_SHADOW = {
  shadowColor: "#1d252d",
  shadowOpacity: 0.14,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3
};

const CARD_SHADOW = {
  shadowColor: "#1a2430",
  shadowOpacity: 0.16,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 4
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#e9eaed" },
  container: { flexGrow: 1, padding: 22, justifyContent: "center", gap: 12 },
  mainWrap: { flex: 1, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8 },
  header: {
    ...CARD_SHADOW,
    marginBottom: 10,
    backgroundColor: "#f5efe1",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#d8cfbc",
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  brand: { fontSize: 28, fontWeight: "900", color: "#253844", letterSpacing: -0.4 },
  headerSub: { marginTop: 3, color: "#4b5f6d", fontSize: 14, fontWeight: "700" },
  title: { fontSize: 27, fontWeight: "900", color: "#2a3a45", marginTop: 12, marginBottom: 8 },
  label: { fontSize: 16, color: "#44535f", marginTop: 8, fontWeight: "700" },
  help: { fontSize: 15, color: "#4d5d69", marginBottom: 12 },
  segment: {
    ...SOFT_SHADOW,
    backgroundColor: "#ece2d2",
    borderRadius: 16,
    padding: 4,
    flexDirection: "row",
    marginBottom: 12
  },
  segmentBtn: { flex: 1, borderRadius: 12, paddingVertical: 11, alignItems: "center" },
  segmentBtnActive: { backgroundColor: "#315b7b" },
  segmentText: { color: "#3f4e57", fontWeight: "800" },
  segmentTextActive: { color: "#f7f8fa" },
  primaryBtn: {
    ...SOFT_SHADOW,
    backgroundColor: "#315b7b",
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#27465f"
  },
  primaryText: { color: "#f7f8f8", fontSize: 17, fontWeight: "900", letterSpacing: 0.2 },
  primaryBtnDisabled: { backgroundColor: "#9aa8b7", borderColor: "#8e9ba8" },
  secondaryBtn: { backgroundColor: "#e9decb", borderColor: "#d4c6af" },
  secondaryText: { color: "#364753" },
  codeBox: {
    borderWidth: 2,
    borderColor: "#315b7b",
    borderStyle: "dashed",
    borderRadius: 14,
    paddingVertical: 24,
    marginVertical: 12
  },
  codeText: { textAlign: "center", fontSize: 40, color: "#2a4f6b", fontWeight: "900", letterSpacing: 5 },
  input: {
    borderWidth: 1.4,
    borderColor: "#aeb6bf",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 17,
    backgroundColor: "#fffef8"
  },
  tabs: {
    backgroundColor: "#e5d9c3",
    borderRadius: 16,
    padding: 4,
    flexDirection: "row",
    marginBottom: 10
  },
  tab: { flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  tabActive: { backgroundColor: "#315b7b", ...SOFT_SHADOW },
  tabText: { color: "#53626d", fontWeight: "800" },
  tabTextActive: { color: "#f6f8f8" },
  scroll: { flex: 1 },
  sectionWrap: { gap: 10, paddingBottom: 24 },
  frameCard: { ...CARD_SHADOW, backgroundColor: "#f5efe1", borderRadius: 20, padding: 14, borderWidth: 1, borderColor: "#d8cfbc" },
  bigClock: { fontSize: 52, fontWeight: "900", color: "#2b3740" },
  dateText: { marginTop: 2, color: "#6f7478", fontSize: 13, fontWeight: "700" },
  heroPhoto: { ...SOFT_SHADOW, height: 190, borderRadius: 14, backgroundColor: "#d2c4ab", marginTop: 12, borderWidth: 1, borderColor: "#c3b69f" },
  frameLabel: { marginTop: 10, fontSize: 18, fontWeight: "900", color: "#2f414f" },
  deviceStatus: { marginTop: 4, color: "#5d6b75", fontWeight: "700" },
  statusPills: { marginTop: 10, flexDirection: "row", gap: 8 },
  statusPill: { backgroundColor: "#efe6d6", color: "#53626f", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 99, fontWeight: "800", fontSize: 12 },
  videoStateText: { marginTop: 8, color: "#2f5e45", fontWeight: "800" },
  checkinCard: { ...CARD_SHADOW, backgroundColor: "#f8f2e5", borderRadius: 20, borderWidth: 1, borderColor: "#d6cab5", padding: 14 },
  checkinBadge: { color: "#a74524", fontSize: 14, fontWeight: "900" },
  videoPlayer: { width: "100%", height: 180, borderRadius: 12, marginTop: 10, marginBottom: 6, backgroundColor: "#d8d8d8" },
  prompt: { marginTop: 8, fontSize: 25, lineHeight: 31, color: "#2f3d48", fontWeight: "900" },
  answerGrid: { marginTop: 10, gap: 9 },
  answerBtn: { borderRadius: 12, paddingVertical: 15, paddingHorizontal: 12, borderWidth: 1 },
  answerBtnGood: { backgroundColor: "#70b74b", borderColor: "#5fa23e" },
  answerBtnOkay: { backgroundColor: "#f1bd45", borderColor: "#d7a73f" },
  answerBtnBad: { backgroundColor: "#e95d42", borderColor: "#cd4d36" },
  answerBtnHelp: { backgroundColor: "#da4b2f", borderColor: "#c03f26" },
  answerText: { fontSize: 23, fontWeight: "900", textAlign: "center", color: "#fff" },
  replyBtn: { ...SOFT_SHADOW, marginTop: 10, backgroundColor: "#315b7b", borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  replyBtnText: { color: "#f4f8f7", fontWeight: "800", fontSize: 16 },
  criticalCard: { ...CARD_SHADOW, backgroundColor: "#fff4ef", borderRadius: 18, borderWidth: 1.5, borderColor: "#d65e45", padding: 14 },
  criticalTitle: { color: "#bb3e2a", fontSize: 28, fontWeight: "900" },
  criticalBody: { marginTop: 6, color: "#8a3c2e", fontSize: 18, fontWeight: "800" },
  locationText: { marginTop: 6, color: "#6c4b46", fontSize: 13, fontWeight: "700" },
  actionRow: { flexDirection: "column", gap: 7, marginTop: 10 },
  criticalPhoto: { marginTop: 10, width: "100%", height: 160, borderRadius: 12, backgroundColor: "#d7d7d7" },
  miniBtn: { ...SOFT_SHADOW, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 8, borderWidth: 1 },
  miniBtnCall: { backgroundColor: "#71b84f", borderColor: "#5f9f42" },
  miniBtnLocation: { backgroundColor: "#3b84c7", borderColor: "#3072ad" },
  miniBtnPhoto: { backgroundColor: "#e3b23f", borderColor: "#c99d37" },
  miniText: { textAlign: "center", color: "#fff", fontWeight: "900", fontSize: 17 },
  card: { ...CARD_SHADOW, backgroundColor: "#f5efe1", borderRadius: 18, padding: 14, borderWidth: 1, borderColor: "#d8cfbc" },
  cardTitle: { fontSize: 19, fontWeight: "900", color: "#2d3f4c", marginBottom: 10 },
  videoPreview: { width: "100%", height: 170, borderRadius: 12, backgroundColor: "#d8d8d8" },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  slotLabel: { color: "#485761", fontSize: 16, fontWeight: "800" },
  stateChip: { fontSize: 13, fontWeight: "800", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, overflow: "hidden" },
  statePending: { color: "#6f5e36", backgroundColor: "#ead38e" },
  stateOk: { color: "#1b6437", backgroundColor: "#b9e4c6" },
  stateMissed: { color: "#8f2f2f", backgroundColor: "#f1b9ab" },
  missedText: { marginTop: 6, color: "#4c5f6c", fontSize: 15, fontWeight: "800" },
  hint: { color: "#64727c", fontSize: 13, fontWeight: "700" },
  syncText: { marginTop: 10, color: "#4e6270", fontSize: 13, textAlign: "center", fontWeight: "700" },
  errorText: { marginTop: 4, color: "#a13333", fontSize: 14, textAlign: "center", fontWeight: "700" },
  option: { borderWidth: 1.2, borderColor: "#c6bead", borderRadius: 12, paddingVertical: 12, paddingHorizontal: 10, marginBottom: 8, backgroundColor: "#fffaf0" },
  optionActive: { borderColor: "#315b7b", backgroundColor: "#e7eef5" },
  optionText: { color: "#4f5f69", fontWeight: "700", fontSize: 16 },
  optionTextActive: { color: "#2f536f" },
  historyRow: { borderTopWidth: 1, borderTopColor: "#dfd4bf", paddingVertical: 9 },
  historyTime: { color: "#7b8288", fontSize: 12, marginBottom: 2 },
  historyBody: { color: "#334957", fontSize: 14, fontWeight: "700" },
  captureOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    backgroundColor: "#000"
  },
  captureCamera: {
    flex: 1
  },
  captureMask: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: "rgba(0,0,0,0.55)"
  },
  captureText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800"
  },
  saving: { position: "absolute", right: 8, bottom: 8, color: "#6f7f8b", fontSize: 12 }
});
