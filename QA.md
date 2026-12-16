# PCのシェアで共有ウィンドウを開かない / 2026-12-17

- 不具合：Windows の Chrome で「結果を報告(シェア)」を押すと、画像付きの Windows 共有ウィンドウが開き、× も効かずに応答しなくなった（オーナーの PC で発生。共有ウィンドウの処理を終了して復旧）。
- 修正：PC（UA が Windows／Mac／Linux／ChromeOS、かつタッチ主体でない）では共有ウィンドウを開かず、報告文をクリップボードにコピーし「画像は『結果画像を保存』から添付しよう」と案内。スマホ・タブレット・iPad（デスクトップ表示を含む）は従来どおり。
- test-sharing.cjs に2件追加（Windows／Mac はコピー、Android／iPad は画像付き共有）。`npm run check`、`npm test`（48件）通過。
# アプリ版 1.8.0（Android versionCode 5 ／ iOS ビルド5）：結果画像の保存 / 2026-12-16

- Web 版の結果画像の保存（`15b9a70`、PR #29）を `feature/unity-ads-interstitial` に取り込み。index.html の読み込み番号は `1.8.0-20261216-card`。
- `@capacitor/filesystem@8.1.6` を追加（Capacitor 8 対応の最新 8.x、`--save-exact`）。`npx cap sync` で Android（capacitor.settings.gradle／capacitor.build.gradle）と iOS（CapApp-SPM/Package.swift）に反映。
- iOS Info.plist に `NSPhotoLibraryAddUsageDescription`「結果画像を写真に保存するために使用します。」を追加（共有メニューの「画像を保存」で必要）。
- バージョン：1.7.1 → 1.8.0、Android versionCode 4 → 5、iOS CURRENT_PROJECT_VERSION 4 → 5。
- Windows / Node.js 24.18.0：`npm run check`、`npm test`（46件）、`node --test test-ads.cjs`（10件）通過。
- `npm run build:android:release` 成功。APK：jp.kmccreativelab.idoldefense、versionCode 5、versionName 1.8.0、ラベル「アイドル現場防衛戦」、署名 SHA-256 feafc546…2305（これまでと同じアップロード鍵）、zipalign（16KB）OK。capacitor.plugins.json に filesystem と share、game.js に保存処理と広告処理、index.html に VER. 1.8.0。権限は vc4 と同じ（Filesystem は権限を追加しない）。
- 提出用：`ドル現場防衛線\GooglePlay提出\idoldefense-v1.8.0-vc5-release.aab`。2026-12-17 に PC のシェア修正を取り込んで作り直した（SHA-256 b37cd68f…14b580、実機確認用 APK e9575a8d…5d369）。versionCode 5・1.8.0・同じ署名・zipalign OK、game.js に PC 判定と保存処理を確認。最初に作った版（41421ecf…）は置き換え済み。
- Android の共有：Share プラグインは文と画像を同じ Intent に入れる。画像はキャッシュに書き、既存の FileProvider（cache-path）経由で渡す。
- 未確認：Android／iPhone 実機（共有メニュー・保存・SNS への受け渡し）。iOS のビルドは MAC-016 で Mac に依頼。

# 結果画像の保存 / 2026-12-16

- main `c7e204a` からブランチ `feat/result-image-save`。結果画面に「結果画像を保存」とSNS投稿の案内を追加。シェアボタンも画像を添付できる環境では画像付きに。
- test-sharing.cjs に8件追加：ボタンの位置と案内、PCのPNGダウンロード（ファイル名に評価と日時）、iPhoneは画像だけを共有メニューへ、シェアへの画像添付、次の結果で画像を作り直す、アプリはキャッシュに書いて共有、プラグイン無しのアプリはボタンを隠す、作れないときはスクショ案内。
- test-game.cjs の「イエッタイガー」の一言欄チェックが、同じ瞬間の見逃しメッセージに上書きされてたまに落ちていた（変更前でも15回中2回）。見逃しメッセージの場合も通すように直した。
- Chromium（Windows）：実ゲームをD評価で終え、保存ボタンで1080×1350・PNG・約1.6MBの画像ができることと、中身（イラスト・評価・人数・ハッシュタグ・URL・ドット文字）を目視。コンソールエラー0件。
- 未確認：iPhone/Androidの実機（共有メニュー・写真への保存・SNSへの受け渡し）。アプリ版は `@capacitor/filesystem` を入れるまで保存ボタンを出さない。
# Android：署名AAB v1.7.1（versionCode 4、イエッタイガー入り）/ 2026-11-27（Windows）

- `feat/yoake-shout`（大量発生直前の「イエッタイガー！」）を取り込み。衝突は resetGame の1行（広告対策の `lastFrame` リセットを残し、`state` は叫びの項目入りを採用）。
- iOS 1.7.1（3）は MAC-008 でアップロード済みのため、Android versionCode 3→4、iOS ビルド 3→4（versionName／MARKETING_VERSION は 1.7.1 のまま）。キャッシュ用クエリ `?v=1.7.1-20261127-shout`。
- `npm test`（38件＋ゲームロジック）、`node --test test-sharing.cjs test-ads.cjs`（19件）PASS → `npm run build:android:release`（ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk）BUILD SUCCESSFUL。
- 確認：versionCode 4、versionName 1.7.1、ラベル「アイドル現場防衛戦」、debuggable なし、署名は同じアップロード鍵（SHA-256 `FE:AF:C5:46:…:23:05`）、`zipalign -c -P 16` 成功、APK・AAB の game.js に `shout:'イエッタイガー！'`。
- 提出ファイル：デスクトップ `ドル現場防衛線\GooglePlay提出\idoldefense-v1.7.1-vc4-release.aab`（SHA-256 `22973cae…5e33a4`）と `…-実機確認用.apk`。versionCode 3 のファイルも同じフォルダに残っている（叫びなし）。
- 未実施：実機確認、Play へのアップロード（オーナー）、iOS 1.7.1（4）（MAC-009 で Mac 側へ依頼）。

