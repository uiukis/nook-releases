# Gera public/fonts/nook-round-*.woff2 a partir de inter.woff2 (pip install fonttools brotli shapely).
# Inter com as pontas arredondadas, como o SF Rounded: "abre" cada letra com um raio pouco menor que meia haste
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
S=str(Path(__file__).resolve().parent.parent/'public'/'fonts')+'/'
def flat(rec):
    out=[];cur=[]
    for op,a in rec:
        if op=='moveTo':cur=[a[0]]
        elif op=='lineTo':cur.append(a[0])
        elif op=='qCurveTo':
            pts=list(a);p0=cur[-1] if cur else None
            if pts[-1] is None:
                pts=pts[:-1];p0=((pts[-1][0]+pts[0][0])/2,(pts[-1][1]+pts[0][1])/2);cur=[p0];pts=pts+[p0]
            for i,c in enumerate(pts[:-1]):
                e=pts[-1] if i==len(pts)-2 else ((c[0]+pts[i+1][0])/2,(c[1]+pts[i+1][1])/2)
                for k in range(1,9):
                    t=k/8;cur.append(((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*e[1]))
                p0=e
        elif op in('closePath','endPath'):out.append(cur);cur=[]
    return out
def area(c):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(c,c[1:]+c[:1]))/2
def shape(cs):
    solid=[Polygon(c).buffer(0) for c in cs if len(c)>2 and area(c)<0];hole=[Polygon(c).buffer(0) for c in cs if len(c)>2 and area(c)>0]
    g=unary_union(solid) if solid else Polygon()
    return g.difference(unary_union(hole)) if hole else g
for w,r in((600,86),(700,100)):
    f=instantiateVariableFont(TTFont(S+'inter.woff2'),{'opsz':14 if w==600 else 20,'wght':w})
    gs=f.getGlyphSet();new={}
    for n in f.getGlyphOrder():
        p=DecomposingRecordingPen(gs);gs[n].draw(p);cs=flat(p.value)
        if not cs:continue
        g=shape(cs);o=g.buffer(-r,quad_segs=8).buffer(r,quad_segs=8)
        lost=[x for x in getattr(g.difference(o.buffer(6)),'geoms',[g.difference(o.buffer(6))]) if not x.is_empty and x.area>r*r*.6]
        if lost:o=unary_union([o]+[x.buffer(14).intersection(g) for x in lost]);o=o.buffer(-34,quad_segs=6).buffer(34,quad_segs=6) if not o.buffer(-34).is_empty else o
        o=o.simplify(1.6);pen=TTGlyphPen(None)
        for q in(o.geoms if isinstance(o,MultiPolygon) else [o]):
            if q.is_empty:continue
            for ring,cw in[(q.exterior,True)]+[(i,False) for i in q.interiors]:
                c=[(round(x),round(y)) for x,y in ring.coords[:-1]]
                if len(c)<3:continue
                if(area(c)<0)!=cw:c.reverse()
                pen.moveTo(c[0]);[pen.lineTo(x) for x in c[1:]];pen.closePath()
        new[n]=pen.glyph()
    for n,g in new.items():
        adv,_=f['hmtx'][n];f['glyf'][n]=g;g.recalcBounds(f['glyf']);f['hmtx'][n]=(adv,getattr(g,'xMin',0))
    for t in('fpgm','prep','cvt ','gasp','STAT'):
        if t in f:del f[t]
    for rec in f['name'].names:
        if rec.nameID in(1,3,4,6,16):rec.string='NookRound' if rec.nameID==6 else 'Nook Round'
    f.flavor='woff2';f.save(S+f'nook-round-{w}.woff2')
