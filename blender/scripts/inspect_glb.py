"""Zeigt Meshes/Materialien/Texturen einer GLB und rendert eine Vorschau.
Aufruf: python3 blender/scripts/inspect_glb.py <datei.glb> [vorschau.png]  (oder blender -b -P ... -- <datei.glb>)"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
import common
args = common.argv_after_dashes()
common.reset(); common.import_glb(args[0]); print(json.dumps(common.stats(), ensure_ascii=False))
if len(args) > 1: common.render(args[1], samples=16, size=(640, 360))