# Android：署名AAB v1.7.1（versionCode 3、夜明けレイズ入り）/ 2026-11-27（Windows）

- `feature/unity-ads-interstitial` に iOS 広告ブランチ `ios/unity-ads-20261120`（MAC-005）と `feat/yoake-raise`（夜明けレイズ・見出し変更・警戒事項の秒数を伏せる）をマージ。privacy.html の衝突は公開中の main と同じ版を採用。
- versionCode 2→3、versionName 1.7.0→1.7.1、iOS は MARKETING_VERSION 1.7.1 ／ CURRENT_PROJECT_VERSION 3。画面表示 VER. 1.7.1、キャッシュ用クエリ `?v=1.7.1-20261127-yoake`。
- `npm test`（38件）、`node --test test-sharing.cjs test-ads.cjs`（19件）PASS → `npm run build:android:release`（ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk）BUILD SUCCESSFUL。
- 確認（aapt2 / apksigner / zipalign）：package `jp.kmccreativelab.idoldefense`、versionCode 3、versionName 1.7.1、ラベル「アイドル現場防衛戦」、debuggable なし。署名は v1.6.0／1.7.0 と同じアップロード鍵（SHA-256 `FE:AF:C5:46:…:23:05`）。`zipalign -c -P 16` 成功。APK・AAB 内の game.js に夜明けレイズ（カード表示「一定時間が経過すると、サイリウム投げ大量発生」）、「開演20秒」の文言なし、index.html に「今日の防衛する現場を選べ。」「VER. 1.7.1」。
- 提出ファイル：デスクトップ `ドル現場防衛線\GooglePlay提出\idoldefense-v1.7.1-vc3-release.aab`（SHA-256 `9389ca58…1d9686`）と同じ中身の `…-実機確認用.apk`。
- 未実施：実機での確認、Play Console へのアップロード（オーナー）、iOS 1.7.1（3）のビルド（MAC-008 で Mac 側へ依頼）。

# iOS：Unity Ads 組み込み v1.7.0（ビルド2）/ 2026-11-20（Mac・MAC-005）

環境: macOS 26.5.2 / Xcode 26.5 / iOS Simulator 26.5（iPhone 17 Pro Max、iPad Air 13-inch (M4)）/ Node.js 26.8.1。ブランチ `ios/unity-ads-20261120`（`feature/unity-ads-interstitial` `b525e59` から）。

- `npm ci` / `npm run check` / `npm test`（38件）/ `node test-android-back.cjs`（29件）/ `node --test test-sharing.cjs test-ads.cjs`（19件）すべて PASS。`npm run sync:ios` 成功。
- Unity Ads iOS SDK 4.21.0（公式 XCFramework、SHA-256 照合）を App ターゲットに追加。Swift プラグイン `UnityAdsBridge` を `MainViewController` で登録。Info.plist に Game ID 800446110・ATT 文言・SKAdNetwork 76件。Placement は未作成のため空。MARKETING_VERSION 1.7.0 / CURRENT_PROJECT_VERSION 2。`game.js` は変更なし。
- Simulator 向け Debug ビルド成功（警告は Unity の旧 API の非推奨のみ。Android 版と同じ API）。アプリ内に `Frameworks/UnityAds.framework/PrivacyInfo.xcprivacy` が入ることを確認。
- Placement 空の状態：起動・タイトル表示で ATT ダイアログは出ない（想定どおり）。iPhone 17 Pro Max で1・2回目のプレイが広告なしで始まり終了まで進むことを確認。3回目以降（広告の呼び出しが起きる回）とテスト広告の確認は Placement 受領後。
- タイトルの新しいスクリーンショット（「アイドル現場防衛戦」VER. 1.7）を iPhone 6.9インチ・iPad 13インチで撮り直し（`store/screenshots/*/01-title.png`）。
- Placement `BP_Interstitial_iOS` を設定（オーナーから受領）。
- 修正：Capacitor 8 の雛形は `SceneDelegate.swift` で `CAPBridgeViewController()` を直接作るため、Storyboard の変更だけではプラグインが登録されなかった。`SceneDelegate` を `MainViewController()` に変更して解決（Storyboard の変更も指示どおり残す）。
- iPhone 17 Pro Max Simulator（Debug＝テストモード）：タイトル表示後に ATT ダイアログが1回出る → 「許可しない」でも Unity Ads 初期化・テスト広告の読み込みに成功。確認用に同梱コピーの `PRE_PLAY_AD_FREE_PLAYS` だけを0にした一時ビルド（ソースは2のまま）で、「出動」→ テスト動画広告 → エンドカードを15秒開いたままでも裏でゲームは始まらない → ✕（エンドカード、続くテスト用 App Store 画面の2枚）で閉じるとカウントダウン後に60秒から開始。
- 未実施：3回目・3分条件の通し確認（JS 側の頻度は Node テストと Android で確認済み・変更なし）、実機、Archive・TestFlight、Privacy Report（Xcode の Organizer で作成）。

# Android：署名AAB v1.7.0（versionCode 2、広告版・改名版）/ 2026-11-20（Windows）

