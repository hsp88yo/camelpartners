# Foundouble 웹사이트

[www.foundouble.com](https://www.foundouble.com) 의 소스코드입니다. 백엔드 없이 동작하는 정적 사이트이고, `main` 브랜치에 변경이 올라가면 GitHub Pages로 자동 배포됩니다.

## 구조

| 경로 | 내용 |
| --- | --- |
| `content/site.json` | 사이트의 모든 문구, 포트폴리오, 연락처 (한국어·영어) |
| `build.mjs` | `content/site.json` 을 읽어 `dist/index.html` 을 만드는 빌드 스크립트 (의존성 없음) |
| `public/assets/site.css`, `site.js` | 스타일과 동작 (한 번에 한 장면 스크롤, 언어 전환, 문의 폼 등) |
| `public/assets/img/` | 장면별 배경 이미지 (PC용 `-d`, 모바일용 `-m`) |
| `public/assets/logos/` | 포트폴리오·인수사 로고 (단색 PNG) |
| `.pages.yml` | 편집 화면(Pages CMS) 설정 |
| `.github/workflows/deploy.yml` | 자동 배포 설정 |

## 내 컴퓨터에서 보기

Node.js 20 이상이 필요합니다.

```
node build.mjs
npx serve dist        # 또는: python3 -m http.server -d dist 8000
```

## 내용 고치기

1. **편집 화면에서**: [app.pagescms.org](https://app.pagescms.org) 에 GitHub 계정으로 로그인하고 이 저장소를 선택하면 `사이트 내용` 화면에서 문구와 포트폴리오를 고칠 수 있습니다. 저장하면 1~2분 뒤 사이트에 반영됩니다.
2. **GitHub에서 직접**: `content/site.json` 파일을 열어 연필 아이콘으로 수정하고 Commit 합니다.

포트폴리오 회사를 추가하려면 `portfolio.investments` 에 항목을 하나 더 넣고, 로고 PNG(흰색 단색, 투명 배경)를 `public/assets/logos/이름.png` 로 올린 뒤 `public/assets/site.css` 에 `.lg-이름{--src:url(logos/이름.png)}` 한 줄을 추가합니다.

## 배포 (GitHub Pages)

1. 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꿉니다.
2. **Actions** 탭에서 `Deploy site` 가 초록색으로 끝나면 `https://hsp88yo.github.io/camelpartners/` 에서 확인할 수 있습니다.
3. 무료 요금제에서는 저장소가 **Public** 이어야 GitHub Pages를 쓸 수 있습니다.

## 도메인 연결 (www.foundouble.com)

1. 저장소 **Settings → Pages → Custom domain** 에 `www.foundouble.com` 을 입력하고 Save.
2. 도메인을 구입한 업체의 DNS 관리 화면에서 아래 레코드를 추가합니다.

| 종류 | 호스트(이름) | 값 |
| --- | --- | --- |
| CNAME | `www` | `hsp88yo.github.io` |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

3. DNS가 퍼지면(보통 수십 분, 길게는 하루) Settings → Pages 에 확인 표시가 뜹니다. 그 뒤 **Enforce HTTPS** 를 체크합니다.
4. `foundouble.com` 으로 들어와도 `www.foundouble.com` 으로 자동 이동합니다.

## 문의 폼 연결

문의 폼은 [Web3Forms](https://web3forms.com) 로 메일을 보냅니다.

1. web3forms.com 에서 받을 이메일 주소를 넣고 Access Key 를 발급받습니다.
2. `content/site.json` 의 `contact.formAccessKey` 에 그 키를 넣습니다. (이 키는 공개돼도 되는 값입니다.)

키가 비어 있는 동안에는 "보내기"를 누르면 방문자의 메일 앱이 열립니다.

## 아직 임시인 것

- 배경 이미지는 생성한 이미지입니다. 같은 파일 이름으로 교체하면 됩니다 (PC 1920×1080, 모바일 900×1600, WebP).
- FOUND² 로고는 글자로 조판한 것입니다.
- 로고는 받은 이미지를 단색으로 변환한 것입니다. 벡터 파일이 있으면 교체를 권합니다.
