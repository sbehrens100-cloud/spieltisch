import trimesh as t, numpy as np, math, json, os
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals
from pathlib import Path
D=Path('/mnt/data/rally-assets'); T=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]])
def mat(name,c,metal=0,rough=.45,em=None):
 return PBRMaterial(name=name,baseColorFactor=[*c,255],metallicFactor=metal,roughnessFactor=rough,emissiveFactor=em)
black=mat('rubber',(24,26,30),0,.87); tread=mat('tread',(36,38,41),0,.8); metal=mat('brushed alloy',(150,157,165),.85,.29); dark=mat('carbon',(34,39,47),.3,.48); seat=mat('leather',(28,25,30),0,.85); red=mat('tail lamps',(255,36,22),.1,.25,[1,.03,.01]); gold=mat('gold alloy',(190,130,38),.8,.26)
def loft(sections,n=24,power=.72):
 v=[]
 for y,w,z,h in sections:
  for a in np.arange(n)*2*np.pi/n:
   co,si=np.cos(a),np.sin(a);v.append([w*np.sign(co)*abs(co)**power,y,z+h*np.sign(si)*abs(si)**power])
 f=[]
 for j in range(len(sections)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;c=b+n;d=a+n;f.extend([[a,b,c],[a,c,d]])
 f.extend([[0,i+1,i] for i in range(1,n-1)]);k=(len(sections)-1)*n;f.extend([[k,k+i,k+i+1] for i in range(1,n-1)])
 m=t.Trimesh(v,f,process=True);m.fix_normals();return m

def ell(center,scale):
 m=t.creation.icosphere(subdivisions=2);m.apply_scale(scale);m.apply_translation(center);return m

def tube(a,b,r,sections=16):
 a,b=np.array(a),np.array(b);m=t.creation.cylinder(radius=r,height=np.linalg.norm(b-a),sections=sections);m.apply_transform(t.geometry.align_vectors([0,0,1],b-a));m.apply_translation((a+b)/2);return m

def box(center,size):
 m=t.creation.box(size);m.apply_translation(center);return m

def torus(center,major,minor,axis='x',N=48,M=12):
 v=[];f=[]
 for i in range(N):
  a=2*np.pi*i/N
  for j in range(M):
   b=2*np.pi*j/M; r=major+minor*np.cos(b);p=[minor*np.sin(b),r*np.cos(a),r*np.sin(a)] if axis=='x' else [r*np.cos(a),minor*np.sin(b),r*np.sin(a)];v.append(np.array(p)+center)
 for i in range(N):
  for j in range(M):
   a=i*M+j;b=((i+1)%N)*M+j;c=((i+1)%N)*M+(j+1)%M;d=i*M+(j+1)%M;f.extend([[a,b,c],[a,c,d]])
 m=t.Trimesh(v,f,process=True);m.fix_normals();return m

def build(id,style,color,accent):
 s=t.Scene(); paint=mat(id+' lacquer',color,.62,.23); trim=mat(id+' accent',accent,.48,.28); glow=mat(id+' energy',accent,.1,.25,[x/255 for x in accent]); wheelR=.43 if style!='truck' else .58; wx=.85 if style!='truck' else 1.03; front=1.05; back=-1.05
 # named parent nodes, Y up / -Z forward, wheel local origin at axle.
 s.graph.update(frame_to='KartRoot',matrix=np.eye(4));
 def node(name,xyz,parent='KartRoot'):
  m=np.eye(4);m[:3,3]=(T@np.array([*xyz,1]))[:3];s.graph.update(frame_from=parent,frame_to=name,matrix=m)
 def add(name,m,material,parent='KartRoot',origin=None):
  if origin is not None:m.apply_translation(-np.array(origin))
  m.apply_transform(T);m.visual=TextureVisuals(material=material);s.add_geometry(m,node_name=name,geom_name=name,parent_node_name=parent)
 add('Chassis',loft([(-1.48,.46,.39,.15),(-1.18,.72,.44,.19),(.7,.68,.43,.18),(1.4,.48,.38,.12),(1.55,.18,.38,.07)]),dark)
 if style=='racer':
  sec=[(-1.42,.51,.57,.17),(-.95,.62,.60,.21),(-.35,.61,.57,.20),(.35,.38,.54,.20),(1.05,.26,.45,.12),(1.53,.10,.38,.045)]
 elif style=='truck':sec=[(-1.42,.62,.68,.22),(-.85,.77,.71,.24),(.2,.72,.72,.23),(.95,.74,.72,.22),(1.45,.63,.63,.15)]
 else:sec=[(-1.46,.65,.56,.18),(-.95,.75,.60,.22),(-.35,.74,.55,.18),(.4,.73,.55,.19),(1.15,.66,.48,.16),(1.49,.48,.40,.09)]
 add('Body_shell',loft(sec),paint)
 for side in [-1,1]:
  x=side
  # body sidepods / flared fenders, smooth lofted contours
  pod=loft([(-1.38,.13,.52,.10),(-1.05,.25,.65,.20),(-.25,.25,.55,.14),(.48,.22,.52,.13),(.96,.15,.46,.09)])
  pod.apply_translation([x*.57,0,0]);add('Sidepod_'+str(side),pod,paint)
  add('Accent_'+str(side),tube([x*.69,-1.23,.54],[x*.69,.65,.51],.035),trim)
  add('Headlight_'+str(side),ell([x*(.46 if style!='racer' else .21),1.31,.53],(.16,.095,.055)),glow)
  add('Taillight_'+str(side),ell([x*.39,-1.43,.57],(.16,.05,.055)),red)
  for y in [front,back]:
   pos=np.array([x*wx,y,wheelR]); name=('Wheel_FL' if x<0 else 'Wheel_FR') if y>0 else ('Wheel_RL' if x<0 else 'Wheel_RR');node(name,pos)
   # tire profile from lathed cross section, broad tread crown
   width=.34 if style!='truck' else .40
   profile=[(-width/2,.27),(-width*.52,wheelR*.81),(-width*.42,wheelR*.96),(-width*.25,wheelR),(width*.25,wheelR),(width*.42,wheelR*.96),(width*.52,wheelR*.81),(width/2,.27)]
   v=[];f=[];N=48
   for xx,rr in profile:
    for i in range(N):a=2*np.pi*i/N;v.append(pos+[xx,rr*np.cos(a),rr*np.sin(a)])
   for j in range(len(profile)):
    for i in range(N):a=j*N+i;b=j*N+(i+1)%N;c=((j+1)%len(profile))*N+(i+1)%N;d=((j+1)%len(profile))*N+i;f.extend([[a,b,c],[a,c,d]])
   m=t.Trimesh(v,f,process=True);m.fix_normals();add(name+'_Tire',m,black,name,pos)
   add(name+'_Rim',tube(pos+[-width*.46,0,0],pos+[width*.46,0,0],.265,32),dark,name,pos)
   for face in [-1,1]:
    xx=pos[0]+face*width*.49;add(name+'_Ring_'+str(face),torus([xx,y,wheelR],.235,.026),gold if style=='sport' else metal,name,pos)
    add(name+'_Hub_'+str(face),tube([xx-.035,y,wheelR],[xx+.035,y,wheelR],.085),metal,name,pos)
    for k in range(6):
     a=k*np.pi/3;add(name+f'_Spoke_{face}_{k}',tube([xx,y+.075*np.cos(a),wheelR+.075*np.sin(a)],[xx,y+.225*np.cos(a+.13),wheelR+.225*np.sin(a+.13)],.024),metal,name,pos)
   if style=='truck':
    blocks=[]
    for k in range(24):
     a=k*2*np.pi/24
     for side2 in [-1,1]:
      m=box([0,0,0],[.18,.15,.075]);m.apply_transform(t.transformations.rotation_matrix(a,[1,0,0]));m.apply_translation(pos+[side2*.10,-(wheelR-.015)*np.sin(a),(wheelR-.015)*np.cos(a)]);blocks.append(m)
    add(name+'_Treads',t.util.concatenate(blocks),tread,name,pos)
   add(name+'_Axle',tube([x*.39,y,.44],[x*(wx-.13),y,wheelR],.065),metal)
   # coil spring between wheel and chassis
   aa=np.array([x*.43,y,.80]);bb=np.array([x*(wx-.12),y,wheelR]);add(name+'_Damper',tube(aa,bb,.058),metal)
   d=bb-aa; d/=np.linalg.norm(d);u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(d,u);pts=[aa+(bb-aa)*k/64+.085*(u*np.cos(k/64*10*np.pi)+v*np.sin(k/64*10*np.pi)) for k in range(65)];add(name+'_Spring',t.util.concatenate([tube(a,b,.018,8) for a,b in zip(pts,pts[1:])]),trim)
  # exhaust tube and nozzle
  add('Exhaust_'+str(side),tube([x*.35,-.65,.55],[x*.35,-1.55,.57],.082),metal);add('Exhaust_nozzle_'+str(side),torus([x*.35,-1.56,.57],.075,.018,axis='y'),dark)
  node('ExhaustSocket_L' if side<0 else 'ExhaustSocket_R',[x*.35,-1.61,.57]);node('AttackSocket_L' if side<0 else 'AttackSocket_R',[x*.62,.85,.66]);
 # cockpit seat and steering
 add('Seat_base',ell([0,-.38,.77],(.30,.39,.10)),seat);add('Seat_back',ell([0,-.70,1.02],(.28,.11,.34)),seat)
 add('SteeringColumn',tube([0,.27,.68],[0,.09,1.02],.035),metal);add('SteeringWheel',torus([0,.09,1.02],.16,.025,axis='y'),dark)
 for side in [-1,1]:add('Cage_'+str(side),tube([side*.36,-.73,.65],[side*.31,-.82,1.32],.045),metal)
 add('Cage_top',tube([-.31,-.82,1.32],[.31,-.82,1.32],.045),metal)
 if style!='truck':
  for x in [-.48,.48]:add('WingSupport_'+str(x),tube([x,-1.13,.65],[x,-1.29,1.13],.045),dark);add('WingEnd_'+str(x),ell([x*1.52,-1.25,1.13],(.055,.25,.12)),trim)
  add('RearWing',box([0,-1.28,1.12],[1.48,.34,.075]),paint)
  add('FrontSplitter',loft([(1.02,.58,.29,.035),(1.40,.74,.29,.04),(1.58,.53,.29,.025)]),dark)
 else:
  add('Bumper',tube([-.69,1.48,.48],[.69,1.48,.48],.075),metal)
  add('RoofBar',tube([-.45,-.04,1.38],[.45,-.04,1.38],.06),dark)
  for k in range(4):add('RoofLight_'+str(k),ell([(k-1.5)*.24,.015,1.38],(.10,.065,.065)),glow)
 # Separate stylized helmeted driver (optional node can be hidden).
 node('Driver',[0,0,0]); suit=mat(id+' suit',tuple(int(v*.65) for v in color),0,.7); visor=mat('visor',(33,48,62),.65,.15)
 add('Driver_Torso',ell([0,-.41,1.05],(.24,.18,.31)),suit,'Driver');add('Driver_Helmet',ell([0,-.38,1.46],(.23,.22,.25)),paint,'Driver');add('Driver_Visor',ell([0,-.205,1.48],(.205,.077,.11)),visor,'Driver');add('HelmetStripe',ell([0,-.38,1.49],(.044,.224,.247)),trim,'Driver')
 for x in [-1,1]:
  add('Driver_Arm_'+str(x),tube([x*.19,-.36,1.15],[x*.15,.06,1.02],.072),suit,'Driver');add('Driver_Glove_'+str(x),ell([x*.15,.065,1.02],(.072,.066,.069)),dark,'Driver')
 node('AttackSocket_Front',[0,1.59,.52]);node('AttackSocket_Rear',[0,-1.59,.53]);node('ShieldSocket',[0,0,.75]);node('UltimateSocket',[0,0,.9]);node('CameraTarget',[0,-.25,1.05]);node('DriverSeat',[0,-.38,.82]);
 path=D/(id+'.glb');path.write_bytes(s.export(file_type='glb')); print(id,len(s.geometry),sum(len(m.faces) for m in s.geometry.values()),path.stat().st_size);return s
for args in [('blitz','racer',(244,177,19),(38,45,54)),('brecher','truck',(76,105,47),(241,159,36)),('trickser','sport',(137,31,188),(249,57,195))]:build(*args)