- versionCode 1→2、versionName 1.6.0→1.7.0（`package.json`／`package-lock.json` も 1.7.0）。画面表示「VER. 1.7」、フッターのローマ字「IDOL GENBA BOUEISEN」、キャッシュ用クエリ `?v=1.7.0-20261120-ads`。
- リリース署名：`release/play-store-v1.6.0` の 512ad2a（main 未取り込み）から `android/app/build.gradle` の署名設定（Git 管理外の `android/keystore.properties` を UTF-8 で読む、無ければ bundleRelease/assembleRelease を止める）と `npm run build:android:release` を取り込んだ。鍵・パスワードは Git に入れていない。
- `npm run check`、`npm test`、`node --test test-sharing.cjs test-ads.cjs` PASS → `npm run build:android:release` BUILD SUCCESSFUL。
- 確認（aapt2 / apksigner / keytool）：package `jp.kmccreativelab.idoldefense`、versionCode 2、versionName 1.7.0、ラベル「アイドル現場防衛戦」、debuggable なし（＝Unity はテストモードにならない）。署名 `CN=KMC Creative Lab, O=KMC Creative Lab, C=JP`、SHA-256 `FE:AF:C5:46:…:23:05`（v1.6.0 と同じアップロード鍵）。権限に `AD_ID`、`ACCESS_ADSERVICES_TOPICS/ATTRIBUTION` ほか Unity SDK 由来のもの。
- ネイティブライブラリ：Unity の `libunitycoherencenative.so`（4 ABI）。`zipalign -c -P 16` 成功、arm64/x86_64 の LOAD セグメントは 16KB 境界 → 16KB ページサイズ要件を満たす。
- 提出ファイル：デスクトップ `ドル現場防衛線\GooglePlay提出\idoldefense-v1.7.0-vc2-release.aab`（SHA-256 `9684e643…19e4e4`）と同じ中身の `…-実機確認用.apk`。
- 未実施：実機での確認（リリース版＝本番広告。本番広告は開発者がタップしない）、Play Console へのアップロードと申告。

# Android：エミュレータで広告頻度・改名・推し診断の広告を確認 / 2026-11-20（Windows・エミュレータ）

- 環境：エミュレータ `oshi_shindan_pixel`（1080×2400）、コミット `9a35b0b` のデバッグAPK（テストモード、Game ID 800437802）。WebView を CDP で操作、広告の✕は adb の tap。
- タイトル画面のロゴ「アイドル現場／防衛戦」は2段で収まり、はみ出しなし。
- 頻度：プレイ1・2回目は広告なし。3回目で `showInterstitial` →テスト広告（動画＋エンドカード2枚）→✕で閉じると3秒カウントダウン→60秒開始（閉じて約6.5秒後に残り57秒）。直後のプレイ4〜6回目は広告なし（3分未満）。前回の広告から約3分経過後のプレイ7回目で広告が表示された。広告中は出動ボタン無効、`document.hidden=true`、閉じたあとの表示も正常。
- **ホーム画面のアプリ名が「アイドル現…」と省略表示**される（ランチャーのアイコン下は全角約5〜6文字まで）。ユーザー判断で省略のままとし、ランチャー用の短い名前は設けない。
- 推し診断（参考、同じエミュレータ、Game ID 800437804）：1回目の診断は広告なし、2回目の「もう一度診断する」でインタースティシャル→閉じると1問目から開始。結果画面の「動画を見て、相性2位・3位も見る」で `showRewarded` →最後まで視聴→ `{"shown":true,"rewarded":true,"reason":"completed"}` →2位・3位が表示され、ボタンは消えた。
- 未実施：実機、本番広告での表示、署名AAB。

# Android：広告頻度の変更とタイトル改名「アイドル現場防衛戦」/ 2026-11-20（Windows）

- 広告頻度（ユーザー決定）：起動ごとに1・2回目は広告なし、3回目のプレイ前に初回の広告。以降は「前回の広告から3プレイ目」かつ「前回の広告から3分以上」の両方を満たしたときだけ表示（定数 `PRE_PLAY_AD_FREE_PLAYS=2`、`PRE_PLAY_AD_EVERY_PLAYS=3`、`PRE_PLAY_AD_MIN_GAP_MS=180000`）。広告が表示されなかった場合（未読込・失敗）は数えず、次のプレイで再挑戦。120秒無応答は表示済みとみなす。
- タイトル改名（ユーザー決定、広告版と同時）：`capacitor.config.json` の appName、`strings.xml`（app_name / title_activity_main）、iOS `Info.plist`、`index.html` の `<title>`、シェア文の見出しとハッシュタグ（`#アイドル現場防衛戦`）、`test-sharing.cjs`、`privacy.html`（見出し・説明・フッター、本文に旧名称を併記、広告頻度の記述、最終更新 2026-11-20）、README・START_HERE の見出し。リポジトリ名・URL・パッケージ名・過去の記録類は変更しない。タイトル画面のロゴも「アイドル現場／防衛戦」の2段に変更（ユーザー決定）。メニュー側の `intro-copy h1`（常に非表示の旧マークアップ）も同じく変更。ブラウザで幅320・360px（スマホ）とデスクトップ幅を確認し、はみ出し・横スクロールなし。
- `npm run check`、`npm test`（38件）、`node test-android-back.cjs`（29件）、`node --test test-sharing.cjs test-ads.cjs`（19件、広告10件：頻度・3分間隔・未表示時の再挑戦を追加）PASS。
- `npm run build:android:debug` 成功（`ANDROID_HOME` を SDK `%LOCALAPPDATA%\Android\Sdk` に設定して実行）。APK の aapt2 badging でラベル「アイドル現場防衛戦」、package `jp.kmccreativelab.idoldefense`、APK 内 game.js に新しい頻度定数、index.html に新ロゴを確認。
- 未実施：エミュレータ／実機での表示確認（ホーム画面のアプリ名の見え方、3回目の広告）、署名AAB（versionCode 2）、Play Console の掲載名・説明文・スクショ変更と広告関連の申告。

# Android：Unity Ads 実機相当の確認とバグ修正 / 2026-11-14（Windows・エミュレータ）

