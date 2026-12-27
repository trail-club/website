# TRAIL チームサイト

RoboCup@Home OPL に出場するチーム TRAIL の Web サイト（[https://trail-club.jp](https://trail-club.jp)）。
このサイトは資格審査の提出物の1つで、点数がつく。何をどこに書けば審査項目を満たすかは [CONTENTS.md](CONTENTS.md) を参照。

## 手元で見る

Node.js 22.23 以上が必要。

```bash
npm install
npm run dev            # http://localhost:4321 。下書き（draft: true）も表示される
npm run build          # dist/ に公開用のファイルを作る。下書きは含まれない
npm run preview        # build した結果を表示する
npm run typecheck      # 型チェック（PR でも自動で走る）
npm run check:content  # 審査項目のうち、まだ埋まっていないものを一覧にする
npm run check:strict   # 埋まっていない項目があれば失敗する（締切前に使う）
```

`build` のときに出る `The collection "..." does not exist or is empty` という警告は、そのデータがまだ空なだけで問題ない。

## 書き方

文章は Markdown、一覧は YAML で書く。英語版と日本語版の2つがあり、URL は英語が `/`、日本語が `/ja/`。

| 何を変えるか | ファイル |
| --- | --- |
| チーム名・所属・連絡先・SNS・チーム写真・資格審査動画 | `src/data/site.yaml`（X と Instagram のロゴは `src/components/SocialIcon.astro`） |
| メンバー（1人1ファイル） | `src/content/members/<name>.md`（`_template.md` をコピー） |
| 論文・TDP | `src/data/publications.yaml` と `public/papers/*.pdf` |
| 公開リポジトリ（今は無し。Software ページも出していない） | `src/data/software.yaml` |
| 大会成績 | `src/data/achievements.yaml` |
| 写真・動画 | `src/data/media.yaml` と `public/images/` |
| ロボットの説明 | `src/content/pages/{en,ja}/robot.md` |
| メンバー募集（URL は `/join/`） | `src/content/pages/{en,ja}/join.md` |
| 手法の解説（Approach タブ、URL は `/research/`） | `src/content/docs/{en,ja}/research/*.md` |
| お知らせ | `src/content/news/{en,ja}/*.md` |
| 色・フォント・余白 | `src/styles/tokens.css` |
| ナビやボタンの文言 | `src/lib/i18n.ts` |
| ページの一覧（左のナビ、スマホのメニュー、フッター） | `src/lib/pages.ts` |
| Home の最初の3つ（ロボット・手法・資格審査動画） | `src/data/site.yaml` の `robot_photo` / `qualification_video_still` / `qualification_video` と `qualification_video_poster` |
| 審査で必要な項目（「未入力」の枠と内容チェックの文言） | `src/lib/requirements.mjs` |

- `_` で始まるファイルはテンプレートで、サイトには出ない。
- Markdown の先頭に `draft: true` があると、`npm run dev` では見えるが公開サイトには出ない。書き終えたら消す。
- 日本語版が無いページは英語版を表示し、その旨を注記する（逆も同じ）。
- 英語の URL を開いた人のブラウザが日本語を優先する設定なら、同じページの日本語版（`/ja/`）に自動で移る（`Base.astro`）。「日本語 / English」で切り替えるとその言語を覚え、次からはブラウザの設定より優先する。`/ja/` の URL からは移らない（検索エンジンは英語のブラウザとして読むので、移すと日本語のページが検索結果に載らなくなる）。
- メールアドレスは `site.yaml` の `contact_email` だけに、アットマークを `[at]` に置き換えて書く。ページでは `<Email address={...} />`（`Email.astro`）で出す。迷惑メール業者の自動収集を避けるため、画面にも `[at]` と表示し、`mailto:` のリンクは人がポインタを合わせる・フォーカスする・押すときに初めて作る。Markdown の本文に直接書かない。
- 値が空（`""`）の項目は表示されない。「準備中」とは書かない（作りかけのサイトは審査で減点される）。

### 「未入力」の枠

`npm run dev` で見ると、まだ埋まっていない場所に青い点線の枠が出る（サイトの緑・オレンジと混ざらない色にしてある）。枠には、そこに入るもの、関係する審査項目、編集するファイルが書いてある。

- 値を入れると枠は自動で消える。枠のコードを消す必要はない。
- 枠の文言（何が入るか、審査項目、編集する場所）は `src/lib/requirements.mjs` にまとめてあり、`npm run check:content` も同じ定義を使う。項目を増やすときはここに足し、ページでは `<Placeholder req="項目の id" />` と書く。
- 公開サイト（trail-club.jp）に出すかは `src/data/site.yaml` の `show_placeholders` で決める。今は提出前なので `true`（メンバーが URL を開けば足りないものが分かる）。
  - **申請フォームや SNS などに URL を出す前、遅くとも提出前に `false` にする。** 枠が残ったまま審査されると減点される（S-W1）。
  - `true` の間は `noindex` に関係なく検索よけが入る。`npm run check:content` は `true` のままだと未入力として知らせる。
- 手元で公開用と同じ形に枠つきで作るときは `SHOW_PLACEHOLDERS=true npm run build`。
- Markdown の本文では `<div class="placeholder">ここに入るもの</div>` と書くと同じ枠になる。本文を書いたらこの行を消す。下書きでないページに残っていると `npm run check:content` が知らせる。

## デザイン

- 強弱は文字の大きさではなく、太さと濃さでつける。色・大きさ・余白は `src/styles/tokens.css` の値を使う。
- 英数字のフォントは Instrument Sans（SIL Open Font License）。npm の `@fontsource-variable/instrument-sans` から入れ、サイト自身から配信する。日本語は見る人の端末のフォントで表示する。
- 一覧は枠つきのカードではなく、細い罫線で区切った行にする（`.rows`、`Results.astro`）。ボタンは `.pill` の1種類だけ。
- 動画（`VideoPlayer.astro`）は静止画を出しておき、再生を押したときに YouTube のプレーヤーを読み込む。資格審査動画を差し替えたら、`site.yaml` と `media.yaml` の静止画も差し替える。
- フッターの上の端は山道で、ロゴのロボットが今いるページの標識に立つ（`FooterTrail.astro`）。Home では START の標識のそばに立つ。START と GOAL は飾りで、リンクではない。別の標識を押すと、そこまで歩いてからページを開く。標識は `src/lib/pages.ts` から作るので、ページを足せば自動で増える。幅 1200px 以下では標識の文字が並びきらないため、文字の一覧も出す。ページを足したら、この幅で足りるか英語版で確かめる（`FooterTrail.astro` と `Base.astro`）。
- Home の最初の3つは右へ行くほど大きくなる。ロゴの、ロボットが山道を歩く絵に合わせている。

## ロゴ

ロゴは「バックパックを背負い、杖を持って歩くロボット」と「TRAIL Club」の文字の組み合わせ（J3 案、ティール）。
特定のロボット（HSR や AhaRobot）の絵ではない。文字で書くチーム名は **TRAIL Club**。

| ファイル | 中身 | 使う場所 |
| --- | --- | --- |
| `public/brand/logo.svg` | 文字が2行、明るい背景用 | ヘッダー（高さ 52px、スマホでは 44px） |
| `public/brand/logo-dark.svg` | 文字が2行、暗い背景用 | ダークモードのヘッダー |
| `public/brand/logo-mono.svg` | 1色（ティール） | 1色で印刷するとき |
| `public/brand/mark.svg` | ロボットの全身だけ（正方形） | SNS のアイコンなど |
| `public/brand/favicon.svg` | ロボットの頭とバックパック。ダークモードでは明るい色になる | ブラウザのタブ |
| `public/brand/apple-touch-icon.png` | 180×180 | スマホのホーム画面 |
| `public/brand/og.png` | 1200×630 | SNS で共有したときの画像 |
| `design/logo-proposals/j3-hiker/teal/` | 編集の元（SVG）。文字が1行のロゴ、坂を登る縦組み、Tシャツやステッカー用の丸いパッチもある | 編集、印刷 |
| `design/logo-proposals/` のほかのフォルダと `.ai` | 検討した案（A・B・R・F・G・H・J）、J3 の色違い、前のロゴ（`g1/`） | 記録 |

- 左のナビで使える幅は 160px。1行のロゴは入らないので、ヘッダーには2行のものを使う。
- 32px 以下で使うときは、全身ではなく頭とバックパックの絵（`favicon.svg`）を使う。
- 文字は Space Grotesk（SIL Open Font License）をアウトラインにしたもの。
- `design/logo/` は前のロゴ（G1）の Illustrator ファイルとスクリプト。**`design/logo/scripts/run.sh` を実行すると `public/brand/` が前のロゴに戻るので、実行しない。**

### 配色

テーマカラーは TRAIL Club ロゴの2色と生成りの3色。サイトのほかの色は、これらを明るく・暗くしたもの（`src/styles/tokens.css`）。

| 名前 | 色 | `tokens.css` | 使い方 |
| --- | --- | --- | --- |
| ティール | `#0F5257` | `--brand-teal` | ロゴ、主なボタン、リンクの下線 |
| オレンジ（朱色寄り） | `#EA4300` | `--brand-orange` | ロゴのアクセント、今いるページの点、再生の三角（文字には使わない。明るい背景でのコントラストが 3.8:1 しかない） |
| 生成り | `#F2EFE2` | `--brand-paper` | フッターと再生ボタンの背景 |

暗い背景用のロゴは `#F6EAD2` と `#FF7C4F`。

文字と背景のコントラスト比は 4.5:1 以上を守る。
カラーユニバーサルデザインのため、ロゴの色は背景と 3:1 以上のコントラストをとり、P型・D型・T型の色覚のシミュレーションでも2色が見分けられるようにしてある。色を変えるときは確かめ直す。
ボタンの枠線（`--control-border`）も背景と 3:1 以上にする。図では色の違いだけで区別せず、明るさの差や印を添え、代替テキストに「ピンクの箱」のような色の名前だけで書かない。

## 公開

`main` に merge すると GitHub Actions（`.github/workflows/deploy.yml`）が build して GitHub Pages に公開する。
PR では `.github/workflows/check.yml` が内容チェック、build、リンク切れチェックを行う。
HSR・AhaRobot のソフトウェアは公開しない方針なので、`software.yaml` は空で、Software ページはナビに出していない。リンク切れチェックは `.lycheeignore` に書いた URL を見ない。
締切前はリポジトリの変数 `STRICT_CONTENT` を `true` にすると、未記入の項目があれば PR が失敗する。

### 検索エンジンに載せない（未完成の間）

`src/data/site.yaml` の `noindex: true` の間は、全ページに `<meta name="robots" content="noindex, nofollow">` が入り、Google などの検索結果に出ない（URL を知っている人と審査員は普通に見られる）。
内容が揃ったら `show_placeholders: false` と `noindex: false` にして push する（提出前の切り替えはこの2つだけ）。`npm run check:content` は `true` のままだと未入力として知らせる。
`robots.txt` でクロールを禁止しないこと。禁止すると検索エンジンが noindex を読めず、URL だけ検索結果に載ることがある。

### 検索結果での見え方

- ページの説明文（`description`）は、検索結果で題名の下に出ることがある。ページごとに違う文にする。Robot、Join us（メンバー募集）、Approach の各ページは Markdown の先頭の `description`、それ以外は `src/lib/i18n.ts` の `home.desc`、`team.desc` など。Home の題名は同じファイルの `home.title`。
- `sitemap-index.xml` は build のときに自動で作られ、`public/robots.txt` から参照している。ページを足しても何もしなくてよい。
- Home には、サイト名とチームの公式アカウントを検索エンジンに伝えるデータ（JSON-LD）が入る。中身は `site.yaml` から作る（`Base.astro`）。

### 初回だけ必要な設定

1. GitHub: リポジトリの Settings → Pages → Source を **GitHub Actions** にする。
2. GitHub: org の Settings → Pages で `trail-club.jp` を verified domain にする（表示される TXT レコードを DNS に追加）。
3. DNS（trail-club.jp）:
   - apex `trail-club.jp`: A レコード `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - apex `trail-club.jp`: AAAA レコード `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `www.trail-club.jp`: CNAME `trail-club.github.io`
4. GitHub: リポジトリの Settings → Pages → Custom domain に `trail-club.jp` を入れ、DNS の確認が済んだら **Enforce HTTPS** を ON にする。
5. 確認: `dig trail-club.jp +short` で上の IP が返り、https://trail-club.jp と https://trail-club.jp/ja/ が開くこと。
