# ColorBattle

塗り分け対戦ゲームの開発プロジェクトです。

## 開発環境

- Visual Studio Code（Mac）
- ブラウザ上での動作確認

## 使用するプログラミング言語

- HTML
- CSS
- JavaScript

## フォルダ構成

- `index.html`：ホーム画面のHTML
- `css/home.css`：ホーム画面のレイアウトとスタイル
- `css/style.css`：ゲーム画面のレイアウトとスタイル
- `js/main.js`：ゲーム全体の初期化処理
- `js/config.js`：画面サイズなどの基本設定
- `js/assets.js`：画像素材の読み込み先
- `assets/home/`：ホーム画面のイラスト
- `assets/board/`：画板の土台画像、塗装用線画
- `assets/reference/`：番号付きの見本画像
- `assets/judging/`：正しい色の範囲を判定するための画像3枚
- `assets/palette/`：パレットの画像素材
- `assets/brushes/`：小・中・大の筆の画像素材
- `assets/ui/`：タイマーや所持金などのUI素材
- `assets/backgrounds/`：ゲーム画面の背景素材
- `assets/images/`：その他の画像素材

ホーム画面には完成済みのイラストを表示します。ゲーム用の画像素材は未配置のため、
ゲーム画面には未配置であることを示すレイアウト領域のみを表示します。
判定用画像は表示せず、`assets/judging/`へ今後配置します。

## 今後の開発予定

- イラスト素材の配置
- 画面への素材表示
- 塗装機能の実装
- 色判定機能の実装
- 対戦ルールとスコアの実装
