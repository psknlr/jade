import bpy,os
from mathutils import Matrix
sc=bpy.context.scene
assert sc.name.startswith('紫玉')
bpy.context.view_layer.update()
original={ob.name:ob.matrix_world.copy() for ob in sc.objects}
origcamera=sc.camera
collection=bpy.data.collections.new('00  ·  总控  /  Assembly controls')
sc.collection.children.link(collection)
def ctrl(name,pivot,children,size):
    emp=bpy.data.objects.new(name,None)
    emp.empty_display_type='CIRCLE';emp.empty_display_size=size;emp.location=pivot
    emp.show_name=False;emp.color=(.75,.35,.73,1)
    collection.objects.link(emp)
    for child in children:
        if child.parent:continue
        child.parent=emp
        child.matrix_parent_inverse=Matrix.Translation(pivot).inverted()
    return emp
ctrls=[]
g=list(sc.collection.children)
parts=list(g[2].children)
ti=[(0,.29,4.719),(-1.501,-.644,1.144),(-2.644,-.012,1.14),(-1.853,-1.937,1.142),(1.501,-.644,1.144),(2.644,-.012,1.14),(1.853,-1.937,1.142)]
for i,(co,pos) in enumerate(zip(parts,ti)):
    children=list(co.all_objects)
    assert len(children)>0
    assert any(ob.name.startswith('Jadeite shaft') and abs(ob.location.x-pos[0])<.001 for ob in children)
    if i==0:children.append(next(ob for ob in g[6].objects if 'Empress' in ob.name and ob.type=='EMPTY'))
    ctrls.append(ctrl('Tower  %02d   /   '%(i+1)+co.name,pos,children,.74))
for i,pivot,size in [(0,(0,0,0),4.325),(1,(0,0,1.143),2.419),(3,(0,-2.47,.729),1.011),(4,(0,0,1.127),3.256),(5,(0,0,.752),4.154),(6,(-3.173,-.721,3.458),.337)]:
    ctrls.append(ctrl('CTRL   /   '+g[i].name,pivot,list(g[i].all_objects),size))
master=ctrl('◆   紫玉海澜   /   Master',(0,0,0),ctrls,4.597)
bpy.context.view_layer.update()
maxerr=max(max(abs(o.matrix_world[r][c]-original[o.name][r][c]) for r in range(4) for c in range(4)) for o in sc.objects if o.name in original)
assert maxerr<.00002,maxerr
cams=sorted([o for o in sc.objects if o.type=='CAMERA'],key=lambda o:o.name)
cams[2].data.lens*=1.326
cams[2].data.dof.focus_distance-=.23
cams[3].data.lens*=1.031
cams[4].data.lens*=1.247
for i,name in enumerate(['正面  /  Portrait','侧面  /  Oblique','紫玉  /  Portal','蝶冠  /  Crown','花浪  /  Bloom']):
    mk=sc.timeline_markers.new(name,frame=i+1);mk.camera=cams[i]
sc.frame_start=1;sc.frame_end=5;sc.frame_set(1)
assert sc.camera==origcamera
sc['Viewing']='Frames 1 to 5 select the five camera compositions. Press F12 in Blender for Cycles.'
sc['Design size']='Approx. 42 cm tall at the illustrative scale.'
sc.render.filepath='//Ocean_Aria_'
t=bpy.data.texts.new('00  ·  阅读我   /   Read me')
t.write('''紫玉海澜    OCEAN ARIA
七塔珠宝城堡   |   Blender 4.3 · Cycles

使用时间轴上的 1 至 5 帧切换固定镜头，每帧对应一个构图。
01  正面全景     02  侧面全景     03  紫玉拱门     04  蝴蝶塔冠     05  花丛卷浪
视口默认显示材质色，按 F12 渲染当前相机。灯光与桌面在集合 08。
工程预设 1920 × 2400 像素，96 采样上限，可在渲染属性中自行调整。

展开集合 00，可选中总控移动整座摆件，也可分别调整各塔。
主塔蝴蝶随主塔移动。花园和门廊由各自的控制对象管理。
集合 01 至 07 为造型部件。宫墙和塔体使用程序化玉石材质。
玫瑰和蝶翼保留顶点颜色，海浪使用 Sea silk 属性。修改网格时请保留这些属性。

工程单位按一件高约 42 厘米的收藏摆件设定。照片未提供实物尺寸，
背面和遮挡区域由设计补全。模型用于视觉展示，薄片、镶件及组合部件保留独立几何。

Select frames 1 through 5 for the five still cameras. F12 renders the selected view.
The master and individual assembly controls are in collection 00.
The procedural materials and vertex colors are self-contained.
''')
for area in bpy.data.screens.get("Scripting").areas if bpy.data.screens.get('Scripting') else []:
    if area.type=='TEXT_EDITOR':area.spaces.active.text=t
print('Verified transform preservation',maxerr,'Camera views',len(cams),'Controls',len(ctrls)+1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','Violet_Jade_Ocean_Aria.blend'),compress=True)
