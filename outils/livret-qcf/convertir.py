# Convertit le livret .odt en un fichier texte par leçon (syntaxe du site Kitab wa Hikmah)
import sys,re,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fonts import *
from fontTools.ttLib import TTFont
SRC=sys.argv[1]; OUT=sys.argv[2]; QPC=sys.argv[3]
S=Styles(SRC)
root=ET.parse(SRC+'/content.xml').getroot()
body=root.find(q('office:body')).find(q('office:text'))
CMAP={}
def cmap(key):
    if key not in CMAP:
        if key.startswith('v1-'): p=QPC+'/mushaf/QCF_P%03d.TTF'%int(key[3:])
        else: p=QPC+'/mushaf-v2/QCF2%03d.ttf'%int(key)
        CMAP[key]=set(TTFont(p).getBestCmap()) if os.path.exists(p) else set()
    return CMAP[key]
def qcfkey(font):
    if not font: return None
    m=re.match(r'QCF_P(\d{3})$',font)
    if m: return 'v1-%d'%int(m.group(1))
    m=re.match(r'QCF2(\d{3})$',font)
    if m: return '%d'%int(m.group(1))
    return None
used={}   # clé -> set(car)
warn=[]
def isglyph(ch): o=ord(ch); return 0xE000<=o<=0xF8FF or 0xFB50<=o<=0xFEFF or 0xFC00<=o<=0xFDFF
def fixkey(key,ch):
    if ord(ch) in cmap(key): return key
    n=int(key.split('-')[-1])
    for alt in ([str(n)] if key.startswith('v1-') else [])+['v1-%d'%n]:
        if alt!=key and ord(ch) in cmap(alt): return alt
    warn.append('car. %04X absent de la page %s'%(ord(ch),key)); return key
# --- runs : liste de (texte, cle_qcf|None, gras, italique)
def runs_of(e, ctx, out):
    font,b,i=ctx
    tag=e.tag
    if tag in (q('office:annotation'),q('office:annotation-end'),q('text:note'),q('text:bookmark-start'),q('text:bookmark-end'),q('text:soft-page-break'),q('text:sequence-decls')):
        return
    sn=e.get(q('text:style-name'))
    if sn and tag==q('text:span'):
        f2=S.font('text',sn); font=f2 or font
        w=S.prop('text',sn,'font-weight'); b = (w=='bold') if w else b
        st=S.prop('text',sn,'font-style'); i = (st=='italic') if st else i
    if tag==q('text:s'):
        out.append((' '*int(e.get(q('text:c')) or 1),None,b,i)); 
    elif tag==q('text:tab'): out.append((' ',None,b,i))
    elif tag==q('text:line-break'): out.append(('\n',None,b,i))
    elif tag==q('draw:frame'):
        im=e.find('.//'+q('draw:image'))
        if im is not None: out.append(('\x00IMG:'+os.path.basename(im.get(q('xlink:href')))+'\x00',None,False,False))
        for p in e.iter(q('text:p')): pass
        return
    elif tag in (q('draw:custom-shape'),q('draw:line')):
        return
    if e.text and tag not in (q('text:s'),):
        out.append((e.text,font,b,i))
    for c in e:
        runs_of(c,(font,b,i),out)
        if c.tail: out.append((c.tail,font,b,i))
