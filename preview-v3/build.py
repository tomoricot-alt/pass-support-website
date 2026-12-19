import re,base64,html,os,mimetypes
R='/tmp/claude-0/s/985470882816/scratchpad/wt/'
O='/tmp/claude-0/s/985470882816/scratchpad/build/'
def page(n):
    h=open(R+f'v3/{n}.html',encoding='utf8').read()
    css=open(R+f'v3/css/v3-{n}.css',encoding='utf8').read()
    js=open(R+'v3/js/v3-core.js',encoding='utf8').read()
    h=re.sub(r'<link rel="stylesheet" href="css/v3-%s.css">'%n,lambda m:'<style>'+css+'</style>',h)
    h=h.replace('<script src="js/v3-core.js"></script>',lambda_js(js) if False else '<script>'+js.replace('</script','<\\/script')+'</script>')
    def img(m):
        p='/tmp/claude-0/s/985470882816/scratchpad/small/'+m.group(2)
        mt='image/webp' if p.endswith('webp') else 'image/jpeg'
        return m.group(1)+'="data:%s;base64,%s"'%(mt,base64.b64encode(open(p,'rb').read()).decode())
    h=re.sub(r'(src|href)="\.\./images/([^"]+)"',img,h)
    h=h.replace('href="index.html"','href="#top"')
    return h
pages={n:page(n) for n in 'abc'}
for n,h in pages.items():
    open(O+f'{n}.html','w',encoding='utf8').write(h); print(n,len(h))
meta={
'a':('A案','白基調・企業メッセージ軸','純白とウォームストーンの余白、左レール「+」見出しの2ゾーン編集設計、軽やかなスクロール演出。先進的で洗練されたコーポレート像。','Meatus'),
'b':('B案','暗色・静謐・30年の物語軸','漆黒〜濃炭の画面に食の写真が温かく浮かぶ世界観。PC縦書き明朝体で30年の物語を綴る。','about-f'),
'c':('C案','法人向け課題解決・営業導線軸','課題→Before/After→サービス→FAQ→相談へ一直線。法人担当者が迷わない営業導線。','会計レスキュー')}
tabs=''.join(f'<button class="t" data-k="{k}">{m[0]}</button>' for k,m in meta.items())
info=''.join(f'''<div class="inf" data-k="{k}" hidden><b>{m[0]}｜{m[1]}</b><p>{m[2]}</p><p class="ref">参考サイト（{m[3]}）：<span>URL未確認のためリンク未設定（正式URLをご指定ください）</span></p></div>''' for k,m in meta.items())
frames=''.join(f'<iframe class="f" data-k="{k}" hidden srcdoc="{html.escape(pages[k],quote=True)}" title="{meta[k][0]}"></iframe>' for k in meta)
portal=f'''<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>パスサポート V3 比較プレビュー</title>
<style>*{{box-sizing:border-box}}body{{margin:0;font:14px/1.6 system-ui,"Noto Sans JP",sans-serif;background:#eee;color:#222;display:flex;flex-direction:column;height:100vh}}
header{{background:#fff;border-bottom:1px solid #ccc;padding:8px 12px}}h1{{font-size:14px;margin:0 0 6px}}
.bar{{display:flex;gap:6px;flex-wrap:wrap;align-items:center}}.t,.d{{border:1px solid #333;background:#fff;padding:6px 14px;border-radius:6px;font:inherit;cursor:pointer}}
.t.on,.d.on{{background:#222;color:#fff}}.sp{{margin-left:auto}}.inf p{{margin:2px 0;font-size:12px}}.ref span{{color:#b00}}
main{{flex:1;min-height:0;display:flex;justify-content:center;background:#ddd}}.f{{border:0;background:#fff;width:100%;height:100%}}main.mob .f{{width:390px;max-width:100%;box-shadow:0 0 12px #0004}}
.note{{font-size:11px;color:#666}}</style></head><body><header><h1>株式会社パスサポート｜V3 3案 比較プレビュー（本人限定・非公開）</h1>
<div class="bar">{tabs}<span class="sp"><button class="d on" data-w="pc">PC幅</button> <button class="d" data-w="sp">スマホ幅(390)</button></span></div>{info}
<div class="note">各案はページ全体をスクロール可。フォームは非送信のデモです。</div></header><main id="m">{frames}</main>
<script>var K='a';function show(k){{K=k;document.querySelectorAll('[data-k]').forEach(function(e){{if(e.dataset.k)e.hidden=e.classList.contains('t')?false:e.dataset.k!==k;if(e.classList.contains('t'))e.classList.toggle('on',e.dataset.k===k)}})}}
document.querySelectorAll('.t').forEach(function(b){{b.onclick=function(){{show(b.dataset.k)}}}});
document.querySelectorAll('.d').forEach(function(b){{b.onclick=function(){{document.getElementById('m').classList.toggle('mob',b.dataset.w==='sp');document.querySelectorAll('.d').forEach(function(x){{x.classList.toggle('on',x===b)}})}}}});show('a')</script></body></html>'''
open(O+'portal.html','w',encoding='utf8').write(portal);print('portal',len(portal))
