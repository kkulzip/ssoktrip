# 쏙여행 · 감성 숙소 모음 (@ssok.trip)

인스타그램 릴스에서 소개한 감성 숙소를 **번호로 한곳에 모아 보는 정적 사이트**입니다.
릴스를 보고 온 사람이 `01` 같은 번호나 `풀빌라` 같은 키워드로 바로 찾아 예약 링크로 넘어갈 수 있게 만든 페이지예요.

- 공개 주소: **https://kkulzip.github.io/ssoktrip/**
- 저장소: `kkulzip/ssoktrip` (public)
- 인스타: https://www.instagram.com/ssok.trip/

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 화면 구조 (헤더 · 검색 · 카드 목록 · 하단 안내) |
| `styles.css` | 크림·세이지 톤 디자인. 모바일 480px 카드, PC에서는 카드가 가운데 정렬 |
| `app.js` | `data/stays.json`을 읽어 카드 렌더링, 번호·키워드 검색, 테마 필터 |
| `data/stays.json` | **숙소 데이터. 새 숙소는 이 파일만 고치면 됩니다.** |
| `assets/` | 프로필(`profile.*`), 릴스 커버(`ep0N-cover.*`), 파비콘 |

## 새 숙소(02, 03…) 추가하는 법

1. 커버 이미지를 `assets/`에 넣습니다. 세로 4:5 정도로 잘라 `ep02-cover.jpg`(가로 720px, 품질 84)와 `ep02-cover.webp` 두 개를 만듭니다.
2. `data/stays.json`의 `stays` 배열 **맨 위**에 항목을 추가합니다 (최신 번호가 위로 오도록).

```json
{
  "no": "02",
  "title": "카드에 크게 보일 제목",
  "summary": "한 줄 요약 · 점(·)으로 특징을 이어서",
  "themes": ["글램핑", "오션뷰"],
  "keywords": ["바다", "불멍", "감성숙소"],
  "image": "assets/ep02-cover.jpg",
  "image_webp": "assets/ep02-cover.webp",
  "image_alt": "02번 릴스 커버 설명",
  "url": "",
  "url_label": ""
}
```

- `themes`에 쓰는 값: `풀빌라`, `료칸·온천`, `글램핑`, `오션뷰` (새 값을 쓰면 필터 칩도 자동으로 늘어납니다. 칩 순서는 `stays.json`의 `themes` 배열로 정합니다.)
- `keywords`는 검색용입니다. 제목·요약·테마에 없는 말(동네 느낌, 편의시설 등)을 넣어 두면 검색이 잘 됩니다.
- `url`이 비어 있으면 카드에 **`예약 링크 준비 중 (곧 오픈)`** 버튼과 배지가 뜨고, 쿠팡 트래블(쿠팡파트너스) 링크가 나오면 `url`에 넣고 `url_label`을 `예약하러 가기`처럼 적으면 바로 새 탭으로 이동합니다. (`target="_blank" rel="noopener noreferrer sponsored"`가 붙습니다.)
- `url`이 있는 카드는 버튼 바로 아래에 대가성 문구 **`이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`** 를 자동으로 보여 줍니다. 하단 안내에도 같은 문구가 있습니다.
- 01번 카드는 **지역명 · 숙소명 · 가격을 쓰지 않습니다.** 어디인지 알려 주면 안 된다는 지시에 따른 것이니 새 카드도 같은 기준으로 써 주세요.

## 배포

GitHub Pages가 **`gh-pages` 브랜치 루트**를 배포합니다. 수정 후에는 두 브랜치에 모두 올려야 사이트에 반영됩니다.

```bash
git add -A && git commit -m "02번 숙소 추가"
git push origin main && git push origin main:gh-pages
```
