# V3 仮サイト（Cloudflare Pages）デプロイ手順
構成: `preview-v3/site` がそのまま公開ディレクトリ（ビルド不要）。`/`=提案トップ、`/a/` `/b/` `/c/`=各案。
アクセス制限: `site/functions/_middleware.js` のBasic認証。`PREVIEW_USER` / `PREVIEW_PASS` 未設定なら全拒否(503)。
noindex: meta robots + `_headers`(X-Robots-Tag) + `robots.txt`。フォームは外部送信なし。

## 新規Pagesプロジェクト（既存本番プロジェクトは触らない・無料枠）
1. Cloudflare > Workers & Pages > Create > Pages > Connect to Git（または Direct Upload で `preview-v3/site` をアップロード）
2. Git連携の場合: Production branch=`claude/clever-dirac-1b8pa8`、Root directory=`preview-v3/site`、Build command=なし、Output directory=`/`
3. Settings > Variables and Secrets に `PREVIEW_USER` / `PREVIEW_PASS` を Secret として登録（Production/Preview両方）→ 再デプロイ
4. 確認: 認証なし=401、認証あり=200