- Unity ダッシュボードでアプリ登録（子ども向けでない、Developer Data 共有オフ）。Game ID `800437802`、プレースメント `BP_Interstitial_Android`（新ダッシュボードは名前を自動採番）を `unity_ads.xml` に設定。
- エミュレータ `oshi_shindan_pixel`（Android, 1080×2400）＋デバッグAPK。ログで「Initializing SDK 4.21.0 … in test mode」「Successfully loaded ad」を確認。WebView を CDP で操作して検証。
- **バグ1（修正）**：広告を閉じた直後、60秒のプレイが一瞬で終わり結果画面（0/54人）になった。広告中は requestAnimationFrame が止まるため、最初のフレームが広告の時間（約86秒）をまとめて消費していた。→ `resetGame()` で `lastFrame` を現在時刻に戻す。
- **バグ2（修正）**：Unity は動画本編の終了で完了を返し、エンドカード（✕で閉じる画面）がまだ表示中でもゲームが裏で始まりうる。安全タイマー（120秒）が先に切れた場合も同様。→ ネイティブ側は画面が前面に戻ってから結果を返す（`handleOnResume`）、JS 側も `document.hidden` の間は開始を待つ（`whenVisible`）。広告表示中に WebView の `visibilityState` が `hidden` になることを実測で確認。
- 修正後：1回目のプレイは広告なしで即開始、2回目は「出動」でテスト広告→✕で閉じる→3秒カウントダウン→60秒開始（閉じて5.4秒後に残り58秒＝計算どおり）。広告中は出動ボタン無効。
- `npm run check`、`npm test`（38件）、`node test-android-back.cjs`（29件）、`node --test test-sharing.cjs test-ads.cjs`（17件、広告8件：上記2バグの回帰テストを追加。修正を外すと失敗することを確認）PASS。`npm run build:android:debug` 成功。
- 未実施：実機、署名AAB、本番広告での表示（テストモードのみ）。

# Android：2回目以降のプレイ前に動画広告（Unity Ads）/ 2026-11-14（Windows）

- ブランチ `feature/unity-ads-interstitial`（main `7b82e0c` から）。広告なしの公開版 v1.6.0 は注釈付きタグ `v1.6.0-no-ads`（ローカル、未push）で保存。
- 仕様: アプリ起動ごとに1回目は広告なし、2回目以降は「出動」「再挑戦」の押下後にインタースティシャル動画広告を1本表示してから開始。広告が未設定・未読込・失敗・ブリッジ無応答（120秒）のときは広告なしで開始し、プレイを妨げない。広告中の連打は無視し、広告中に画面を離れた場合は裏で開始しない。Web版・iOSでは表示しない。
- 戻し方: `game.js` の `PRE_PLAY_AD_ENABLED=false` で元の挙動。ネイティブ側は `res/values/unity_ads.xml` の Game ID が空なら初期化しない（現在は空＝広告オフ）。
- ネイティブ: ローカルプラグイン `UnityAdsPlugin`（名前 `UnityAdsBridge`）を `MainActivity` で登録。`com.unity3d.ads:unity-ads:4.21.0`（2026-10-01公開。4.22.0は11-13公開のため見送り）。デバッグ可能ビルドはテスト広告モード。
- `npm run check`、`npm test`（38件）、`node test-android-back.cjs`（29件）、`node --test test-sharing.cjs test-ads.cjs`（14件、うち広告5件）PASS。`npm run build` 成功。
- `npm run build:android:debug`（ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk）BUILD SUCCESSFUL、APK約36MB。マージ後のマニフェストに `AD_ID`、`ACCESS_ADSERVICES_ATTRIBUTION/TOPICS` 等が追加されることを確認。
- privacy.html を Android版の広告（Unity Ads）に合わせて改訂（最終更新 2026-11-14）。main へ取り込むと GitHub Pages に反映されるため、広告版の公開と同時に取り込む。
- 未実施: Unity の Game ID 設定、エミュレータ/実機でのテスト広告表示、署名AAB、Play Console の「広告を含む」・データセーフティ・広告ID申告の更新。

# 結果画面のSNS共有 / 2026-10-19

- 最新main `bd6e551`（Mac側の会場拡大・縦固定・フォント同梱を含む）から実装。退場人数の下にドット調の「結果を報告(シェア)」を配置。
- Linux / Node.js 24.19.0: `npm run check`、`npm test`（全16ミッション＋38件のNodeテスト）、`npm run sync:android`、`npm run verify:android`（21ファイル照合）、`npm run sync:ios` 成功。両ネイティブプロジェクトが `@capacitor/share@8.0.3` を検出。
- 新規回帰: Web共有とネイティブブリッジ優先、現在の人数・評価・得点、0人・負数・隠しアイドル、固定の公開URL、キャンセル、連打、権限拒否、コピー拒否/非対応、手動コピー、再挑戦、遅い完了の結果間混入防止。
- Chromiumの320/390/768/1280pxで実DOM・同梱フォント・レイアウト・スクロール・共有/キャンセル/コピー経路（共有APIはスタブ）を検証。横はみ出しなし、ボタン高さ55px、人数と一覧の間に表示。結果は先頭から開き、報告文だけは長押し選択可能。pageerror 0件。
- iOS/Android実機のOS共有メニュー・SNS受け渡し、iOSのネイティブビルドはこのLinux環境では未実施。Macで `npm ci` → `npm run sync:ios` → Xcode再ビルド後に確認する。自動投稿は行わない。

# ストア提出準備：フォント同梱・プライバシーポリシー・長押し選択 / 2026-10-18（Mac）

- フォント: Google Fontsの外部取得（`@import`）を廃止し、DotGothic16（SIL OFL 1.1）を `fonts/DotGothic16-Regular.woff2`（約500KB、全グリフ）としてライセンス `fonts/OFL-DotGothic16.txt` とともに同梱。`build.mjs` で `www/fonts/` に出力（www 21ファイル）、開発サーバーの許可リストにも追加。
- プライバシーポリシー兼サポートページ `privacy.html` を追加（GitHub Pages: `/privacy.html`、サポートは `#support`）。個人情報の収集なし、端末内保存のみ（ベスト記録・評価達成状況・拡大表示設定）、外部通信・広告・解析なし、問い合わせはGitHub Issues。
- 長押しでの文字選択・iOSの長押しメニューを無効化（`user-select:none`、`-webkit-touch-callout:none`）。
- test-game.cjs: フォントが外部取得でなく同梱ファイルから読み込まれること、ライセンス同梱を検証。
- `npm run check` / `npm test` PASS、`node test-android-back.cjs` 29件 PASS、`npm run verify:android` PASS（21ファイル）、iOS Simulator向けビルド成功（`public/fonts/` 同梱を確認）。
- ブラウザ: 外部リクエスト0件、DotGothic16が同梱ファイルから `loaded`、本文の `user-select:none`。privacy.html は幅375pxで横はみ出しなし。