def para_text(p, fam='paragraph'):
    sn=p.get(q('text:style-name'))
    font=S.font(fam,sn) if sn else None
    w=S.prop(fam,sn,'font-weight') if sn else None
    st=S.prop(fam,sn,'font-style') if sn else None
    out=[]; runs_of(p,(font,w=='bold',st=='italic'),out)
    # découpe en segments qcf / normal
    segs=[]  # (texte, key|None, b, i)
    for t,f,b,i in out:
        key=qcfkey(f)
        if t.startswith('\x00IMG:'): segs.append((t,None,False,False)); continue
        for ch in t:
            if key and isglyph(ch):
                k2=fixkey(key,ch); used.setdefault(k2,set()).add(ch)
                segs.append((ch,k2,False,False))
            elif key and ch==' ':
                segs.append((ch,'SP',False,False))
            else:
                segs.append((ch,None,b,i))
    # gras/italique : seuls les lettres latines décident ; espaces, ponctuation et arabe
    # prennent le style de leurs voisins s'ils sont identiques des deux côtés
    def lettre(ch): return bool(re.match(r'[A-Za-zÀ-ÿ0-9]',ch))
    n=len(segs); prev=[None]*n; nxt=[None]*n; p=None
    for j in range(n):
        ch,k,b,i=segs[j]
        if k is None and lettre(ch): p=(b,i)
        if k: p=None
        prev[j]=p
    p=None
    for j in range(n-1,-1,-1):
        ch,k,b,i=segs[j]
        if k is None and lettre(ch): p=(b,i)
        if k: p=None
        nxt[j]=p
    for j in range(n):
        ch,k,b,i=segs[j]
        if k is None and not lettre(ch) and not ch.startswith('\x00'):
            st=prev[j] if (prev[j] is not None and prev[j]==nxt[j]) else (False,False)
            segs[j]=(ch,k,st[0],st[1])
    # espaces entre deux mots qcf de la même page -> dans le groupe
    res=[]; cur=None; buf=''
    def flush():
        nonlocal buf,cur
        if not buf: return
        if cur and cur[0]=='Q': res.append('{%s:%s}'%(cur[1],buf.strip()) + (' ' if buf.endswith(' ') else ''))
        else:
            s=buf; bb,ii=cur[1],cur[2]
            core=s.strip()
            if core and (bb or ii) and re.search(r'[A-Za-zÀ-ÿ]',core):
                mk='***' if bb and ii else ('**' if bb else '*')
                lead=s[:len(s)-len(s.lstrip())]; trail=s[len(s.rstrip()):]
                s=lead+mk+core+mk+trail
            res.append(s)
        buf=''
    for ch,k,b,i in segs:
        if k=='SP':
            if cur and cur[0]=='Q': buf+=' '; continue
            k=None
        st=('Q',k) if k else ('T',b,i)
        if st!=cur:
            flush(); cur=st
        buf+=ch
    flush()
    s=''.join(res)
    s=s.replace(' ',' ')
    s=re.sub(r'[ \t]+',' ',s)
    s=re.sub(r'\*\*\*(\s*)\*\*\*',r'\1',s)
    s=re.sub(r'(?<!\*)\*\*(\s*)\*\*(?!\*)',r'\1',s)
    s=re.sub(r'(?<!\*)\*(\s+)\*(?!\*)',r'\1',s)
    return s.strip()
AR=re.compile(r'[؀-ۿﭐ-﻿-]')
LAT=re.compile(r'[A-Za-zÀ-ÿ]')
def cell_paras(c):
    parts=[]
    for x in c:
        if x.tag in (q('text:p'),q('text:h')): parts.append(para_text(x))
        elif x.tag in (q('text:list'),q('text:list-item'),q('text:list-header')): parts+=cell_paras(x)
    return [p for p in parts if p]
SIGNES={'10000000000000130000001635832C9A':'{hafs:ـّ}','1000000000000014000000108C46FB68':'{hafs:ـۡ}',
 '10000000000000170000001A21E2A310':'{hafs:ـُ}','100000000000001900000013F45791D9':'{hafs:ـِ}',
 '100000000000001A00000019D8D4E92B':'{hafs:ـَ}','10000000000000300000001B59956FBC':'{hafs:ـٓ}',
 '100000000000004000000012E68ABD8F':'{hafs:ۛ ۛ}'}
IMAGES={'10000000000000490000005EA4C096D6':'tanwin-normal','100000000000005C0000005FFB525E98':'tanwin-decale'}
IGNORER={'10000001000003E80000019020C9E23D'}
def remplacer_images(s):
    apres=[]
    def f(m):
        n=m.group(1).rsplit('.',1)[0]
        if n in SIGNES:
            return ' '+SIGNES[n]+' '
        if n in IMAGES: apres.append('img:'+IMAGES[n]); return ''
        return ''
    s=re.sub(r'\x00IMG:([^\x00]+)\x00',f,s)
    if '( )' in s:
        m=re.search(r' (\{hafs:[^}]*\}) ',s)
        if m: s=s.replace(m.group(0),'',1).replace('( )','( '+m.group(1)+' )',1)
    s=re.sub(r'\*(\w+)\* +\*(\w+)\*',lambda m:m.group(0),s)
    s=re.sub(r'[ ]{2,}',' ',s).replace(' ,',',').replace(' .','.').replace('( ','(').replace(' )',')')
    return s.strip(), apres
def cell_text(c):
    t=' '.join(cell_paras(c))
    t,_=remplacer_images(t)
    return t.replace('/','∕').strip()
