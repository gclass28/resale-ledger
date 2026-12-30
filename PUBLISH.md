# GitHub公開ガイド

## 公開前
- ZIPを展開する
- LICENSEの著作権者名を確認し、必要なら自分の希望する公開名に変更する
- 実際の在庫CSVや個人情報をリポジトリに含めない
- index.htmlを開いて動作を確認する

## ブラウザだけで公開
1. https://github.com/new を開き、アカウントにログインする。
2. Repository name に `resale-ledger` を入力する。説明の例：`A local-first inventory and profit calculator for small resellers.`
3. Visibility を Public にする。
4. 既存のREADME・LICENSEを使うため、初期READMEなどの自動追加は不要。Create repositoryを選択する。
5. 空のリポジトリでアップロード用リンクを開くか、Add file → Upload files を選択する。
6. 展開した resale-ledger ディレクトリ内のファイルをアップロードする。ZIPそのものではなく中身を登録する。隠しファイル・ディレクトリ（.gitignore、.github/workflows/test.yml）も含める。ウェブ画面で難しい場合は下記のGitを使う。
7. コミットメッセージ例：`Initial release of Resale Ledger`。Commit changesを選択。
8. READMEが表示され、LICENSEとソースが公開されていることを確認する。

## Gitを使う場合
Gitをインストールし、空の公開リポジトリを作成したうえで、展開した resale-ledger ディレクトリで実行します。YOUR-USERNAME は自分のGitHubユーザー名に置き換えてください。

```bash
git init
git add .
git commit -m "Initial release of Resale Ledger"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/resale-ledger.git
git push -u origin main
```

Gitの名前・メール設定やGitHub認証が必要になることがあります。GitHub Actionsが有効なら、Actionsタブでテスト結果を確認できます。

## GitHub Pagesでアプリも公開（任意）
公開リポジトリの Settings → Pages で、Source に Deploy from a branch、Branch に main、フォルダに / (root) を選択して保存します。公開処理完了後、Settings → Pages に表示されるURLを開いて確認してください。公開URLは通常 https://YOUR-USERNAME.github.io/resale-ledger/ です。利用者の在庫データはそれぞれのブラウザに保存されます。

## Claude支援プログラムの申請
公開したリポジトリへの実際の貢献がGitHubアカウントに紐づいていることを確認し、申請画面を再読み込みしてください。新規リポジトリ作成だけで審査要件を満たすことは保証できません。申請時にはプログラムの現行要件を確認し、実際の利用者数、貢献、活動内容のみを正確に記載してください。

プロジェクト説明例（実際に公開し、自分で保守する場合）：

> Resale Ledger is an early-stage open-source inventory and profit calculator for small independent resellers, inspired by the practical challenges of managing acquisition costs, selling fees, and inventory in a small retail business. It runs locally in the browser and includes CSV import/export, inventory tracking, and automated tests. I plan to maintain and improve the project through feedback and contributions. There are currently no verified usage or adoption metrics.

Claudeの利用目的例：

> I would use Claude Code to improve the project's reliability, expand test coverage, review security and accessibility, maintain bilingual documentation, and develop features such as sales history and English-language support. I intend to use the subscription for ongoing open-source maintenance and development.

架空の利用者数やスター数、既存の貢献実績は記載しないでください。
