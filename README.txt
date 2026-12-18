# RION DETECTIVE PWA

無料でホーム画面に追加できる、インストール型Webアプリ版です。

## 重要
PWAとしてインストールするにはHTTPSで公開する必要があります。ZIP内のファイルをそのまま端末で開くだけではインストールできません。HTTPS要件とWeb App Manifestが必要です。

## 無料公開の手順（例：GitHub Pages）
1. GitHubで無料アカウントを作成し、新しい公開リポジトリを作成。
2. ZIPを展開し、中のファイル一式（index.html、manifest.webmanifest、sw.js、iconsフォルダ）をリポジトリ直下へアップロード。
3. Repository Settings → Pages → Deploy from a branch → main / root を選択して保存。
4. 公開された `https://ユーザー名.github.io/リポジトリ名/` をChromeで開く。

## Androidへの追加
1. AndroidのChromeで公開URLを開く。
2. 画面の「アプリをインストール」またはChromeメニューの「アプリをインストール」を選ぶ。
3. ホーム画面にRION DETECTIVEのアイコンが追加される。

## PCへの追加
ChromeまたはEdgeで公開URLを開き、アドレスバーのインストールアイコン、またはメニューの「アプリをインストール」を選びます。

## 実装
- 既存ゲーム機能（理諳、事件、ミッション、探索、UNIT-01、記録）
- Web App Manifest
- 192px / 512px アプリアイコン
- Service Workerによるキャッシュ・オフライン起動
- localStorageによる端末内セーブ

## 制限
- このZIPは公開用アプリ一式であり、まだインターネット上に公開されていません。
- AI自由会話、GPS実地イベント、複数端末同期は未実装です。
- 初回アクセスとインストールにはインターネット接続が必要です。