def table_lines(t):
    rows=[]
    for r in t.iter(q('table:table-row')):
        cells=[]
        for c in r:
            if c.tag==q('table:table-cell'):
                span=int(c.get(q('table:number-columns-spanned')) or 1)
                txt=cell_text(c)
                cells.append(('>%d '%span if span>1 else '')+txt)
                cells.extend(['\x01']*(span-1))
            elif c.tag==q('table:covered-table-cell'):
                cells.append('\x02')
        # enlever les places prises par un colspan, garder les rowspan comme cases vides
        cells=[x for x in cells if x!='\x01']; cells=['' if x=='\x02' else x for x in cells]
        rows.append(cells)
    longs=[c for c in t.iter(q('table:table-cell')) if len(LAT.findall(' '.join(cell_paras(c))))>150]
    if longs:
        out=[]
        for c in t.iter(q('table:table-cell')):
            out+=['\x03'+p for p in cell_paras(c)]
        return out
    alltxt=' '.join(' '.join(r) for r in rows)
    arabe=len(AR.findall(alltxt))>len(LAT.findall(alltxt))
    # lignes entièrement vides en fin de tableau : supprimées
    while rows and not any(x.strip() for x in rows[-1]): rows.pop()
    if not rows: return []
    out=[]
    for r in rows:
        if arabe: r=r[::-1]
        while len(r)>1 and r[-1]=='' : r=r[:-1]
        out.append('tab: '+' / '.join(r))
    return out
def block_lines(e):
    t=e.tag
    if t==q('text:h'):
        lv=int(e.get(q('text:outline-level')) or 1)
        s=para_text(e)
        if not s: return []
        s=s.replace('*','').replace('\n',' ')
        s=re.sub(r' +',' ',s).strip()
        return [('*%s*' if lv==4 else '**%s**')%s]
    if t==q('text:p'):
        s=para_text(e); return [s] if s else []
    if t==q('text:list'):
        out=[]
        for it in e:
            for x in it:
                if x.tag in (q('text:p'),q('text:h')):
                    s=para_text(x)
                    if s: out.append(s)
                elif x.tag==q('text:list'): out+=block_lines(x)
                elif x.tag==q('table:table'): out+=['']+table_lines(x)+['']
        return out
    if t==q('table:table'):
        return table_lines(e)
    return []
lecons=[]; cur=None
for e in body:
    if e.tag==q('text:h') and (e.get(q('text:outline-level'))=='2'):
        titre=re.sub(r'\s+',' ',para_text(e).replace('*','')).strip()
        if not titre: continue
        cur={'titre':titre,'blocs':[]}; lecons.append(cur); continue
    if cur is None: continue
    ls=block_lines(e)
    if ls: cur['blocs'].append(ls)
# notes de travail de l'auteur, à ne pas reprendre
for l in lecons:
    l['blocs']=[b for b in l['blocs'] if not any('Feuille scan retir' in x for x in b)]
# pages de pratique après « FIN DU LIVRET » : fichier à part
for l in list(lecons):
    for j,b in enumerate(l['blocs']):
        if any(x.strip()=='FIN DU LIVRET' for x in b):
            reste=l['blocs'][j+1:]; l['blocs']=l['blocs'][:j]
            if reste and reste[0]: reste[0][0]=re.sub(r'^\**lecture\s*\n','',reste[0][0].strip()); reste[0][0]='**'+reste[0][0].strip('* ')+'**'
            lecons.append({'titre':'Pratique de lecture','blocs':reste}); break
os.makedirs(OUT,exist_ok=True)
def nettoyer_nom(s): return re.sub(r'[\\/:*?"<>|]','',s).strip()
for n,l in enumerate(lecons,1):
    lignes=[]
    for b in l['blocs']:
        # images sur leur propre ligne
        bb=[]
        for x in b:
            x,apres=remplacer_images(x)
            if x: bb.append(x)
            bb+=apres
        bb=[x[1:] if x.startswith('\x03') else x for x in bb]
        tab=[x for x in bb if x.startswith('tab:')]
        if tab and len(tab)==len(bb): lignes+=bb+['']
        else:
            for x in bb: lignes+= [x,'']
    txt='\n'.join(lignes).strip()+'\n'
    txt=re.sub(r'\n{3,}','\n\n',txt)
    txt=re.sub(r'\[([^\]\n]+)\]',r'/\1/',txt)
    def equilibre(l):
        t=l.replace('***','').replace('**','§')
        if t.count('§')%2 or t.count('*')%2 or re.search(r'\*{4,}',l):
            l=re.sub(r'\*+','',l) if not l.startswith('tab:') else l.replace('} *','}')
        return l
    txt='\n'.join(equilibre(l) for l in txt.split('\n'))
    nom='%02d %s.txt'%(n,nettoyer_nom(l['titre']))
    open(os.path.join(OUT,nom),'w',encoding='utf-8').write(txt)
json.dump({k:''.join(sorted(v)) for k,v in used.items()},open(os.path.join(OUT,'..','qcf-utilises.json'),'w'),ensure_ascii=False)
print(len(lecons),'leçons;',len(used),'pages;',len(warn),'alertes'); print('\n'.join(sorted(set(warn))[:20]))