# マニュアル見出しを1行に / 2026-10-18（Mac）

- 「厄介なオタクを、見逃すな。」を折り返さず1行で表示。画面幅に合わせて文字サイズを縮小（最大24px）。
- ブラウザ幅320px（17.8px）・393px（23.2px）・1024px（24px）で1行・はみ出しなしを確認。テスト PASS。

# マニュアル見出し・メニュー主旨メッセージの文言変更 / 2026-10-18（Mac）

- マニュアルの見出し「厄介だけを、見逃すな。」→「厄介なオタクを、見逃すな。」
- メニュー上部のメッセージを「現場を荒らす厄介なオタクを／タップして退場させろ！」に変更（「オタクを」の後で改行、2行目は折り返さない）。test-game.cjs の照合も更新。
- `npm run check` / `npm test` PASS、`node test-android-back.cjs` 29件 PASS、`npm run build` 成功。
- ブラウザ幅320pxと1024pxで2行表示・横はみ出しなしを確認。

# 会場の拡大ボタン・縦固定・見出し変更 / 2026-10-18（Mac）

環境: macOS 26.5.2 / Xcode 26.5 / iOS Simulator 26.5（iPad Pro 13-inch (M5)）。ブランチ `feat/tablet-play-size`（PR #9 `fix/manual-label-and-mini-crowd` の上に積んだもの）。

- プレイ画面の会場左上に拡大ボタンを追加（幅761px以上のみ。スマホは会場が既に横幅いっぱいのため非表示）。押すと左右の欄を隠して会場を画面の高さに合わせて拡大、もう一度押すと元の表示に戻る。選択は端末に保存。
- プレイ画面左の見出しを「現場を荒らす”厄介な違反オタク”に注目！」に変更。
- 画面の向きを縦に固定: iOS（iPhone縦のみ、iPadは縦・逆さ縦、`UIRequiresFullScreen`）、Android（`screenOrientation="portrait"`）。
- `npm run check` / `npm test` PASS、`node test-android-back.cjs` 28件 PASS、`npm run verify:android` PASS、iOS Simulator向けビルド成功。
- iPad Pro 13-inch Simulator: 通常表示（左欄＋会場）→拡大（会場が画面幅の約85%）→元に戻る、を確認。PR #9 の変更（準備画面の大見出し、「現場の守り方」ボタン）も表示されることを確認。
- 未確認: iPhoneでのボタン非表示の目視、回転操作での縦固定、Android実機。

# A評価以上で隠しアイドル解禁・ドットフォント統一 / 2026-10-18

- 通常4アイドルで会場を問わずA以上を各1回で解禁。A/S達成は新キーに保存し、旧S記録を合算。旧Sキーは保持し、SをAとして偽って保存しない。旧版のA実績は未保存のため遡及不可。
- ロック中カードと解禁通知をA以上へ更新。公開版のURLによる仮解禁は禁止したまま。検証は `npm run dev:animal` 起動後の `http://127.0.0.1:8080/?unlock=animal` のみ。
- 「現場を荒らす厄介なオタクを」の直後で改行し、「退場させろ！」は折り返さない。幅350px以下のみ22pxで、両行がそれぞれ1行に収まるよう調整。白色を維持。
- タイトル・メニュー・プレイHUD・マニュアル・ポーズ・結果のUIフォントを既存のDotGothic16に統一。Canvasも既存の同書体を維持。Google Fontsからの外部取得方式は変更なし。
- Linux / Node.js 24.19.0で `npm run check`、`npm test`、`npm run build` 成功。全16ミッション＋29件の回帰テスト。Aのみ/Sのみ/混在で4組達成、90%・誤認2回境界、重複通知抑止、B/C/D・途中離脱の非達成、旧Sとの合算、保存拒否・破損、再起動、公開版のURL非解禁、開発用サーバーの仮解禁を検証。
- Chromiumで幅320/360/390/412/1280pxの改行・文字サイズ・全画面のフォント・ヘッダー横はみ出し・ヘルプ開閉・プレイ再開を確認。フォント取得は同書体のnpm配布版をテスト時のみ供給。pageerror 0件。実機操作・iOSビルドは未確認。
- 実ブラウザでも旧S3組＋残り1組のA達成で解禁通知・アニマルプラネット選択・プレイ開始・再読み込み後の解禁維持を確認。

# マニュアル導線・説明・装飾観客の整理 / 2026-10-17

- ヘッダーの「?」を「現場の守り方💡」に変更。読み上げ名とダイアログへの関連付けも更新。
- メニューの戻るボタンとMISSION SELECTの間に「現場を荒らす厄介なオタクを退場させろ！」を24〜36pxで追加。メニューの戻るボタンのみ文字・高さ・左右余白を80%に縮小。
- 主旨メッセージは白色。「今日の現場を選べ。」は従来の90%（PC 19.8px / スマホ18px）。
- 幅320・360・390・412・1280pxで追加メッセージの位置、24px以上の文字、戻るボタンの高さ32px・文字11.2px、ページの横はみ出しがないことをChromiumで検証。
- S評価の文言を指定どおりに変更。対応率の式は評価条件の後ろに小さな補足として独立表示。ランク計算は変更なし。
- 会場描画に重ねていた22pxの装飾観客26人とそのペンライトだけを削除。通常サイズの一般客の入退場・応援、違反者、ステージのアイドルは維持。
- Linux / Node.js 24.19.0で `npm run check`、`npm test`、`npm run build` 成功。既存16ミッション＋28件の回帰テストに加え、マニュアルの文言・補足位置、4会場×通常/隠しアイドルの描画が「背景1枚＋アイドル5人」のみであることを検証。
- Android/iOSのネイティブビルドと実機確認は今回未実施。
- ローカルHTTP/Chromiumで幅320・360・390・412・1280pxを確認。準備/プレイ両画面のヘッダー横はみ出しなし。新ボタンで開閉、補足の改行と小さい文字サイズ、プレイ中の一時停止・再開、一般客の存在を確認。pageerror 0件。Google Fontsは同じフォントのnpm配布版をテスト時のみ供給。公開コードにテスト制御は追加していない。

