# -*- coding: utf-8 -*-
"""R51 (31-dic-2026): aleman e italiano, telefonos, sanidad privada fuera, datos viejos al final. Sobre index.template.html (una vez)."""
import io, json, re, os
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(A)
p = os.path.join(R, 'index.template.html'); s = io.open(p, encoding='utf-8').read()
assert 'T.de = {' not in s, 'ya aplicado'
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
packs = {}
for l in ('de', 'it'):
    t, side = {}, {}
    for ln in io.open(os.path.join(R, 'i18n_src', l + '.tsv'), encoding='utf-8').read().split('\n'):
        if not ln: continue
        k, v = ln.split('\t', 1)
        if k[0] == '@': side[k[1:]] = json.loads(v)
        else: t[k] = v
    packs[l] = (t, side)
J = lambda o: json.dumps(o, ensure_ascii=False)
# idiomas
sub("""  {code:'zh', name:"Chinese", native:"中文"}\n""", """  {code:'zh', name:"Chinese", native:"中文"},\n  {code:'de', name:'German', native:'Deutsch'},\n  {code:'it', name:'Italian', native:'Italiano'}\n""")
i = s.index('const SUB = {')
s = s[:i] + ''.join('T.%s = {\n%s\n};\n' % (l, ',\n'.join('  %s:%s' % (J(k), J(v)) for k, v in packs[l][0].items())) for l in packs) + s[i:]
for n in ('SUB', 'LBL', 'FOR_LBL'):
    a = s.index('const %s = {' % n); b = s.index('\n  en:', a) if '\n  en:' in s[a:a + 200] else s.index('\n en:', a)
    s = s[:b] + ''.join('\n  %s:%s,' % (l, J(packs[l][1][n])) for l in packs) + s[b:]
sub("  IR:'fa',AF:'fa',\n", "  IR:'fa',AF:'fa',\n  DE:'de',AT:'de',LI:'de',CH:'de',\n  IT:'it',SM:'it',VA:'it',\n")
sub("bn:'bn-BD',zh:'zh-CN'};", "bn:'bn-BD',zh:'zh-CN',de:'de-DE',it:'it-IT'};")
sub("const SHOW_CC={de:'DE AT LI',", "const SHOW_CC={de:'DE AT LI CH',"); sub("fr:'FR BE CH SN", "fr:'FR BE SN")
SYN = {'de': 'hunger essen=food mahlzeit=food brot=food tafel=food schlafen=shelter bett=shelter nacht=shelter obdachlos=shelter notschlafstelle=shelter kalt=warm warm=warm wlan=warm laden=warm dusche=hygiene waschen=hygiene toilette=hygiene klo=hygiene arzt=health krank=health medikament=health schmerz=health anwalt=legal papiere=legal asyl=legal kleidung=clothes jacke=clothes schuhe=clothes wasser=water durst=water hilfe=social sozialamt=social',
       'it': 'fame=food mangiare=food cibo=food pane=food mensa=food dormire=shelter letto=shelter notte=shelter dormitorio=shelter freddo=warm caldo=warm wifi=warm caricare=warm doccia=hygiene lavarsi=hygiene bagno=hygiene medico=health malato=health medicina=health dolore=health avvocato=legal documenti=legal asilo=legal vestiti=clothes giacca=clothes scarpe=clothes acqua=water sete=water aiuto=social assistente=social'}
syn = {l: {w.split('=')[0]: (w.split('=') + ['food'])[1] for w in v.split()} for l, v in SYN.items()}
sub('const SYN = {"en": {', 'const SYN = {"de": %s, "it": %s, "en": {' % (J(syn['de']), J(syn['it'])))
# 20 -> 22 idiomas (solo en las tres frases que lo dicen)
def n22(m):
    v = m.group(0); v2 = re.sub(r'(?<![\d#:])20(?=\D)', '22', v).replace('۲۰', '۲۲')
    return v2
