import re
import xml.etree.ElementTree as ET
NS={'office':'urn:oasis:names:tc:opendocument:xmlns:office:1.0','text':'urn:oasis:names:tc:opendocument:xmlns:text:1.0','table':'urn:oasis:names:tc:opendocument:xmlns:table:1.0','style':'urn:oasis:names:tc:opendocument:xmlns:style:1.0','draw':'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0','fo':'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0','svg':'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0','xlink':'http://www.w3.org/1999/xlink'}
def q(s):
    a,b=s.split(':'); return '{%s}%s'%(NS[a],b)
class Styles:
    def __init__(self,d):
        self.face={}; self.st={}
        for f in ['styles.xml','content.xml']:
            r=ET.parse(d+'/'+f).getroot()
            for ff in r.iter(q('style:font-face')):
                self.face[ff.get(q('style:name'))]=ff.get(q('svg:font-family')).strip("'")
            for s in r.iter(q('style:style')):
                name=s.get(q('style:name')); fam=s.get(q('style:family'))
                tp=s.find(q('style:text-properties'))
                d2={'parent':s.get(q('style:parent-style-name'))}
                if tp is not None:
                    for k in ['font-name','font-name-complex','font-name-asian']:
                        v=tp.get(q('style:'+k))
                        if v: d2[k]=v
                    for k in ['font-weight','font-style','font-weight-complex','color','font-size','font-size-complex','background-color']:
                        v=tp.get(q('fo:'+k) if 'complex' not in k else q('style:'+k))
                        if v: d2[k]=v
                pp=s.find(q('style:paragraph-properties'))
                if pp is not None:
                    for k in ['text-align']:
                        v=pp.get(q('fo:'+k))
                        if v: d2[k]=v
                self.st[(fam,name)]=d2
    def prop(self,fam,name,k):
        seen=0
        while name and seen<20:
            d=self.st.get((fam,name)) or {}
            if k in d: return d[k]
            name=d.get('parent'); seen+=1
        return None
    def font(self,fam,name):
        v=self.prop(fam,name,'font-name-complex') or self.prop(fam,name,'font-name')
        return self.face.get(v,v) if v else None