# v1.6 最終レビュー / 2026-10-16

- PR #7の解禁分離・保存互換性をレビュー。未解決レビュー指摘なし。
- 既存の低FPSタイマー遅延を修正。requestAnimationFrameの全経過時間を最大50msのステップで消費し、描画はフレーム毎に一度。ポーズは従来どおり停止。
- Node.js 24.19.0で `npm run check` / `npm test` / `npm run build`。全16ミッション＋28件の回帰テスト成功。新規検証は10/4/1/0.2FPSの60秒進行、120秒のバックグラウンド待機と再開。
- 公開サイト検証・マージ後の結果は別の公開記録に記載する。

# v1.6 隠しアイドルの開発用解禁を分離 / 2026-10-15

環境: Linux / Node.js 24.19.0。PR #7の `e942a37c973ac4eaebbd57dc79e98ef6f6abc90c` を基準に検証。

- 公開用 `game.js` は `DEBUG_UNLOCK=false` 固定。`npm run dev:animal` の専用サーバーだけがHTTP応答に検証用URL判定を追加する。ソース・`www/` は変更しない。
- `npm run check` / `npm test` / `npm run build` 成功。26件のNodeテスト＋全16ミッションPASS。通常4組の完全プレイでS評価を取得でき、アニマルプラネットの出現量も全4会場で通常平均の3倍以上を維持。
- 公開用ソースと生成した `www/game.js` をWeb公開・127.0.0.1・Android相当のHTTP/HTTPS localhost・iOS相当のcapacitor URL・file URLで実行し、`?unlock=animal` 付きでも未達成ならロックされることを検証。
- S評価を異なる会場・順番で1組ずつ獲得し、毎回新しいVMへ同じlocalStorageを読み直す。4組目だけで解禁通知、以後の再起動でも選択可能、S重複・finish重複では保存と通知が増えないことを検証。
- A評価、途中離脱、隠しアイドルのS評価では未達成の通常組を補完しない。破損データ・保存拒否ではクラッシュせず、次の起動で不正に解禁しない。保存拒否時は実績を次回起動へ維持できない。
- 通常／検証用の実HTTPサーバーから取得したJavaScriptで動作を確認。検証モードとURLパラメータが両方ある時だけ仮解禁。URLを外すか公開版を再起動すると元の達成状況へ戻り、仮解禁と隠しアイドルのSは通常組の保存を変更しない。応答はno-store、ソースは変更なし。
- `npm ci --ignore-scripts --no-audit --no-fund` / `npm run sync:android` / `npm run verify:android` / `npm run sync:ios` 成功。Androidの同梱19ファイルがソース・wwwと一致。iOS/Androidの同梱game.jsも公開用ソースとバイト一致。
- この環境ではAndroid APK・iOSネイティブビルド、ブラウザ描画、実機でのアプリ終了・再起動は未実施。上記の再起動は保存領域を引き継いだ新規JavaScript実行環境での回帰検証。

# v1.5 iOS確認・結果画面の修正 / 2026-10-15（Mac）

環境: macOS 26.5.2 / Xcode 26.5 / iOS Simulator 26.5（iPhone 17）/ Node.js 26.8.1。ブランチ `feat/result-faces-live-crowd`（PR #6）。

- 修正: iOSで結果画面が「もう一度」ボタン（最下部）までスクロールした状態で開いた。`showModal()` が最初のボタンへフォーカスして表示位置を動かすため、`scrollTop=0` だけでは効かない。結果ダイアログ自体にフォーカスを移して先頭から表示するよう変更（`tabindex="-1"`、`focus({preventScroll:true})`）。
- `npm run check` / `npm test`（16ミッション PASS）/ `node test-android-back.cjs`（20件 PASS）/ `npm run sync:ios` / Simulator向け xcodebuild 成功（MARKETING_VERSION 1.5.0）。
- iPhone 17 Simulator: VER. 1.5、準備画面の「タイトルへ戻る」、プレイ中の一般客の入替・横通路からの出入り、60秒終了後の「本日の退場オタク一覧」を確認。結果画面が先頭（MISSION REPORT・ランク）から表示されることを確認。
- 気づいた点（未対応）: 起動直後に数秒間、真っ黒な画面が出る（スプラッシュ画像自体は正常）。準備画面で長押しすると文字が選択される。
- 未実施: iPhone実機、可聴音。

# Web v1.5 検証 / 2026-10-14

環境: Linux / Node.js 24.19.0。基準main: `57c8dfa920bc9ce1b9b284935b1fdf2c5100b2da`。

- `npm run check`、`npm test`、`npm run build` 成功。
- 4会場×4グループの60秒完走、見逃し・誤認ゼロでS、顔別合計＝種類別合計＝退場人数を検証。
- モッシュの2人を別の顔で各1人記録。黒TとピンクTの混在、一斉退場、重複確保の防止、未確保0人、再挑戦時のクリアを検証。
- 一般客の観覧・入退場・個体入替、人数上限、枠の重複なし、得点／見逃し／脱退への影響なし、ポーズ時の全アニメーション停止を検証。
- 一般客と違反者が重なった際は違反者を選択。一般客だけのタップは誤認になることを検証。
- ローカルHTTPでChromium 153を使用し、幅360/390/412/1280pxでDOM・Canvas表示を検証。7カード、全顔画像に描画内容あり、横はみ出しなし、顔別合計一致、再挑戦を確認。pageerror 0件。テスト時だけ状態制御を追加し、公開コードにはデバッグ用の入口を追加していない。
- 外部の確認用ブラウザはlocalhostへ接続できないため、公開後の検証は未実施。GitHub pushも自動承認レビューで公開許可未確認として停止。
- 表示テストでは外部取得の影響を分離するため、Google Fontsと同じフォント（Noto Sans JP / DotGothic16）のnpm配布版をテスト用リクエストで供給。製品のフォント取得方法は変更していない。
- 初回の実Canvas確認で一般客の影描画に引数不足を検出・修正し、再確認でエラーなし。
- Android/iOS実機、新たなネイティブビルド、可聴音の確認は未実施。