s, c = re.subn(r'''["'](?:wel\.p|pass\.txt|hero\.m3)["']\s*:\s*"(?:[^"\\]|\\.)*"''', n22, s); print('22 idiomas en', c, 'textos')
s = s.replace('in 20 languages', 'in 22 languages')
k = s.index('<link rel="alternate" hreflang="zh" href="https://supportnear.com/zh/">'); z = '<link rel="alternate" hreflang="zh" href="https://supportnear.com/zh/">'
s = s[:k + len(z)] + ''.join('\n<link rel="alternate" hreflang="%s" href="https://supportnear.com/%s/">' % (l, l) for l in packs) + s[k + len(z):]
# telefonos: un solo numero, sin extension, nunca varios pegados
sub("""  n = n.split(/[;,\\/]/)[0].split(/\\s*(?:\\bext\\b|\\bx\\b|\\bposte\\b|\\bloc\\b|\\bdurchwahl\\b|#)\\.?\\s*\\d/i)[0].trim();
  const digits = n.replace(/[^+\\d]/g,'');
  if(!digits) return '';""", """  // sin «lookbehind»: los iPhone de antes de iOS 16.4 no lo entienden y se quedarian sin app
  n = n.split(/[;,\\/|\\n]|\\s(?:or|o|ou|und|oder|y|e)\\s/i)[0].replace(/([^a-z])(?:ext|x|poste|local|loc|int|durchwahl|telefaks|fax|#|\\*)\\.?:?\\s*\\d[\\s\\S]*$/i,'$1').trim();
  // «+22379536011 +22365155757»: solo el primero; «4446523-3794328120»: igual
  const two=n.indexOf('+',1); if(two>4) n=n.slice(0,two);
  const hy=/^(\\d{7,})\\s*-\\s*\\d{7,}/.exec(n); if(hy) n=hy[1];
  let digits = n.replace(/[^+\\d]/g,'').replace(/(?!^)\\+/g,'');
  if(/^\\+1\\d{11,}$/.test(digits)) digits=digits.slice(0,12);
  if(!digits || digits.replace('+','').replace(/^00/,'').length>15) return '';""")
sub("  const call = p.phone\n", "  const call = (p.phone && telP(p))\n")
sub("+(p.phone?' <a href=\"'+esc(telP(p))+'\">'", "+(p.phone&&telP(p)?' <a href=\"'+esc(telP(p))+'\">'")
sub("""kv(I.phone,t('ui.phone'),'<a href="'+esc(telP(p))+'" dir="ltr">'+esc(fmtPhone(p.phone))+'</a>'""", """kv(I.phone,t('ui.phone'),(telP(p)?'<a href="'+esc(telP(p))+'" dir="ltr">'+esc(fmtPhone(p.phone))+'</a>':'<bdi dir="ltr">'+esc(p.phone)+'</bdi>')""")
sub("+(p.phone?'<a class=\"btn '+(nightNow()", "+(p.phone&&telP(p)?'<a class=\"btn '+(nightNow()")
sub("+(p.phone?'<a class=\"btn btn--ghost\" href=\"'+esc(telP(p))", "+(p.phone&&telP(p)?'<a class=\"btn btn--ghost\" href=\"'+esc(telP(p))")
# sanidad privada y dentistas: no son ayuda gratuita (igual que las paginas de ciudad)
priv = re.search(r"_PRIV = re\.compile\(r'(.*?)'\s*\n\s*r'(.*?)', re\.I\)", io.open(os.path.join(R, 'city_pages.py'), encoding='utf-8').read(), re.S)
sub("function notHelp(p){\n", "const PRIV_RE = /%s/i;\nfunction notHelp(p){\n  if(p.cat==='health' && (/^(dentist|audiologist|company)$/.test(p.sub||'') || PRIV_RE.test(p.name||''))) return true;   // R51\n" % (priv.group(1) + priv.group(2)))
# datos viejos: mas de 3 anos sin tocar ceden el sitio dentro de su franja de distancia
sub("+ (officeLike(p)?900:0) + confBoost(p,vs)", "+ (officeLike(p)?900:0) + stale(p) + confBoost(p,vs)")
sub("// franjas por minutos andando", """// R51: lo que lleva mas de 3 anos sin revisar va despues de lo reciente (mas de 6, aun mas atras).
// Un hospital, una biblioteca o una fuente no se mueven: a esos no se les aplica.
function ageMonths(p){ if(!p.ts) return 0; const n=new Date(); return (n.getFullYear()*12+n.getMonth())-(Math.floor(p.ts/100)*12+(p.ts%100)-1); }
function ages(p){ return !p.auto && !/^(hospital|library|toilets|drinking_water)$/.test(p.sub||''); }
function stale(p){ if(!ages(p)) return 0; const m=ageMonths(p); return m>72?1100:m>36?600:0; }
// franjas por minutos andando""")
sub("esc(t('ui.upd',{d:when}))+'</span>'", "esc(t('ui.upd',{d:when}))+(cls==='age-old'&&p.phone&&ages(p)?' · '+esc(t('ui.old')):'')+'</span>'")
io.open(p, 'w', encoding='utf-8').write(s)
