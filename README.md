# 7_NODEJS

Node.js의 기본 모듈부터 Express, MongoDB, 인증(JWT·bcrypt), 실시간 통신(Socket.IO)까지 순서대로 실습한 코드입니다.

## 목차
| 파일 | 주제 |
|---|---|
| `1_http.js` | 내장 `http` 모듈로 서버 만들기 |
| `2_요청응답.js` | 요청·응답 다루기 |
| `3_파일입출력.js` | 파일 입출력 |
| `4_express.js` | Express 시작 |
| `5_게시물작성.js` · `6_json요청.js` | 게시물 작성, JSON 요청 |
| `7_라우팅.mjs` · `8_라우트활용.mjs` | 라우팅, 라우터 분리 (`routes/`) |
| `9_메모.js` | MongoDB를 연결한 메모 앱 |
| `10_JsonWebToken.mjs` | JWT 발급과 검증 |
| `11_bcrypt.mjs` | 비밀번호 해시 |
| `12_SocketIO.mjs` | Socket.IO 채팅 (`public/chat_*.html`) |

`view/`는 EJS 템플릿, `mongodb/`는 MongoDB 쿼리 연습입니다.

## 실행
```bash
npm install
```

MongoDB 예제(`9_메모.js`)는 접속 문자열을 환경변수로 읽습니다.
1. `.env.example`을 복사해 `.env`를 만들고 `MONGO_URL`에 본인 접속 문자열을 넣습니다.
2. `node 9_메모.js` 로 실행합니다.

`.env`는 git에 올라가지 않습니다. 접속 정보를 코드에 직접 적지 마세요.

채팅 예제는 `npm run dev` (nodemon) 로 실행합니다.
