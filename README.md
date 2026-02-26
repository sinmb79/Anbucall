# AnbuCall MVP

독거 부모님 안부 체크를 위한 모바일 앱 MVP입니다.

## 포함 기능

- 역할 선택: `가족(자녀)` / `부모님`
- 로그인 없이 페어링 코드 기반 연결
- 하루 3회 체크인 슬롯(오전/오후/저녁)
- 연속 무응답 누적 `1/2/3` 및 `Critical` 표시
- 부모님 화면: 액자형 대기 화면 + 큰 응답 버튼
- 가족 화면: 체크인 상태 대시보드 + Critical 액션 버튼
- 설정: 한/영 전환, GPS 옵션(`OFF/경고시/항상`), Critical 사진 옵션
- 최근 기록(응답/무응답/알림) 저장
- Firebase 설정 시 실시간 상태 동기화(2기기)
- 자녀 기기 영상 선택 업로드(Firebase Storage)
- 부모님 기기 체크인 화면에서 오늘 영상 재생
- 부모님 영상 답장 촬영/업로드/가족 화면 확인
- 무응답 증가 시 가족 기기 로컬 알림(푸시 권한 기반)
- Critical 시 부모님 기기에서 GPS 1회 전송(경고시/항상 모드)
- Critical 시 부모님 기기에서 3초 카운트다운 후 자동 사진 촬영/전송(옵션 ON 시)

## 실행 방법

```bash
npm install
npm run start
```

실행 후 QR 또는 URL로 기기에서 Expo 앱으로 열어 테스트하세요.

## Firebase 실시간 연동 설정

1. Firebase 콘솔에서 프로젝트 생성 후 Firestore 활성화
2. `.env.example`를 복사해 `.env` 파일 생성
3. Firebase Web App 키를 `.env`에 입력
4. 앱 재시작

```bash
copy .env.example .env
```

Firestore 예시 규칙(개발용):

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pairSessions/{pairCode} {
      allow read, write: if true;
    }
  }
}
```

주의: 위 규칙은 개발 전용입니다. 배포 전에는 접근 제한 규칙으로 꼭 변경해야 합니다.

Storage 규칙(개발용):

```txt
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /pairSessions/{pairCode}/{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

## 푸시 알림(현재 동작)

- 현재 버전은 `expo-notifications` 기반 로컬 알림이 동작합니다.
- 가족 모드에서 무응답 카운트가 증가하면 즉시 알림이 뜹니다.
- 설정 화면에서 `알림 권한 요청` 버튼으로 권한을 허용해야 합니다.

## 서버 푸시(Cloud Functions) 추가

`functions/`에 무응답 증가 시 Expo Push API로 알림을 보내는 트리거를 추가했습니다.

배포 순서:

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

트리거:

- 문서: `pairSessions/{pairCode}`
- 조건: `sharedState.consecutiveMissed` 증가
- 대상: `familyFcmToken` 우선, 없으면 `familyExpoToken` fallback
- 메시지: 무응답 1/2회 경고, 3회 이상 Critical

## Critical 자동 사진 동작

- 설정의 `Critical 시 사진 전송`이 켜져 있을 때만 실행
- 조건: 부모님 기기에서 연속 무응답 3회 이상
- 동작: 전면 카메라 전체화면 + 3초 카운트다운 후 자동 촬영
- 결과: 촬영 이미지를 가족 화면 Critical 카드에 표시

## 현재 버전 한계(MVP)

- Critical 사진 자동전송은 미구현
- 서버 푸시는 Functions 코드 포함, 배포/운영 설정은 별도 필요
- Firebase 미설정 시 로컬 데모 모드로 동작
- 인증/권한/보안 규칙은 출시용 강화 필요

## 다음 구현 권장

1. Firebase Storage + 영상 업로드/다운로드
2. 체크인 상태머신을 Cloud Functions 서버 판정으로 이전
3. FCM 푸시 알림(`무응답 1/2/3`) 연동
4. Critical 시 위치/사진 권한 플로우 추가
5. OpenAI API로 STT 요약/위험 신호 분류 추가
