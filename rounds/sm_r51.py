import sys,re,io,os,glob
D=sys.argv[1].rstrip('/')+'/'; P=sys.argv[2].rstrip('/')+'/'; T='2026-12-31'; S='https://supportnear.com/'
rd=lambda f:io.open(f,encoding='utf-8').read()
new=[]; ch=set()
for p in glob.glob(D+'[cs]/*.html')+glob.glob(D+'country/*.html'):
    r=p[len(D):-5]; h=rd(p)
    if not os.path.exists(P+r+'.html'):
        if r.endswith('.en') and 'noindex' not in h: new.append(r)
    elif re.search(r'<html lang="(de|it)"',h): ch.add(S+r)
for n in ('main','needs','places','en'):
    f=D+'sitemap-%s.xml'%n; s=rd(f)
    s=re.sub(r'(<loc>([^<]+)</loc><lastmod>)[^<]+',lambda m:m[1]+T if m[2] in ch else m[0],s)
    if n=='en':
        add=''.join('<url><loc>%s%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>\n'%(S,r,T,'0.4' if '-' in r else '0.3') for r in sorted(new) if '<loc>%s%s</loc>'%(S,r) not in s)
        s=s.replace('</urlset>',add+'</urlset>')
    io.open(f,'w',encoding='utf-8').write(s)
f=D+'sitemap.xml'; s=rd(f); s=re.sub(r'(sitemap-(?:main|needs|places|en)\.xml</loc><lastmod>)[^<]+',r'\g<1>'+T,s); io.open(f,'w',encoding='utf-8').write(s)
print('nuevas .en',len(new),'con fecha',len(ch))
