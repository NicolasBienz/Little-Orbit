"""Hand-painted cartoon textures for the log cabin logs, in the farm table's style: python3 log_tex.py outdir
Bark.png (1024, tiles both ways: u along the log, v round it): warm bark with bold wavy dark lines running along the log,
two-tone bands, a few knots with rings, small flecks. EndGrain.png (512): cream rings, a crack, a dark bark rim (UV circle
of radius .49 round the middle). SplitWood.png (512, tiles both ways): long grain for the flat face of split half logs."""
import cairocffi as cairo,math,random,sys,os
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
def surface(n):s=cairo.ImageSurface(cairo.FORMAT_RGB24,n,n);return s,cairo.Context(s)
def wavy(n,y0,amp,ph,per=(2,5)):
    """a line across the tile that joins up with itself at the edges (whole numbers of waves)"""
    return [(x,y0+amp*math.sin(2*math.pi*per[0]*x/n+ph)+amp*.45*math.sin(2*math.pi*per[1]*x/n+ph*1.7)) for x in range(0,n+1,4)]
def long_grain(n,LIGHT,MID,LINE,KNOT,lines,knots,seed,thick=(3.4,5.2)):
    r=random.Random(seed);s,c=surface(n);c.set_source_rgb(*LIGHT);c.paint()
    ys=[];y=0
    while y<n-10:ys.append(y);y+=r.uniform(n/lines*.7,n/lines*1.3)
    rows=[wavy(n,y0,r.uniform(3,8)*n/1024,r.uniform(0,6)) for y0 in ys]
    c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND)
    for dy in(-n,0,n):  # drawn three times, one tile apart, so it wraps top to bottom
        for k in range(len(rows)):
            if k%2:
                a=rows[k];b=rows[(k+1)%len(rows)];off=n if k+1>=len(rows) else 0
                c.move_to(a[0][0],a[0][1]+dy)
                for x,y in a[1:]:c.line_to(x,y+dy)
                for x,y in reversed(b):c.line_to(x,y+dy+off)
                c.close_path();c.set_source_rgb(*MID);c.fill()
        rr=random.Random(seed+1)
        for row in rows:
            i=0
            while i<len(row)-1:
                L=rr.randint(20,60);seg=row[i:i+L]
                if len(seg)>2 and rr.random()<.85:
                    c.set_line_width(rr.uniform(*thick)*n/1024);c.move_to(seg[0][0],seg[0][1]+dy)
                    for x,y in seg[1:]:c.line_to(x,y+dy)
                    c.set_source_rgb(*LINE);c.stroke()
                i+=L+rr.randint(0,5)
    for _ in range(int(70*n/1024)):
        x=r.uniform(0,n);y=r.uniform(0,n);l=r.uniform(10,26)*n/1024
        for ox in(-n,0,n):
            for oy in(-n,0,n):
                c.move_to(x+ox,y+oy);c.curve_to(x+ox+l*.3,y+oy-1.5,x+ox+l*.7,y+oy+1.5,x+ox+l,y+oy)
        c.set_line_width(1.8*n/1024);c.set_source_rgba(*LINE,.75);c.stroke()
    for kx,ky,rx,ry in knots:
        for ox in(-n,0,n):
            for oy in(-n,0,n):
                for sc,w in((1.25,0),(1.0,3.6),(.62,3.0),(.33,0)):
                    c.save();c.translate(kx*n+ox,ky*n+oy);c.scale(rx*n*sc,ry*n*sc);c.arc(0,0,1,0,2*math.pi);c.restore()
                    if sc>1.1:c.set_source_rgb(*MID);c.fill()
                    elif w:c.set_source_rgb(*LINE);c.set_line_width(w*n/1024);c.stroke()
                    else:c.set_source_rgb(*KNOT);c.fill()
    return s
# bark: warmer and darker than the furniture, its lines bolder
long_grain(1024,(.70,.45,.24),(.6,.37,.19),(.27,.15,.08),(.22,.12,.06),11,[(.22,.3,.05,.034),(.71,.74,.042,.03)],4,thick=(4.5,7)).write_to_png(os.path.join(OUT,'Bark.png'))
long_grain(512,(.93,.76,.53),(.85,.66,.44),(.45,.3,.18),(.38,.24,.14),9,[(.6,.4,.035,.02)],9).write_to_png(os.path.join(OUT,'SplitWood.png'))
# end grain
n=512;s,c=surface(n);c.set_source_rgb(.27,.15,.08);c.paint();cx=cy=n/2;r=random.Random(3)
R=n*.49;radii=[];rad=6
while rad<R*.84:radii.append(rad);rad+=r.uniform(14,22)
c.arc(cx,cy,R,0,2*math.pi);c.set_source_rgb(.6,.37,.19);c.fill()          # bark rim
c.arc(cx,cy,R,0,2*math.pi);c.set_line_width(7);c.set_source_rgb(.18,.1,.05);c.stroke()
c.arc(cx,cy,R*.86,0,2*math.pi);c.set_source_rgb(.93,.77,.54);c.fill()
for k in range(len(radii)-1,-1,-1):
    rd=radii[k];c.new_path()
    for a in range(0,361,6):
        t=math.radians(a);w=1+.05*math.sin(3*t+1.2)+.03*math.sin(7*t+k)
        (c.move_to if a==0 else c.line_to)(cx+math.cos(t)*rd*w,cy+math.sin(t)*rd*w)
    c.close_path();c.set_source_rgb(*((.85,.67,.45) if k%2 else (.93,.77,.54)));c.fill_preserve()
    c.set_source_rgb(.45,.29,.17);c.set_line_width(r.uniform(2.6,3.6));c.stroke()
c.arc(cx,cy,R*.86,0,2*math.pi);c.set_line_width(5);c.set_source_rgb(.3,.18,.1);c.stroke()
c.move_to(cx,cy);c.line_to(cx+R*.62,cy-R*.3);c.set_line_width(4);c.set_source_rgb(.3,.18,.1);c.stroke()
c.arc(cx,cy,6,0,2*math.pi);c.fill()
s.write_to_png(os.path.join(OUT,'EndGrain.png'))
