"""Run with the linked Nature Communications Source Data xlsx, using openpyxl."""
import openpyxl,json,sys
from pathlib import Path
book=openpyxl.load_workbook(sys.argv[1],read_only=True,data_only=True)
out={}
for sheet in book:
    name=sheet.title.strip()
    if name not in ('Figure 1d','Figure 2b'):continue
    rows=list(sheet.values)
    assert [r[0] for r in rows[2:]]==[0,20,35]
    for col in range(1,11,2):
        lipid=rows[0][col].split()[0]
        assert rows[1][col+1]=='SD'
        out.setdefault(lipid,{})[name[-1]]=[list(row[col:col+2]) for row in rows[2:]]
path=Path('src/content/membrane-data.json')
if '--extract' in sys.argv:path.write_text(json.dumps(out,indent=2)+'\n')
assert len(out)==5 and all(set(v)=={'b','d'} for v in out.values())
assert json.loads(path.read_text())==out
print('All 30 measurements and 30 SD values match the source workbook.')
