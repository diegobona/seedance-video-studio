import fs from 'node:fs/promises';
const statePath=new URL('./state.json',import.meta.url);
const queue=JSON.parse(await fs.readFile(new URL('./queue.json',import.meta.url),'utf8')).queue;
const state=JSON.parse(await fs.readFile(statePath,'utf8'));
const run=JSON.parse(await fs.readFile(new URL('./current-run.json',import.meta.url),'utf8'));
for (const record of run.records) {
  const entry=queue.find(e=>record.sourceId ? e.id===record.sourceId : e.hostname===record.hostname);
  const full={...record,sourceRow:entry?.sourceRow,order:entry?.order,checkedAt:run.date,runId:run.id};
  const index=state.records.findIndex(e=>(record.sourceId && e.sourceId===record.sourceId) || (record.hostname && e.hostname===record.hostname));
  if(index>=0) state.records[index]=full; else state.records.push(full);
  if(record.countAsNewSuccess===true || ['submitted_pending_review','published','existing_submission','existing_backlink'].includes(record.status)) state.priorSubmissions[record.hostname]=full;
}
state.lastRun={id:run.id,date:run.date,status:run.status,successfulNewSubmissions:run.records.filter(e=>e.countAsNewSuccess).length};
state.nextOrder=run.nextOrder;
if(Number.isInteger(run.resumePendingFromOrder)) state.resumePendingFromOrder=run.resumePendingFromOrder;
const idx=state.dailyRuns.findIndex(e=>e.id===run.id);
const summary={...state.lastRun,successfulDomains:run.records.filter(e=>e.countAsNewSuccess).map(e=>e.hostname)};
if(idx>=0) state.dailyRuns[idx]=summary; else state.dailyRuns.push(summary);
await fs.writeFile(statePath,JSON.stringify(state,null,2));
console.log(JSON.stringify(state.lastRun));
