from zipfile import ZipFile,ZIP_DEFLATED
with ZipFile("qa/atas.xlsx","w",compression=ZIP_DEFLATED) as z:
 z.writestr("xl/workbook.xml",'<workbook xmlns:r="urn:r"><sheets><sheet name="Statistics" r:id="r1"/><sheet name="Journal" r:id="r2"/></sheets></workbook>')
 z.writestr("xl/_rels/workbook.xml.rels",'<Relationships><Relationship Id="r2" Target="worksheets/sheet2.xml"/></Relationships>')
 z.writestr("xl/sharedStrings.xml","<sst><si><t>NQZ6</t></si></sst>")
 rows=[['Instrument','Direction','Open Time','Close Time','Profit','Commission','Account'],['NQZ6','Long',46365.4,46365.5,225,5,'Sim1'],['NQZ6','Short',46365.45,46365.55,-100,5,'Sim1']]
 def cell(i,j,v):
  ref=chr(65+i)+str(j)
  if v=='NQZ6':return f'<c r="{ref}" t="s"><v>0</v></c>'
  if isinstance(v,str):return f'<c r="{ref}" t="inlineStr"><is><t>{v}</t></is></c>'
  return f'<c r="{ref}"><v>{v}</v></c>'
 z.writestr("xl/worksheets/sheet2.xml","<worksheet><sheetData>"+''.join('<row>'+''.join(cell(i,j,v) for i,v in enumerate(row))+'</row>' for j,row in enumerate(rows,1))+"</sheetData></worksheet>")
