import json,os,sys,re
from fontTools import subset
from fontTools.ttLib import TTFont
used=json.load(open(sys.argv[1])); QPC=sys.argv[2]; OUT=sys.argv[3]
os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT):
    if re.match(r'q[12]-\d+\.woff2$',f): os.remove(os.path.join(OUT,f))
tot=0
for key,chars in used.items():
    if key.startswith('v1-'): src=QPC+'/mushaf/QCF_P%03d.TTF'%int(key[3:]); dst='q1-%d.woff2'%int(key[3:])
    else: src=QPC+'/mushaf-v2/QCF2%03d.ttf'%int(key); dst='q2-%d.woff2'%int(key)
    font=TTFont(src)
    opts=subset.Options(); opts.flavor='woff2'; opts.layout_features=['*']; opts.notdef_outline=True; opts.name_IDs=['*']
    sub=subset.Subsetter(opts); sub.populate(unicodes=[ord(c) for c in chars]+[32])
    sub.subset(font); font.flavor='woff2'; font.save(os.path.join(OUT,dst)); tot+=os.path.getsize(os.path.join(OUT,dst))
print(len(used),'polices',tot//1024,'Ko')
