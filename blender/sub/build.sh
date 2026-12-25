#!/bin/sh
# makes the submarine's three files (about a minute): sh blender/sub/build.sh [near in lo]
cd "$(dirname "$0")/../.." || exit 1
T=${TMPDIR:-/tmp}/subm;mkdir -p $T;P=/tmp/bl/bin/python
for l in ${*:-near in mid far};do $P -B blender/sub/make_sub.py -- $T $l $T 2>&1 | grep "triangles\|rror:" & done;wait
$P -B - <<'P' >/dev/null
import bpy,os
T=os.environ.get('TMPDIR','/tmp')+'/subm/';bpy.ops.wm.read_factory_settings(use_empty=True)
for f in('mid','far'):bpy.ops.import_scene.gltf(filepath=T+f+'.glb')
for o in bpy.data.objects:
    if o.type=='MESH':o.data.materials.clear()
bpy.ops.export_scene.gltf(filepath=T+'lo.glb',export_format='GLB',export_extras=True,export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,export_materials='NONE',export_yup=True)
P
export BITS=13
node blender/dive/pack.mjs $T/near.glb models/food/dive_sub.glb;node blender/dive/pack.mjs $T/in.glb models/food/dive_subin.glb;node blender/dive/pack.mjs $T/lo.glb models/food/dive_sublo.glb
