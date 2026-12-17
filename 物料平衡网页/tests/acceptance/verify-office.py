"""读取实际下载的 OOXML 和 Word 兼容 HTML 剪贴板（不是虚构 DOCX）。D15/D22/D42-D44。"""
from pathlib import Path
from html.parser import HTMLParser
from openpyxl import load_workbook
from math import isclose
import re,sys
p=Path(sys.argv[1])
names=['special','ordinary','single','p4','water','element']
def two(n):return isclose(n,round(n,2),rel_tol=0,abs_tol=1e-8)
for n in names:
 w=load_workbook(p/(n+'.xlsx'),data_only=True);assert w.sheetnames,n
 for s in w:
  if n=='special':
   assert s.max_column==8,(s.title,s.max_column)
   text=[c.value for row in s for c in row if isinstance(c.value,str)]
   ix=[text.index(t) for t in ['物料平衡表','P4 分工序物料平衡','水平衡表','元素平衡表']]
   assert ix==sorted(set(ix)),s.title
   merged=set(str(r) for r in s.merged_cells.ranges)
   headers=[c.row for c in s['A'] if c.value=='投入' and s.cell(c.row,5).value=='产出']
   assert len(headers)>=4,(s.title,headers)
   for i in headers:
    assert {'A%d:D%d'%(i,i),'E%d:H%d'%(i,i),'A%d:B%d'%(i+1,i+1),'E%d:F%d'%(i+1,i+1)}<=merged,(s.title,i,merged)
  for row in s:
   for c in row:
    if c.data_type=='n' and isinstance(c.value,(int,float)) and not isinstance(c.value,bool):
     if n=='ordinary' and '原始台账' in s.title:continue # D44 全精度原始台账
     assert two(c.value),(n,s.title,c.coordinate,c.value)
 print('PASS D42/D43/D44 actual XLSX',n,w.sheetnames)
class Tables(HTMLParser):
 def __init__(self):super().__init__();self.rows=[];self.row=None;self.cell=None
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='tr': self.row=[]
  if t in ('td','th') and self.row is not None:self.cell=[int(a.get('colspan',1)),int(a.get('rowspan',1)),'']
 def handle_data(self,data):
  if self.cell is not None:self.cell[2]+=data
 def handle_endtag(self,t):
  if t in ('td','th') and self.cell is not None:self.row.append(self.cell);self.cell=None
  if t=='tr' and self.row is not None:self.rows.append(self.row);self.row=None
for f in sorted(p.glob('copy*.html')):
 t=Tables();t.feed(f.read_text());assert t.rows,f
 if f.name=='copy.html':
  assert sum(c[0] for c in t.rows[0])==9,t.rows[0] # D15正式物料平衡保留序号
  assert [c[0] for c in t.rows[0]].count(2)==2,t.rows[0]
 for row in t.rows:
  for _,_,v in row:
   v=v.strip().replace(',','')
   if re.fullmatch(r'-?\d+\.\d+',v):assert len(v.split('.')[1])<=2,(f,v)
 assert 'data-trace151' not in f.read_text()
 print('PASS D15/D44 Word-compatible clipboard HTML parsed',f.name,len(t.rows))
assert (p/'copy.html').stat().st_size>0
