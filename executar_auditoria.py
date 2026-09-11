"""Auditoria somente de leitura; executar com Blender --background --python."""
import bpy
import json
import struct
from pathlib import Path
from datetime import datetime
from collections import Counter

root = Path(__file__).resolve().parent
source = root / 'oncalince_goethe_web.blend'
bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
report = {'data': datetime.now().astimezone().isoformat(), 'arquivo': str(source),
          'blender': bpy.app.version_string, 'objetos': [], 'dependencias': [], 'achados': []}
depsgraph = bpy.context.evaluated_depsgraph_get()
for obj in bpy.data.objects:
    item = {'nome': obj.name, 'tipo': obj.type, 'oculto_render': obj.hide_render,
            'escala': list(obj.scale), 'materiais': [s.material.name if s.material else None for s in obj.material_slots],
            'modificadores': [m.type for m in obj.modifiers]}
    if obj.type in {'MESH', 'CURVE', 'SURFACE', 'FONT', 'META'}:
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        if mesh:
            mesh.calc_loop_triangles()
            item.update(vertices=len(mesh.vertices), faces=len(mesh.polygons), triangulos=len(mesh.loop_triangles))
            evaluated.to_mesh_clear()
    report['objetos'].append(item)
for img in bpy.data.images:
    path = Path(bpy.path.abspath(img.filepath)) if img.filepath else None
    packed = bool(img.packed_file)
    missing = img.source in {'FILE', 'MOVIE', 'TILED', 'SEQUENCE'} and not packed and (not path or not path.exists())
    report['dependencias'].append({'nome': img.name, 'origem': img.source, 'caminho': str(path), 'embutida': packed, 'ausente': missing})
    if missing:
        report['achados'].append({'nivel': 'alto', 'descricao': 'Imagem externa ausente: ' + img.name, 'caminho': str(path)})
for lib in bpy.data.libraries:
    path = Path(bpy.path.abspath(lib.filepath))
    if not path.exists():
        report['achados'].append({'nivel': 'alto', 'descricao': 'Biblioteca externa ausente', 'caminho': str(path)})
report['resumo'] = {'objetos': len(report['objetos']), 'tipos': dict(Counter(o['tipo'] for o in report['objetos'])),
                    'materiais': len(bpy.data.materials), 'imagens': len(bpy.data.images),
                    'triangulos_avaliados': sum(o.get('triangulos', 0) for o in report['objetos'])}
glb_path = root / 'oncalince_goethe_web.glb'
data = glb_path.read_bytes()
magic, version, length = struct.unpack_from('<4sII', data)
assert magic == b'glTF' and version == 2 and length == len(data), 'Cabecalho GLB invalido'
chunk_length, chunk_type = struct.unpack_from('<II', data, 12)
assert chunk_type == 0x4E4F534A, 'Primeiro chunk nao e JSON'
gltf = json.loads(data[20:20 + chunk_length])
report['glb'] = {'bytes': len(data), 'meshes': len(gltf.get('meshes', [])), 'nodes': len(gltf.get('nodes', [])),
                 'materiais': len(gltf.get('materials', [])), 'animacoes': len(gltf.get('animations', [])),
                 'gerador': gltf.get('asset', {}).get('generator'), 'validacao': 'cabecalho e JSON; nao equivale ao validador completo glTF'}
for kind in ['buffers', 'images']:
    for entry in gltf.get(kind, []):
        uri = entry.get('uri', '')
        if uri and not uri.startswith('data:') and not (root / uri).exists():
            report['achados'].append({'nivel': 'alto', 'descricao': 'Dependencia GLB ausente', 'caminho': uri})
if glb_path.stat().st_mtime < source.stat().st_mtime:
    report['achados'].append({'nivel': 'medio', 'descricao': 'GLB anterior ao arquivo Blender; sincronizacao da exportacao precisa ser confirmada.'})
old = json.loads((root / 'AUDITORIA_ONCA_LINCE.json').read_text(encoding='utf-8-sig'))
report['anterior'] = {'data': old.get('data_auditoria'), 'resumo': old.get('resumo')}
out = root / 'AUDITORIA_ONCA_LINCE_ATUAL.json'
out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
lines = ['# Auditoria Onca Lince', '', 'Data: ' + report['data'], '',
         'Escopo: modelo Blender salvo, dependencias de imagens/bibliotecas e estrutura basica do GLB. Sem alteracao dos modelos.', '',
         '## Resultados', '', json.dumps(report['resumo'], ensure_ascii=False), '',
         'GLB: ' + json.dumps(report['glb'], ensure_ascii=False), '', '## Achados', '']
lines += ['- [' + a['nivel'] + '] ' + a['descricao'] + (' — ' + a['caminho'] if 'caminho' in a else '') for a in report['achados']] or ['- Nenhum problema detectado nas verificacoes executadas.']
lines += ['', '## Limites', '', 'Nao inclui inspecao visual, renderizacao, comportamento no navegador ou validacao completa glTF. Triangulos avaliados incluem geometria gerada por curvas e modificadores; a contagem anterior de meshes nao mede essa geometria.']
(root / 'AUDITORIA_ONCA_LINCE_ATUAL.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(json.dumps({'resumo': report['resumo'], 'glb': report['glb'], 'achados': report['achados']}, ensure_ascii=False))