# タイトル画面の追加 / 2026-10-11

ブランチ `web/title-screen`（`web/mobile-safe-area` から分岐）。Web版・アプリ版共通。

- 画面構成を「タイトル → 準備画面（会場・アイドル選択）→ ゲーム」に変更。ゲームのルール・得点・画像14点は変更なし。
- タイトル: 既存の `security-team.png` を縮小・減色せずそのまま使い、ファミコン風の枠・ドットフォントのロゴ・点滅カーソル・走査線で演出。
- 「音ありで はじめる／音なしで はじめる」を選択。最初のタップで音を有効にするため、iOSの音声制限にも対応。キーボードは↑↓とEnter/Space。
- タイトルにHI-SCORE（全現場の最高得点）を表示。記録がない場合は「60びょうの げんばしょうぶ」。
- 準備画面からキービジュアルとタイトル見出しを外し、MISSION SELECTから始まる構成に。左上のロゴはタイトルへ戻る（従来どおりページ再読み込み）。
- 結果画面の「別の現場を選ぶ」は準備画面へ戻る（タイトルには戻らない）。
- `npm run check` / `npm test`（16ミッション PASS）/ `npm run build` 成功。
- ブラウザ（375×812・デスクトップ幅）: タイトル表示、音なし→準備画面、↓↑→Enterで音ON→準備画面、コンソールエラーなしを確認。
- iOS Simulator（iPhone 17）: タイトル表示、HI-SCORE表示、「音ありで」→準備画面で「音 ON」になることを確認。可聴音は未確認。

# スマホのセーフエリア対応（案A）/ 2026-10-11

ブランチ `web/mobile-safe-area`（`ios/project` から分岐）。`style.css` 末尾にのみ追加。ゲームロジック・Canvasサイズ・画像は変更なし。

- ヘッダーに `env(safe-area-inset-top)` の余白、フッターとプレイ画面下端に `env(safe-area-inset-bottom)` の余白を追加。
- 幅760px以下のプレイ中は、制圧ゲージ／一斉退場ボタンを画面下端（ホームバーの上）に配置。Canvasの大きさは従来どおり。
- PCブラウザ等セーフエリアのない環境では env() が0になり、従来と同じ表示。
- `npm run check` / `npm test`（16ミッション PASS）/ `npm run sync:ios` / Simulator向け xcodebuild 成功。
- iPhone 17 Simulator: タイトル・プレイ画面でヘッダーがDynamic Islandと重ならないこと、ゲージ／ボタンが下端にあること、違反者タップで退場1人・100点になることを確認。
- 既知: メニューを下へスクロールすると、本文がステータスバーの下を通る（WebViewの通常動作）。
- 未実施: 横向き、iPhone SE等の小型端末、実機、PCブラウザでの目視確認。

# iOSプロジェクト生成 / 2026-10-11

環境: macOS 26.5.2 / Xcode 26.5 (17F42) / iOS Simulator 26.5（iPhone 17）/ Node.js 26.8.1 / Capacitor 8.5.3。ブランチ `ios/project`。

- `npm ci` / `npm run check` / `npm test`（16ミッション PASS）/ `npm run build`（www 18ファイル）成功。
- `npx cap add ios` → `npm run sync:ios` 成功。Capacitorのバージョンは変更なし。
- `xcodebuild ... -sdk iphonesimulator CODE_SIGNING_ALLOWED=NO build`: **BUILD SUCCEEDED**（警告はappintentsmetadataprocessorの情報メッセージのみ）。
- アプリ内 `public/` は www と同一（Capacitorが追加する cordova.js / cordova_plugins.js を除く）。
- Simulator（iPhone 17）でインストール・起動。タイトル画面（画像・VER. 1.4表示）、会場/アイドル選択画面、「警備を開始する」→カウントダウン→プレイ画面の表示を確認。
- **要対応**: タイトル画面・プレイ画面とも、ヘッダー（ロゴ・音OFF・?ボタン）がステータスバー／Dynamic Islandと重なる。`viewport-fit=cover` 指定に対しヘッダーの safe-area-inset 余白がないため。ゲームのCSSは今回変更していない（QAチェックリスト #6 に該当）。
- 未実施: 60秒プレイの完走・結果画面、音、中断/復帰、保存、iPhone実機QA、署名、Archive、TestFlight。

# Androidビルド基盤 / 2026-10-11

Android生成・依存関係固定・Web同梱の検証結果は [ANDROID_BUILD_QA.md](ANDROID_BUILD_QA.md)。以下はWeb版の過去記録。

# v1.4 公開確認 / 2026-10-03

- 追加指定により黒Tシャツ抽選を35%（既存65%）に変更。対象5行為、最前/繋がりの除外は維持。

- GitHub mainへv1.4を反映。リリースコミット: 12350e819a81f97baee8f93a0881381b466dd2a2。
- GitHub Pages workflow #5成功。公開URL: https://kmc48.github.io/dol-genba-security/
- 公開ブラウザでVER. 1.4、IDOL SECURITY、警備開始、羊マークの黒Tシャツ投げキャラと既存キャラの同時表示を確認。
- 音OFF→ON操作を確認。取得したブラウザログにはゲーム由来のエラーなし（拡張機能由来のエラーは別）。実際の可聴音・スマートフォン実機は未確認。
- 旧ロゴの未使用security-team.jpegを削除。現在はsecurity-team.pngを使用。
- npm run check / npm test（16ミッション）/ npm run build成功。
- 以下は過去の確認履歴。Android/iOSビルド・署名・ストア申請は未実施。

