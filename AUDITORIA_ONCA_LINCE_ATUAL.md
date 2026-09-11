# Auditoria Onca Lince

Data: 2026-09-10T00:10:42.458878-03:00

Escopo: modelo Blender salvo, dependencias de imagens/bibliotecas e estrutura basica do GLB. Sem alteracao dos modelos.

## Resultados

{"objetos": 134, "tipos": {"CAMERA": 1, "CURVE": 132, "LIGHT": 1}, "materiais": 7, "imagens": 1, "triangulos_avaliados": 29163}

GLB: {"bytes": 1120596, "meshes": 132, "nodes": 132, "materiais": 1, "animacoes": 0, "gerador": "Khronos glTF Blender I/O v3.6.28", "validacao": "cabecalho e JSON; nao equivale ao validador completo glTF"}

## Achados

- [medio] GLB anterior ao arquivo Blender; sincronizacao da exportacao precisa ser confirmada.

## Limites

Nao inclui inspecao visual, renderizacao, comportamento no navegador ou validacao completa glTF. Triangulos avaliados incluem geometria gerada por curvas e modificadores; a contagem anterior de meshes nao mede essa geometria.
