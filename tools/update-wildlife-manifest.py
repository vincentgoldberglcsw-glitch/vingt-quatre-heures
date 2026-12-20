"""Rebuild static deployment manifest, preserving existing ordering."""
import pathlib,json
base=pathlib.Path(__file__).resolve().parents[1]/'assets/wildlife'
p=base/'manifest.json'; old=json.loads(p.read_text())['species'] if p.exists() else []
files={q.stem for q in (base/'presets').glob('*.json')}; ids=[i for i in old if i in files]+sorted(files-set(old));p.write_text(json.dumps({'schemaVersion':1,'species':ids,'realms':{'R1':[i for i in ids if '_R1_' in i],'SEA_R2':[i for i in ids if i.startswith('SEA_R2_')],'TOXIC':[i for i in ids if i.startswith('TOXIC_')],'MONSTER':[i for i in ids if i.startswith(('INSECT_','MONSTER_'))]}},indent=2)+'\n');print(len(ids),'registered presets')
