"""Hand-painted cartoon wood for the farm table: python3 wood_tex.py out.png
One 1024 x 1024 atlas, painted near-white so the game can tint it with the table's wood colour:
  top 640 rows (UV v .375..1): long grain, bold wavy lines that swerve round three knots, bands of two tones between them
  bottom-left 384 x 384 (u 0..375, v 0..375): end grain rings, bottom-middle: a second ring pattern
  bottom-right patch (u .8..95, v .1..25): dark, for the wooden pegs"""
import cairocffi as cairo,math,random,sys
W=1024;LH=640;random.seed(7)
s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,W);c=cairo.Context(s)
LIGHT=(1.0,.95,.88);MID=(.9,.82,.72);LINE=(.42,.3,.22);KNOT=(.36,.25,.18)
c.set_source_rgb(*LIGHT);c.paint()
# ---- long grain ----
knots=[(250,190,34,15),(690,420,26,12),(905,120,20,9)]
def yline(y0,x,ph,amp):
    y=y0+amp*math.sin(x/170+ph)+amp*.5*math.sin(x/61+ph*2.3)
    for kx,ky,rx,ry in knots:
        dx=(x-kx)/(rx*3.2);d=y0-ky;fall=math.exp(-dx*dx)
        if abs(d)<ry*6:y+=math.copysign(1,d if d else 1)*fall*(ry*6-abs(d))*.55
    return y
ys=[];y=-14
while y<LH+30:ys.append((y,random.uniform(0,6),random.uniform(3,7)));y+=random.uniform(26,48)
xs=list(range(-8,W+9,6))
pts=[[(x,yline(y0,x,ph,a)) for x in xs] for y0,ph,a in ys]
c.save();c.rectangle(0,0,W,LH);c.clip()
for n in range(len(pts)-1):
    if n%2==0:continue
    c.move_to(*pts[n][0])
    for p in pts[n][1:]:c.line_to(*p)
    for p in reversed(pts[n+1]):c.line_to(*p)
    c.close_path();c.set_source_rgb(*MID);c.fill()
c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND)
for n,row in enumerate(pts):
    # each line breaks into a few long strokes, slightly thicker in the middle, like a brush
    i=0
    while i<len(row)-1:
        L=random.randint(25,70);seg=row[i:i+L]
        if len(seg)>2 and random.random()<.88:
            c.set_line_width(random.uniform(3.4,5.2));c.move_to(*seg[0])
            for p in seg[1:]:c.line_to(*p)
            c.set_source_rgb(*LINE);c.stroke()
        i+=L+random.randint(0,6)
# little flecks between the lines
for _ in range(90):
    x=random.uniform(0,W);y=random.uniform(0,LH);l=random.uniform(10,28)
    c.move_to(x,y);c.curve_to(x+l*.3,y-1.5,x+l*.7,y+1.5,x+l,y);c.set_line_width(1.6);c.set_source_rgba(*LINE,.75);c.stroke()
for kx,ky,rx,ry in knots:
    for k,(sc,w) in enumerate([(1.0,3.5),(.66,3),(.36,0)]):
        c.save();c.translate(kx,ky);c.scale(rx*sc,ry*sc);c.arc(0,0,1,0,2*math.pi);c.restore()
        if w:c.set_source_rgb(*LINE);c.set_line_width(w);c.stroke()
        else:c.set_source_rgb(*KNOT);c.fill()
c.restore()
# ---- end grain: rings round a heart off to one side, with a check (crack) ----
def rings(ox,oy,size,cx,cy,seed):
    r=random.Random(seed);c.save();c.rectangle(ox,oy,size,size);c.clip();c.set_source_rgb(*LIGHT);c.paint()
    R=size*.95;radii=[];rad=10
    while rad<R:radii.append(rad);rad+=r.uniform(16,28)
    # outermost first, so each ring's fill sits on top of the one outside it
    for k in range(len(radii)-1,-1,-1):
        rad=radii[k];c.new_path()
        for a in range(0,361,6):
            t=math.radians(a);w=1+.05*math.sin(3*t+seed)+.03*math.sin(7*t+k)
            x=ox+cx+math.cos(t)*rad*w;y=oy+cy+math.sin(t)*rad*w*.92
            (c.move_to if a==0 else c.line_to)(x,y)
        c.close_path();c.set_source_rgb(*(MID if k%2 else LIGHT));c.fill_preserve()
        c.set_source_rgb(*LINE);c.set_line_width(r.uniform(2.4,3.6));c.stroke()
    c.move_to(ox+cx,oy+cy);c.line_to(ox+cx+size*.45,oy+cy-size*.2);c.set_line_width(3.2);c.set_source_rgb(*KNOT);c.stroke()
    c.arc(ox+cx,oy+cy,6,0,2*math.pi);c.set_source_rgb(*KNOT);c.fill();c.restore()
rings(0,LH,384,150,170,1.3);rings(384,LH,384,230,210,2.9)
c.set_source_rgb(.33,.23,.16);c.rectangle(int(.8*W),W-int(.25*W),int(.15*W),int(.15*W));c.fill()
s.write_to_png(sys.argv[1] if len(sys.argv)>1 else 'wood.png')
