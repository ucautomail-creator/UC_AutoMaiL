# UC_AutoMaiL 公式サイトの下書き

DS版・BP版のチュートリアル、練習用CSV、誤差評価の考え方、Letter・Full Paper・Tech. Noteを案内する静的サイトです。`index.html` をブラウザーで開くと確認できます。

`css/` にスタイル、`js/` にメニュー・コピー・評価グラフの処理、`images/` に画面例を収録しています。配布用のCSVとPDFは `data/` と `papers/` にあります。相対パスで参照するため、GitHub Pagesで公開する際もリポジトリ配下のURLで使えます。

## 掲載資料

- DS版はPyPIの `0.4.1a3`、BP版はGitHub Releasesの `0.1.3` を案内します。 [開発元](https://github.com/okamasaya/DIY_AutoML)
- Iris、月次需要、欠損ありの月次需要は開発元の練習用データです。 [参照データの出典](https://github.com/okamasaya/DIY_AutoML/tree/main/data/reference) · [月次需要の説明](https://github.com/okamasaya/DIY_AutoML/tree/main/data/samples/bp)
- AirPassengersのグラフは `data/air-passengers-evidence.csv` の3か月先、3保留期間の39行を使います。データの並びは `js/forecast-data.js` の冒頭に記載しています。 [評価条件と全予測先の記録](https://github.com/okamasaya/DIY_AutoML/blob/f8441ec2766ddc1543771bdb76576ce200f92451/docs/EXPERIMENT_FAILURES.md)
- `papers/` には作業時点のLetter、Full Paper改訂稿、Tech. Note改訂稿を収録しています。 [論文原稿の案内](https://github.com/okamasaya/DIY_AutoML/tree/main/docs/alpha)
