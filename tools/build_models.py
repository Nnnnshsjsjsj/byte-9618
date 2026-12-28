"""Builds every 3D model of the site in Blender and renders its cover picture.
   pip install bpy ; python3 tools/build_models.py [name ...]  ->  models/*.glb, models/*.webp"""
import bpy, math, sys, os
from mathutils import Vector
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models")
P = math.pi
MAT = {  # name: (hex, metallic, roughness, alpha, emission)
 "ink":("1a1730",.1,.45),"night":("2c2656",.1,.5),"violet":("6a3df0",.0,.4),"white":("f4f2ff",.0,.45),"grey":("a5abc9",.1,.5),"steel":("c9cde6",.9,.28),"dark_steel":("6b7090",.85,.35),
 "mirror":("eef0ff",1,.06),"gold":("ffc93c",.9,.3),"copper":("e8804a",.9,.32),"yellow":("ffd02e",0,.45),"red":("e23d28",0,.42),"blue":("1b62f0",0,.4),"sky":("35c3ee",0,.4),"pink":("ff86b8",0,.45),
 "orange":("ff9a26",0,.45),"green":("0a7f4f",.05,.5),"mint":("9af0c8",0,.45),"teal":("12b3a2",0,.45),"screen":("0f0d1f",.0,.25),"glass":("bfe4ff",0,.05,.28),"smoke":("8a86b8",.1,.15,.35),"disc":("d9d4ff",.75,.12,.62),"rubber":("2a2740",0,.85),"paper":("ffffff",0,.8),"skin":("ffb98a",0,.55),"nail":("ffd9c2",0,.35)}