# 黒Tシャツの行為別差分 / 2026-10-03
- 投げ・モッシュ・乱入にそれぞれ専用画像を追加。画像14点、Web出力18ファイル。
- npm test成功：既存キャラと新差分の共存、専用sprite 11/12/13、最前管理/繋がりの除外、16ミッションを検証。
- Canvasで投げ姿勢と飛翔ライト、モッシュの身体接触、乱入の走り姿を確認。乱入は進行方向に応じて左右反転。
- 透過alpha・切り出し範囲・ビルドを確認。確認版作成時点では公開反映未実施（現在の公開状況は冒頭参照）。

# v1.4の検証 / 2026-10-03

- npm test成功：4会場×4グループの60秒完走。全16通りで見逃し・誤認ゼロの場合S。
- ランクの90/70/40%境界、誤認2/5/9回境界、Sへの見逃しゼロ制約、脱退時S/A不可、出現0人のDを検証。
- 5ランクの画像パス・alt・称号との対応、終了時の未対応モッシュ2人計上、繋がりの脱退と減点、終了処理の重複防止を検証。
- 全会場・全種類で「寿命+0.5秒」の出現打ち切り境界を検証。
- 対象5種類で黒Tシャツと既存差分の共存、最前/繋がり/通常ファンを置換しないことを検証。
- ゲーム本体のCanvas描画で追加キャラ、身体衝突、光害ライト、4会場のステージと最前列を確認。
- npm run check / npm run build成功。Web出力18ファイル。画像14点のSHA-256を更新。
- 黒Tシャツ差分をセンターパート・ネックレスなし・白い羊の頭部マークへ更新し、Canvasの実表示サイズで確認。
- 確認版作成時点では公開反映・実ブラウザ未確認。Android/iOS実機は引き続き未確認。

# v1.3 確認用の検証
確認用2: 繋がりの寿命4秒、3.95秒では生存・4秒超で見逃し、減点の重複防止、200点から−800点、誤認後の負数維持、ポーズ中の脱退演出停止、脱退後4人、結果画面、再挑戦で5人に復帰をNode VMで検証。一斉退場による確保時は脱退せず、通常キャラの見逃しでも脱退しないことを確認。16ミッションと4会場の最前列制約も通過。
最前管理と繋がりの新しい金髪スプライト、4秒の残り時間表示、見逃し前後のステージをゲーム本体のCanvas描画で画像化。
2026-10-03 (JST): Node VMの16ミッション回帰テスト、最前列満席時の出現停止と空き枠への再出現を4会場で確認。構文検証、www/のビルド成功。
ゲーム本体のCanvas描画で4会場のアイドル足元と大きさ・最前管理・新警備員を目視確認。トップ確認画像は原画像とCSSの切り出し範囲を再現したレイアウト。
v1.3として公開作業を実施。実ブラウザとAndroid/iOS実機確認は未実施。

# QA状況

## 確認済み
2026-10-02: 構文と素材参照、4会場×4グループの60秒終了・集計・再挑戦、誤認・一斉退場・コンボをNode VMで検証。
モッシュの接近/接触/反動パラメータ、両側からの選択、2人分計上。乱入者の移動と追跡。繋がりの1回限定、混雑時枠、確保/見逃し後の再出現防止、1000/3000点、リトライでの初期化。
Canvasを画像化してモッシュ接触/離反、双方向ハートを目視確認。
`npm test`は模擬DOM/Canvasを使うゲームロジックテスト。実ブラウザ/実機の代替ではない。

## 未確認・次の必須QA
- [ ] Android Chrome/WebView、iPhone Safari/WKWebView実機
- [ ] 360/390/412px、safe-area、向き、タップ領域と重なり
- [ ] 全16ミッションの人間による難度調整
- [ ] 画面ロック/着信/バックグラウンドの時間と音声停止・復帰
- [ ] Android戻るボタン、iOS音声再開、消音・イヤホン
- [ ] 保存不可、容量不足、アプリアップデート後の保存
- [ ] オフライン、低FPS、長時間プレイ
- [ ] Release署名ビルド、TestFlight/内部テストで起動

既知課題: dtを最大0.05秒に制限しているため、極端に低FPSだと60秒が実時間より長くなる。停止時間を除いた単調時計への移行を検討する。

## 2026-11-27 夜明けレイズ追加・現場選択の見出し変更（feat/yoake-raise）
- `npm test`：38件すべて成功。夜明けレイズを4会場で確認（20秒で大量発生が始まる／大量発生後の新しい違反者はすべて投げ／20秒前は3種類以上が混在／繋がりは1回だけ・20秒前／全員を止めればS評価になる）。大量発生後40秒間の投げは78人（地下ライブハウス）〜138人（スタジアム）。
- `test-android-back.cjs`：隠しアイドルのカードが6番目になったため、カード位置の指定を4→5に更新。
- `node test-sharing.cjs`・`node test-ads.cjs`：成功。`npm run build`：成功。
- ブラウザ（アプリ内ブラウザ、375×812）で見出し「今日の防衛する現場を選べ。」とアイドル選択（夜明けレイズ→？？？の順）、20秒経過後に投げが大量発生する画面を目視確認。
- 未確認：Android/iOS 実機、難易度の人間による調整。

## 2026-11-27 夜明けレイズ：大量発生前の「イエッタイガー！」（feat/yoake-shout）
- `npm test` 成功（38件＋ゲームロジック）。夜明けレイズを4会場で確認：叫びは18.8〜18.9秒に1回だけ、大量発生（20秒）より前、叫ぶのはサイリウム投げで客席の後ろ半分、案内文に「イエッタイガー！」、吹き出し描画中も drawGame がエラーなし。`node --test test-sharing.cjs` 成功。
- ブラウザ（375×812）で、確認用に requestAnimationFrame の時計を叫びの0.25秒後で止め（ページ内の一時的な差し込み。ソースは変更なし）、後ろ側のサイリウム投げの頭上に吹き出し「イエッタイガー！」が隠れずに出ることを目視確認。最初の版は画面上部の告知が吹き出しを隠したため、告知をやめ、叫ぶオタクを後ろ半分に出すよう修正。
- 未確認：音（音なしで確認）、Android/iOS 実機。
