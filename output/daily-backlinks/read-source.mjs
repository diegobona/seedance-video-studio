import fs from 'node:fs/promises';
import {FileBlob, SpreadsheetFile} from '@oai/artifact-tool';
const source = 'D:/Asideproject/！！！外链提交投票整理-来自new.web.cafeaskbountywlhmhdaoqg.xlsx';
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(source));
console.log((await workbook.inspect({kind:'workbook,sheet,table', maxChars:5000, tableMaxRows:5, tableMaxCols:10, tableMaxCellChars:100})).ndjson);
const sheets = workbook.worksheets.items.map(sheet=>({name:sheet.name, values:sheet.getUsedRange().values}));
await fs.writeFile(new URL('./source-grid.json', import.meta.url), JSON.stringify({source,sheets},null,2));
console.log(JSON.stringify(sheets.map(s=>({name:s.name,rows:s.values.length,firstRows:s.values.slice(0,8)})),null,2));