def hx(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def mat(n):
    m=bpy.data.materials.get(n)
    if m: return m
    v=MAT[n]; m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; a=v[3] if len(v)>3 else 1
    b.inputs["Base Color"].default_value=(*hx(v[0]),1); b.inputs["Metallic"].default_value=v[1]; b.inputs["Roughness"].default_value=v[2]; b.inputs["Alpha"].default_value=a
    if a<1: m.surface_render_method="BLENDED"
    return m
def fin(o,n,m,bev=0,seg=2,smooth=True,par=None):
    o.name=n; o.data.name=n; o.data.materials.clear(); o.data.materials.append(mat(m)); bpy.context.view_layer.objects.active=o
    if bev: b=o.modifiers.new("b","BEVEL"); b.width=bev; b.segments=seg; b.limit_method="ANGLE"; b.angle_limit=.6; b.harden_normals=False
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
        for e in o.data.edges: e.use_edge_sharp=False
        w=o.modifiers.new("w","WEIGHTED_NORMAL"); w.keep_sharp=True
        if not bev:
            o.data.set_sharp_from_angle(angle=.6)
    if par: o.parent=par
    return o
def new(n,vs,fs):
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.validate(); me.update(); o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o); return o
def box(n,x,y,z,sx,sy,sz,m,b=.08,par=None):
    X,Y,Z=sx/2,sy/2,sz/2; o=new(n,[(i,j,k) for i in(-X,X) for j in(-Y,Y) for k in(-Z,Z)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o.location=(x,y,z); return fin(o,n,m,min(b,min(sx,sy,sz)*.45),3,True,par)
def poly(n,pts,h,m,loc=(0,0,0),b=.05,par=None):
    k=len(pts); o=new(n,[(x,y,0) for x,y in pts]+[(x,y,h) for x,y in pts],[tuple(reversed(range(k))),tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]); o.location=loc; return fin(o,n,m,b,2,True,par)
def rrect(sx,sy,r,k=6):
    return [(cx*(sx/2-r)+r*math.cos(a0+P/2*i/k),cy*(sy/2-r)+r*math.sin(a0+P/2*i/k)) for cx,cy,a0 in((1,1,0),(-1,1,P/2),(-1,-1,P),(1,-1,1.5*P)) for i in range(k+1)]
def rev(n,prof,m,loc=(0,0,0),ang=360,start=0,seg=72,rot=(0,0,0),par=None,b=0):
    """revolve a closed (r,z) profile around z; ang<360 leaves a cut-away"""
    k=len(prof); full=ang>=360; S=max(3,int(seg*ang/360)); N=S if full else S+1; vs=[(r*math.cos(math.radians(start+ang*i/S)),r*math.sin(math.radians(start+ang*i/S)),z) for i in range(N) for r,z in prof]; fs=[]
    for i in range(S):
        j=(i+1)%N
        for a in range(k):
            c=(a+1)%k; q=[i*k+a,j*k+a,j*k+c,i*k+c]
            if prof[a][0]<1e-6 and prof[c][0]<1e-6: continue
            if prof[a][0]<1e-6: q=[i*k+a,j*k+c,i*k+c]
            elif prof[c][0]<1e-6: q=[i*k+a,j*k+a,i*k+c]
            fs.append(q)
    if not full: fs+= [list(range(k)), [S*k+a for a in reversed(range(k))]]
    o=new(n,vs,fs); bpy.context.view_layer.objects.active=o
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    o.location=loc; o.rotation_euler=rot; return fin(o,n,m,b,2,True,par)
def cyl(n,x,y,z,r,h,m,b=.04,axis="z",seg=56,par=None):
    rot={"z":(0,0,0),"x":(0,P/2,0),"y":(P/2,0,0)}[axis]; b=min(b,h*.4,r*.4); return rev(n,[(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(0,h/2)],m,(x,y,z),seg=seg,rot=rot,par=par)
def ring(n,x,y,z,R,r,h,m,ang=360,start=0,axis="z",par=None,b=.03):
    rot={"z":(0,0,0),"x":(0,P/2,0),"y":(P/2,0,0)}[axis]; return rev(n,[(r+b,-h/2),(R-b,-h/2),(R,-h/2+b),(R,h/2-b),(R-b,h/2),(r+b,h/2),(r,h/2-b),(r,-h/2+b)],m,(x,y,z),ang,start,rot=rot,par=par)
def ball(n,x,y,z,r,m,s=(1,1,1),par=None,seg=32):
    prof=[(r*math.sin(P*i/16),-r*math.cos(P*i/16)) for i in range(17)]; prof[0]=(0,-r); prof[-1]=(0,r); o=rev(n,prof,m,(x,y,z),seg=seg,par=par); o.scale=s; return o
def tube(n,pts,r,m,par=None,cyc=False,res=8):
    c=bpy.data.curves.new(n,"CURVE"); c.dimensions="3D"; c.bevel_depth=r; c.bevel_resolution=3; c.resolution_u=res; s=c.splines.new("BEZIER"); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyc
    for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type="AUTO"
    o=bpy.data.objects.new(n,c); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target="MESH"); o=bpy.context.view_layer.objects.active; o.select_set(False); return fin(o,n,m,0,2,True,par)
def grp(n,x=0,y=0,z=0,par=None):
    o=bpy.data.objects.new(n,None); o.location=(x,y,z); bpy.context.collection.objects.link(o)
    if par: o.parent=par
    return o
def disp(n,x,y,z,w,h,par=None,rot=(0,0,0)):
    """flat panel with clean UVs: the page draws live text on it"""
    o=new(n,[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)]); uv=o.data.uv_layers.new(name="UVMap")
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    o.location=(x,y,z); o.rotation_euler=rot; return fin(o,n,"screen",0,2,False,par)

# ---------------------------------------------------------------- scenes
def cpu():
    poly("board",rrect(19.6,11,.9),.35,"green",(0,0,-.75),.08)
    for i in range(9): box("trace%d"%i,-9+i*2.2,-5,-.38,1.2,.09,.04,"mint",0)
    for x,y in((-9.1,4.8),(9.1,4.8),(-9.1,-4.8),(9.1,-4.8)): ring("screw",x,y,-.36,.32,.14,.1,"gold")
    g=grp("package"); poly("base",rrect(10.2,9.4,.5),.42,"ink",(-4.1,0,-.4),.08,g); poly("die",rrect(9.4,8.6,.35),.12,"night",(-4.1,0,.02),.04,g)
    for i in range(21):
        for s in(-1,1): box("pin",-8.7+i*.46,s*4.82,-.28,.24,.34,.2,"gold",.03,g)
    lid=grp("lid",-4.1,0,1.7); poly("lid_a",rrect(9.6,8.8,.6),.4,"steel",(0,0,0),.14,lid); poly("lid_b",rrect(7.4,6.6,.5),.14,"steel",(0,0,.38),.05,lid); disp("D_lid",0,0,.54,5.4,2.2,lid)
    def reg(n,x,y,m,w=2.3,d=1.35):
        g=grp(n,x,y,.14); box(n+"_b",0,0,.3,w,d,.6,m,.12,g); disp("D_"+n,0,0,.615,w-.22,d-.22,g)
    for n,x,y,m in(("pc",-3.6,2.35,"mint"),("mar",-.55,2.35,"sky"),("mdr",-.55,.2,"yellow"),("cir",-3.6,.2,"mint"),("acc",-.55,-2.55,"orange"),("ix",-7.55,-1.75,"grey"),("sr",-7.55,-3.4,"grey")): reg(n,x,y,m)
    cu=grp("cu",-7.05,1.5,.14); box("cu_b",0,0,.45,2.9,3.3,.9,"pink",.16,cu); disp("D_cu",0,.55,.915,2.4,1.3,cu)
    for i in range(3): cyl("cu_l%d"%i,-.8+i*.8,-.85,.92,.2,.12,("yellow","white","sky")[i],.03,par=cu)
    alu=grp("alu",-4.05,-2.6,.14); poly("alu_b",[(-1.75,1.25),(-.45,1.25),(0,.65),(.45,1.25),(1.75,1.25),(.95,-1.25),(-.95,-1.25)],.8,"white",(0,0,0),.1,alu); disp("D_alu",0,-.35,.815,1.7,1.1,alu)
    ck=grp("clock",-7.05,3.75,.14); cyl("ck_b",0,0,.18,.42,.36,"red",.06,par=ck); cyl("ck_f",0,0,.38,.3,.06,"white",.02,par=ck); h=grp("ck_hand",0,0,.44,ck); box("ck_h",0,.11,0,.06,.24,.04,"ink",.01,h); disp("D_clock",1.35,0,.06,1.7,.5,ck)
    ca=grp("cache",-4,3.75,.14)
    for i in range(6): box("ca%d"%i,-1.25+i*.5,0,.2,.4,.62,.4,"violet",.06,ca)
    m=grp("ram",7,0,0); box("ram_b",0,0,-.2,4.5,9.6,.4,"ink",.12,m)
    for i in range(8): c=grp("cell%d"%i,0,4.02-i*1.15,.02,m); box("cell%d_b"%i,0,0,.18,4,.98,.36,"night",.08,c); disp("D_cell%d"%i,0,0,.375,3.84,.84,c)
    for n,y,ma in(("bus_control",3.75,"pink"),("bus_address",2.35,"sky"),("bus_data",.2,"yellow")):
        b=grp(n,2.7,y,0)
        for k in(-1,0,1): tube(n+"%d"%(k+1),[(-2.1,k*.26,.12),(-1,k*.26,.32),(1,k*.26,.32),(2.1,k*.26,.12)],.085,ma,b)
        disp("D_"+n,0,.78,.3,2.5,.5,b)
    tube("wire_cu",[(-5.7,3.0,.2),(-5.1,3.05,.16),(-2.4,3.1,.16),(.1,3.5,.16),(.6,3.75,.16)],.05,"pink",par=bpy.data.objects["bus_control"]); bpy.data.objects["wire_cu"].location=(-2.7,-3.75,0)

def hdd():
    g=grp("case"); A=6.2; poly("tray",rrect(12.4,16.4,1),.5,"dark_steel",(0,-1.4,-1.25),.14,g)
    for x,y,sx,sy in((-5.95,-1.4,.5,15.2),(5.95,-1.4,.5,15.2),(0,6.6,11.4,.5),(0,-9.35,11.4,.5)): box("wall",x,y,-.1,sx,sy,1.9,"steel",.16,g)
    for x in(-5.6,5.6):
        for y in(6.2,-9): cyl("post",x,y,.1,.5,2.1,"steel",.08,par=g); cyl("hole",x,y,1.16,.2,.06,"ink",.01,par=g)
    pl=grp("platters",0,1,0)
    for i in range(3): ring("platter%d"%i,0,0,-.55+i*.62,4.85,1.15,.12,"mirror",par=pl,b=.03)
    sp=grp("spindle",0,1,0); cyl("sp_b",0,0,.05,1.12,1.9,"steel",.1,par=sp); cyl("sp_c",0,0,1.05,.82,.18,"dark_steel",.05,par=sp)
    for i in range(6): cyl("sp_s",.55*math.cos(i*P/3),.55*math.sin(i*P/3),1.16,.11,.06,"ink",.01,par=sp)
    ar=grp("arm",4.1,-6.1,0); cyl("ar_p",0,0,.05,.95,2,"steel",.1,par=ar); cyl("ar_c",0,0,1.09,.5,.14,"ink",.04,par=ar)
    for i in range(3):
        z=-.36+i*.62; o=poly("ar_a%d"%i,[(-.75,.1),(-.17,6.1),(.17,6.1),(.75,.1)],.12,"steel",(0,0,z),.03,ar); h=grp("head%d"%i,0,6.25,z,ar); box("hd%d"%i,0,.05,.02,.42,.5,.14,"red",.04,h)
    poly("ar_coil",[(-1.5,-2.5),(1.5,-2.5),(.8,-.3),(-.8,-.3)],.3,"copper",(0,0,-.15),.08,ar)
    ac=grp("actuator",4.1,-6.1,0); poly("mg_a",[(-1.35,-2.75),(1.55,-2.75),(1.6,-1.1),(-1.4,-1.1)],.4,"dark_steel",(0,0,-.75),.08,ac); poly("mg_b",[(-1.35,-2.75),(1.55,-2.75),(1.6,-1.3),(-1.4,-1.3)],.4,"dark_steel",(0,0,.45),.08,ac)
    c=grp("pcb",-2.4,-7.2,-.65); poly("pcb_b",rrect(5.4,3,.3),.14,"green",(0,0,0),.03,c); box("chip1",-1,.2,.25,1.5,1.5,.3,"ink",.06,c); box("chip2",1.3,.4,.22,1.1,.8,.24,"ink",.05,c)
    for i in range(8): box("pn",-2.2+i*.6,-1.25,.18,.3,.36,.12,"gold",.02,c)
    l=grp("cover",0,-1.4,3.6); poly("cov",rrect(12.4,16.4,1),.3,"steel",(0,0,0),.12,l); poly("cov2",rrect(8,8,3.9,14),.1,"dark_steel",(0,2.6,.28),.04,l); disp("D_cover",0,-4.6,.32,7,2.6,l)

def ssd():
    g=grp("stick",-5.6,0,0); poly("pcb",rrect(4.4,13,.25),.22,"green",(0,0,-.2),.04,g)
    ct=grp("controller",0,-3.6,.02,g); box("ct_b",0,0,.25,2.6,2.6,.5,"ink",.09,ct); disp("D_controller",0,0,.51,2.2,1.4,ct)
    n=grp("nand",0,0,0,g)
    for i,y in enumerate((-.4,2.9)): box("nand%d"%i,0,y,.28,3.2,2.8,.52,"night",.09,n); disp("D_nand%d"%i,0,y,.55,2.8,1.5,n)
    for i in range(9):
        if i!=6: box("gp",-1.8+i*.45,-6.3,.05,.3,.55,.08,"gold",.02,g)
    ring("notch",0,6.1,.03,.5,.25,.1,"gold",par=g)
    a=grp("array",.6,4.1,0); poly("ar_b",rrect(4.9,4.9,.3),.2,"ink",(0,0,-.2),.05,a)
    for i in range(4):
        tube("wl%d"%i,[(-2.3,-1.65+i*1.1,.42),(0,-1.65+i*1.1,.42),(2.3,-1.65+i*1.1,.42)],.05,"sky",a); tube("bl%d"%i,[(-1.65+i*1.1,-2.3,.16),(-1.65+i*1.1,0,.16),(-1.65+i*1.1,2.3,.16)],.05,"pink",a)
        for j in range(4): box("c%d%d"%(i,j),-1.65+j*1.1,-1.65+i*1.1,.3,.6,.6,.42,"yellow" if (i,j)==(1,1) else "grey",.08,a)
    c=grp("bigcell",4.6,-2.2,0); s=grp("substrate",0,0,0,c); box("sub",0,0,.5,8,4,1.4,"violet",.12,s)
    so=grp("source",-2.9,0,1.22,c); box("so",0,0,0,2,4.02,.5,"teal",.08,so); dr=grp("drain",2.9,0,1.22,c); box("dr",0,0,0,2,4.02,.5,"teal",.08,dr)
    o1=grp("oxide",0,0,1.62,c); box("ox1",0,0,0,4.6,3.8,.3,"glass",.05,o1); box("ox2",0,0,1.42,4.6,3.8,.36,"glass",.05,o1)
    f=grp("floating",0,0,2.32,c); box("fg",0,0,0,4.2,3.5,.95,"smoke",.12,f)
    k=grp("control",0,0,3.72,c); box("cg",0,0,0,4.2,3.5,.7,"orange",.14,k); disp("D_control",0,0,.36,3,1.2,k)
    tube("zoom",[(-.5,3.0,.6),(1.2,1.4,2.4),(2.6,-.2,3.9)],.05,"yellow")

def ram():
    m=grp("module",0,5.2,0); poly("dimm",rrect(16,3.4,.2),.24,"green",(0,0,-.12),.04,m)
    for i in range(8): box("rc%d"%i,-6.7+i*1.91,.3,.25,1.45,1.9,.4,"ink",.07,m)
    for i in range(28): box("gp",-7.4+i*.55,-1.42,.03,.32,.5,.24,"gold",.02,m)
    d=grp("dram",-4.6,-1.2,0); poly("d_b",rrect(7.6,7.4,.5),.3,"night",(0,0,-.3),.06,d); disp("D_dram",0,-3,.03,5.4,1,d)
    t=grp("transistor",-1.9,.9,0,d); box("tr_a",0,0,.35,1.7,1.7,.7,"pink",.12,t); box("tr_g",0,0,.92,1.1,1.1,.44,"white",.08,t)
    for x in(-.55,0,.55): cyl("tr_l",x,-1.05,.2,.09,.7,"gold",.02,"y",par=t)
    cp=grp("capacitor",1.75,.9,0,d); cyl("cp_b",0,0,.14,1.35,.28,"steel",.06,par=cp); ring("cp_g",0,0,1.75,1.28,1.16,2.95,"glass",par=cp); cyl("cp_t",0,0,3.32,1.35,.24,"steel",.06,par=cp)
    q=grp("charge",1.75,.9,.3,d); cyl("ch",0,0,1.35,1.08,2.7,"yellow",.05,par=q)
    tube("dw1",[(-.9,.9,.4),(-.2,.9,.4),(.5,.9,.3)],.09,"gold",d); tube("dw2",[(-1.9,-.6,.3),(-1.9,-1.5,.14),(-1.9,-2.3,.1)],.09,"gold",d)
    r=grp("refresh",-1.9,3,0,d); box("rf",0,0,.35,2.6,.95,.7,"teal",.12,r); disp("D_refresh",0,0,.71,2.3,.7,r)
    s=grp("sram",4.6,-1.2,0); poly("s_b",rrect(7.6,7.4,.5),.3,"night",(0,0,-.3),.06,s); disp("D_sram",0,-3,.03,5.4,1,s)
    f=grp("flipflop",0,.5,0,s)
    for i,(x,y) in enumerate(((-1.5,1.2),(-1.5,-1.1),(1.5,1.2),(1.5,-1.1))): box("ft%d"%i,x,y,.35,1.15,1.15,.7,"sky" if x<0 else "orange",.12,f); box("fg%d"%i,x,y,.85,.7,.7,.34,"white",.07,f)
    tube("x1",[(-1.5,.05,.5),(-.5,.2,1.2),(.4,1.0,1.2),(1.0,1.2,.6)],.1,"yellow",f); tube("x2",[(1.5,.05,.5),(.5,.2,1.7),(-.4,1.0,1.7),(-1.0,1.2,.6)],.1,"pink",f)
    for x in(-1.5,1.5): tube("fv%d"%x,[(x,1.2,.4),(x,0,.4),(x,-1.1,.4)],.08,"gold",f)
    a=grp("access",0,.5,0,s)
    for x in(-3,3): box("ac%d"%x,x,0,.35,.9,1.1,.7,"pink",.12,a); tube("aw%d"%x,[(x*.86,0,.35),(x*.68,0,.35),(x*.5,0,.35)],.08,"gold",a)

def optical():
    b=grp("drive"); poly("dr_b",rrect(13.4,13,.8),.4,"ink",(0,0,-3.6),.1,b)
    for x in(1.2,3.9): tube("rail%d"%int(x*10),[(x,-6,-2.7),(x,-3,-2.7),(x,-.2,-2.7)],.14,"steel",b)
    mo=grp("motor",0,1,0); cyl("mo_a",0,0,-2.5,1.5,1.5,"dark_steel",.12,par=mo); cyl("mo_b",0,0,-.9,.45,2.6,"steel",.05,par=mo); cyl("mo_c",0,0,.3,1,.24,"ink",.06,par=mo)
    d=grp("disc",0,1,0); ring("disc_a",0,0,0,5.6,1.05,.12,"disc",par=d); ring("disc_b",0,0,.07,5.55,2.1,.02,"disc",par=d,b=.005); ring("disc_c",0,0,0,1.7,1.0,.16,"glass",par=d)
    for i in range(7): ring("tr%d"%i,0,0,-.075,2.5+i*.45,2.44+i*.45,.02,"violet",par=d,b=.004)
    h=grp("sled",2.55,-2.4,-2.55); box("sl",0,0,0,3.4,2.4,.6,"grey",.12,h)
    la=grp("laser",1.15,0,.35,h); cyl("la",0,0,.12,.36,1.1,"red",.06,"x",par=la)
    pr=grp("prism",0,0,.35,h); box("pr",0,0,.25,.8,.8,.8,"glass",.05,pr)
    le=grp("lens",0,0,1.35,h); ball("le",0,0,0,.56,"glass",(1,1,.42),le); ring("le_r",0,0,0,.72,.56,.2,"ink",par=le)
    se=grp("sensor",-1.2,0,.35,h); box("se",0,0,.2,.6,.95,.6,"teal",.07,se)
    z=grp("zoom",0,-9.2,-2.6); poly("z_b",rrect(13.4,4,.4),.4,"night",(0,0,-1),.08,z)
    for i in range(3): box("land%d"%i,0,-1.2+i*1.2,-.45,12.6,.86,.3,"mirror",.04,z)
    k=0; X=-6.1
    for w,p in((1.2,0),(1.6,1),(.8,0),(.8,1),(2.0,0),(1.2,1),(1.2,0),(2.0,1),(1.4,0)):
        if p: poly("pit%d"%k,rrect(w,.62,.3),.34,"violet",(X+w/2,0,-.32),.1,z); k+=1
        X+=w

def printer():
    b=grp("body"); poly("bd",rrect(15.5,7.4,.6),.3,"ink",(0,0,-3.4),.1,b); box("back",0,3.55,0,15.3,.25,6.6,"night",.08,b)
    d=grp("drum",-.6,0,0); cyl("dr",0,0,0,1.7,5.4,"teal",.05,"y",72,d); cyl("dr_ax",0,0,0,.4,6.4,"steel",.05,"y",par=d)
    c=grp("charger",-2.55,0,1.55); cyl("chg",0,0,0,.55,5.4,"pink",.06,"y",par=c); cyl("chg_ax",0,0,0,.18,6.2,"steel",.03,"y",par=c)
    l=grp("laser",4.9,0,3.0); box("ls",0,1.2,0,2,1.6,1.1,"red",.14,l); cyl("ls_n",-1.15,1.2,0,.22,.4,"ink",.03,"x",par=l)
    m=grp("mirror",1.6,1.2,3.0); poly("mr",[(.9*math.cos(i*P/3),.9*math.sin(i*P/3)) for i in range(6)],.7,"mirror",(0,0,-.35),.03,m); cyl("mr_ax",0,0,-.5,.22,.7,"steel",.03,par=m)
    t=grp("toner",3.2,0,.25); poly("tn",[(-1.0,-1.1),(2.1,-1.1),(2.1,1.3),(-.2,1.3)],5.2,"ink",(0,2.6,0),.14,t); bpy.data.objects["tn"].rotation_euler=(P/2,0,0); r=grp("devroll",-1.45,0,-.25,t); cyl("dv",0,0,0,.62,5.2,"dark_steel",.05,"y",par=r); disp("D_toner",.95,-2.63,.2,1.9,.8,t,(P/2,0,0))
    f=grp("transfer",-.6,0,-2.55); cyl("tf",0,0,0,.6,5.4,"grey",.05,"y",par=f); cyl("tf_ax",0,0,0,.18,6.2,"steel",.03,"y",par=f)
    u=grp("fuser",-5.9,0,-1.82); cyl("fu_a",0,0,.78,.75,5.4,"orange",.05,"y",par=u); cyl("fu_b",0,0,-.84,.75,5.4,"rubber",.05,"y",par=u)
    x=grp("cleaner",-3.25,0,-.55); box("cl",0,0,0,.5,5.3,1.2,"yellow",.08,x); box("cl_b",.75,0,.2,1.1,5.2,.1,"rubber",.02,x)
    p=grp("paper",5.2,0,-1.82); o=new("sheet",[(-3.1,-2.4,0),(3.1,-2.4,0),(3.1,2.4,0),(-3.1,2.4,0)],[(0,1,2,3)]); uv=o.data.uv_layers.new(name="UVMap")
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=q
    fin(o,"sheet","paper",0,2,False,p)

def sound():
    A,S=238,-29   # cut-away facing the viewer
    s=grp("speaker",4.4,0,0); rot=(0,0,0)
    f=grp("frame",0,0,0,s); rev("fr",[(1.6,-1.7),(1.85,-1.7),(4.3,1.35),(5,1.35),(5,1.6),(4.15,1.6),(1.6,-1.45)],"dark_steel",ang=A,start=S+61,par=f)
    mg=grp("s_magnet",0,0,-2.35,s); ring("mg_r",0,0,.1,2.6,1.35,1,"red",A,S+61,par=mg,b=.06); rev("mg_b",[(0,-.75),(2.6,-.75),(2.6,-.42),(.95,-.42),(.95,.95),(0,.95)],"steel",ang=A,start=S+61,par=mg); ring("mg_t",0,0,.75,2.6,1.35,.3,"steel",A,S+61,par=mg)
    mv=grp("s_move",0,0,0,s); c=grp("s_coil",0,0,-1.75,mv)
    for i in range(7): ring("co%d"%i,0,0,-.55+i*.17,1.27,1.03,.13,"copper",par=c,b=.02)
    ring("former",0,0,.75,1.12,1.05,1.7,"white",A,S+61,par=c,b=.01)
    k=grp("cone",0,0,0,mv); rev("cn",[(1.05,-1.0),(1.2,-1.0),(4,1.2),(4.05,1.35),(3.85,1.35),(1.05,-.8)],"yellow",ang=A,start=S+61,par=k); rev("cap",[(0,-.25),(.6,-.4),(1.2,-.85),(1.15,-.95),(.55,-.52),(0,-.38)],"ink",ang=A,start=S+61,par=k)
    rev("sur",[(3.9,1.28),(4.15,1.5),(4.4,1.55),(4.65,1.5),(4.7,1.4),(4.4,1.44),(4.15,1.38),(3.95,1.2)],"rubber",ang=A,start=S+61,par=f)
    m=grp("mic",-5,0,0); h=grp("housing",0,0,0,m); rev("hs",[(2.05,-2.6),(2.25,-2.6),(2.75,-1.8),(2.75,.9),(2.55,.9),(2.55,-1.75)],"night",ang=A,start=S+61,par=h); rev("hs2",[(0,-5),(1.3,-5),(1.55,-4.8),(2.1,-2.6),(0,-2.6)],"night",par=h)
    g=grp("grille",0,0,0,m)
    for i in range(6): a=(i+1)*P/14; tube("gr%d"%i,[(2.65*math.cos(a)*math.cos(math.radians(S+61+A*j/20)),2.65*math.cos(a)*math.sin(math.radians(S+61+A*j/20)),.9+2.3*math.sin(a)) for j in range(21)],.045,"steel",g,res=2)
    for i in range(9): t=math.radians(S+61+A*i/8); tube("gv%d"%i,[(2.65*math.cos(a)*math.cos(t),2.65*math.cos(a)*math.sin(t),.9+2.3*math.sin(a)) for a in [j*P/2/6 for j in range(7)]],.045,"steel",g,res=2)
    mm=grp("m_magnet",0,0,-1.5,m); ring("mm_r",0,0,0,1.9,1.05,1.2,"red",A,S+61,par=mm,b=.05); rev("mm_c",[(0,-.9),(1.9,-.9),(1.9,-.62),(.7,-.62),(.7,.75),(0,.75)],"steel",ang=A,start=S+61,par=mm)
    v=grp("m_move",0,0,0,m); cc=grp("m_coil",0,0,-1.05,v)
    for i in range(6): ring("mc%d"%i,0,0,-.4+i*.17,.98,.78,.13,"copper",par=cc,b=.02)
    di=grp("diaphragm",0,0,0,v); rev("di",[(0,.42),(1,.3),(1.6,.05),(2.5,.05),(2.5,-.03),(1.6,-.03),(1,.2),(0,.32)],"yellow",ang=A,start=S+61,par=di); ring("di_f",0,0,-.2,.93,.83,.9,"white",A,S+61,par=di,b=.01)
    tube("cable",[(-5,0,-5),(-5,0,-6),(-3.5,0,-6.6),(0,0,-6.4),(2.5,0,-5.4),(4.4,0,-3.6),(4.4,0,-3.1)],.13,"ink")

def touch():
    def finger(n,x,y,z,par=None):
        g=grp(n,x,y,z,par); rev(n+"_a",[(0,0),(.3,.03),(.62,.2),(.84,.5),(.93,.95),(.95,3.6),(.9,5),(0,5)],"skin",par=g,rot=(-.5,0,0)); o=ball(n+"_n",0,.12,.98,.5,"nail",(.95,.32,1.1),g); o.location=(0,1.33,1.0); o.rotation_euler=(-.5,0,0); return g
    r=grp("resistive",-5.4,0,0); top=grp("r_top",0,0,2.3,r); poly("rt",rrect(8,8,.5),.16,"glass",(0,0,0),.04,top)
    c1=grp("r_ito1",0,0,1.9,r); poly("ri1",rrect(7.6,7.6,.4),.07,"sky",(0,0,0),.02,c1)
    sp=grp("r_dots",0,0,1.15,r)
    for i in range(5):
        for j in range(5): ball("dt",-3+i*1.5,-3+j*1.5,0,.17,"white",par=sp,seg=14)
    c2=grp("r_ito2",0,0,.55,r); poly("ri2",rrect(7.6,7.6,.4),.07,"pink",(0,0,0),.02,c2); b=grp("r_base",0,0,-.1,r); poly("rb",rrect(8,8,.5),.45,"night",(0,0,0),.08,b)
    k=grp("capacitive",5.4,0,0); t=grp("c_glass",0,0,2.3,k); poly("cg",rrect(8,8,.5),.2,"glass",(0,0,0),.05,t)
    x=grp("c_x",0,0,1.6,k); y=grp("c_y",0,0,1.1,k)
    for i in range(6): box("cx%d"%i,-3.1+i*1.24,0,0,.5,7.4,.08,"yellow",.02,x); box("cy%d"%i,0,-3.1+i*1.24,0,7.4,.5,.08,"teal",.02,y)
    b=grp("c_base",0,0,-.1,k); poly("cb",rrect(8,8,.5),.45,"night",(0,0,0),.08,b)
    h=grp("c_chip",0,-4.9,.1,k); box("ch",0,0,0,2.6,1,.5,"ink",.08,h); disp("D_chip",0,0,.26,2.3,.72,h)
    finger("finger_r",-5.4,.4,3.9); finger("finger_c",5.4,.4,3.9)

def printer3d():
    f=grp("frame"); poly("ft",rrect(12.4,11,.8),.6,"ink",(0,0,-.9),.14,f)
    for x in(-5.4,5.4): box("up%d"%x,x,3.9,4.7,.75,.75,10.6,"night",.12,f); cyl("rod%d"%x,x,3.1,4.6,.14,10,"steel",.03,par=f)
    box("tb",0,3.9,10.1,11.6,.8,.75,"night",.12,f)
    b=grp("bed",0,0,0); poly("bd",rrect(8.4,8,.4),.22,"dark_steel",(0,0,-.24),.06,b); poly("bg",rrect(7.8,7.4,.3),.06,"glass",(0,0,-.03),.02,b)
    g=grp("gantry",0,3.1,3.4); box("ga",0,0,.0,11.2,.4,.5,"steel",.08,g); box("ga2",0,0,-.6,11.2,.24,.24,"steel",.05,g)
    e=grp("extruder",0,0,3.4); box("ex",0,1.7,.1,2,2.2,2.2,"orange",.22,e); cyl("ex_f",0,.55,.2,.75,.2,"ink",.04,"y",par=e); n=grp("nozzle",0,0,0,e); box("nz_a",0,.4,-1.15,1,1.2,.5,"steel",.08,n); rev("nz_b",[(0,-2.2),(.12,-2.2),(.42,-1.6),(.42,-1.35),(0,-1.35)],"gold",par=n)
    s=grp("spool",0,4.6,12.1); ring("s1",0,-.75,0,2,.5,.14,"sky",axis="y",par=s); ring("s2",0,.75,0,2,.5,.14,"sky",axis="y",par=s); ring("s3",0,0,0,1.6,.5,1.3,"teal",axis="y",par=s)
    o=grp("object",0,0,0); prof=[(0,0),(1.9,0),(2.3,.7),(2.35,1.4),(1.9,2.3),(1.25,3.1),(1.05,3.8),(1.2,4.5),(1.7,5.1),(1.5,5.15),(1.0,4.55),(.85,3.8),(1.05,3.05),(1.7,2.2),(2.1,1.4),(2.05,.75),(1.75,.25),(0,.25)]
    rev("vase",prof,"teal",par=o,seg=64)

def vr():
    h=grp("shell",0,1.9,0); 
    o=poly("sh",rrect(9.6,4.9,1.6,10),2.4,"white",(0,1.2,0),.3,h); o.rotation_euler=(P/2,0,0); box("sh_v",0,1.32,0,6.4,.16,2.6,"ink",.07,h)
    s=grp("screen",0,.5,0); box("scr",0,.12,0,8.2,.18,3.7,"ink",.06,s); disp("D_left",-2.05,0,0,3.9,3.4,s,(P/2,0,0)); disp("D_right",2.05,0,0,3.9,3.4,s,(P/2,0,0))
    l=grp("lenses",0,-1.7,0)
    for x in(-1.95,1.95): b=ball("ln%d"%int(x*10),x,0,0,1.35,"glass",(1,.34,1),l); ring("lr%d"%int(x*10),x,0,0,1.55,1.35,.4,"ink",axis="y",par=l)
    f=grp("facepad",0,-3.2,0); q=rrect(8.8,4.5,1.5,10); tube("fp",[(x,0,z) for x,z in q[::3]],.34,"rubber",f,True)
    g=grp("gyro",3.6,1.0,2.95); box("gy",0,0,0,1.3,1.1,.34,"ink",.06,g); disp("D_gyro",0,0,.18,1.1,.8,g); gi=grp("gimbal",0,0,1.35,g); ring("g1",0,0,0,.95,.84,.12,"red",par=gi); ring("g2",0,0,0,.78,.67,.12,"sky",axis="x",par=gi); ball("g3",0,0,0,.26,"yellow",par=gi)
    a=grp("audio",0,0,0)
    for x in(-5.4,5.4): cyl("au%d"%int(x),x,-3.6,-.4,.95,.7,"orange",.14,"x",par=a); ring("auu%d"%int(x),x,-3.6,-.4,1.05,.6,.4,"ink",axis="x",par=a)
    st=grp("strap"); tube("s1",[(-4.7,1.2,0),(-5.3,-2,.1),(-4.6,-7,.3),(0,-9.6,.5),(4.6,-7,.3),(5.3,-2,.1),(4.7,1.2,0)],.24,"night",st); tube("s2",[(0,.8,2.6),(0,-2.5,4.6),(0,-6.8,4),(0,-9.6,.5)],.2,"night",st)
    e=grp("eyes",0,-5.2,0)
    for x in(-1.95,1.95): ball("ey%d"%int(x*10),x,0,0,.95,"white",par=e); cyl("ir%d"%int(x*10),x,.88,0,.42,.16,"blue",.03,"y",par=e); cyl("pu%d"%int(x*10),x,.98,0,.2,.06,"ink",.01,"y",par=e)

ALL={"cpu":(cpu,(9,-17,17),(0,-.2,0)),"hdd":(hdd,(11,-17,17),(0,-1.4,0)),"ssd":(ssd,(9,-18,14),(0,.3,1)),"ram":(ram,(8,-18,15),(0,1,.6)),"optical":(optical,(11,-20,9),(0,-1.6,-1.4)),"printer":(printer,(8,-22,8),(0,0,0)),"sound":(sound,(3,-22,9),(0,0,-1.6)),"touch":(touch,(9,-20,13),(0,0,1.8)),"printer3d":(printer3d,(12,-22,11),(0,1,5)),"vr":(vr,(13,-13,9),(0,-2.6,.4))}
def cover(n,cam,look):
    sc=bpy.context.scene; sc.render.engine="CYCLES"; sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=720; sc.render.resolution_y=540; sc.view_settings.view_transform="Standard"
    for o in bpy.data.objects:
        if o.name in("lid","cover"): o.location.z+=99
        if o.name in("lid_a","lid_b","D_lid","cov","cov2","D_cover"): o.hide_render=True
    w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(.9,.92,1,1); w.node_tree.nodes["Background"].inputs[1].default_value=.75
    for loc,e,s in(((-9,-9,18),1500,8),((12,4,14),700,7)):
        L=bpy.data.lights.new("a","AREA"); L.energy=e; L.size=s; o=bpy.data.objects.new("a",L); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat("-Z","Y").to_euler()
    c=bpy.data.cameras.new("c"); c.lens=50; o=bpy.data.objects.new("c",c); bpy.context.collection.objects.link(o); o.location=cam; o.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat("-Z","Y").to_euler(); sc.camera=o
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action="DESELECT")
    for x in bpy.data.objects:
        if x.type=="MESH" and not x.hide_render: x.select_set(True)
    bpy.ops.view3d.camera_to_view_selected() if False else None
    # fit: move the camera along its axis until every corner is in view
    from bpy_extras.object_utils import world_to_camera_view as wv
    d=(Vector(cam)-Vector(look)).normalized(); dist=8
    pts=[x.matrix_world@Vector(q) for x in bpy.data.objects if x.type=="MESH" and not x.hide_render and x.matrix_world.translation.z<50 for q in x.bound_box]
    while dist<80:
        o.location=Vector(look)+d*dist; bpy.context.view_layer.update(); r=[wv(sc,o,q) for q in pts]
        if all(.03<v.x<.97 and .03<v.y<.97 and v.z>0 for v in r): break
        dist+=.5
    sc.render.image_settings.file_format="WEBP"; sc.render.image_settings.color_mode="RGBA"; sc.render.image_settings.quality=86; sc.render.filepath=os.path.join(OUT,n+".webp"); bpy.ops.render.render(write_still=True)
os.makedirs(OUT,exist_ok=True); args=[a for a in sys.argv[1:] if a in ALL] or list(ALL)
for n in args:
    bpy.ops.wm.read_factory_settings(use_empty=True); ALL[n][0](); f=os.path.join(OUT,n+".glb")
    bpy.ops.export_scene.gltf(filepath=f,export_apply=True,export_yup=True,export_animations=False,export_texcoords=True)
    print("MODEL",n,len(bpy.data.objects),"objects",os.path.getsize(f)//1024,"KB",flush=True)
    if "--nocover" not in sys.argv: cover(n,ALL[n][1],ALL[n][2])
