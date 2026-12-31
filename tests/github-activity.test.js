import test from 'node:test';
import assert from 'node:assert/strict';
import {getActivity} from '../portfolio/github-activity-data.js';
const owner='MAROKI01', sha='a'.repeat(40), date='2026-12-31T12:00:00Z';
const event=(type,repo,payload={},extra={})=>({type,repo:{name:repo},public:true,actor:{login:owner},created_at:date,payload,...extra});
test('filters private, noisy and unrelated events; validates authorship and precise links',async()=>{
  const events=[
    event('PublicEvent','MAROKI01/DikrCursor'),event('WatchEvent','other/Watch'),
    event('CreateEvent','MAROKI01/Private',{ref_type:'repository'},{public:false}),
    event('CreateEvent','MAROKI01/Branch',{ref_type:'branch'}),
    event('PushEvent','MAROKI01/Portfolio',{head:'b'.repeat(40)}),
    event('CreateEvent','MAROKI01/NewProject',{ref_type:'repository'}),
    event('PushEvent','other/DevUP',{head:sha}),
    event('PushEvent','other/SomeoneElse',{head:'d'.repeat(40)}),
    event('PushEvent','MAROKI01/Noise',{head:'e'.repeat(40)})
  ];
  const result=await getActivity(async (url)=>({ok:true,json:async()=>url.includes('/events/public')?events:
    url.endsWith(sha)?{author:{login:owner},commit:{message:'Implement robust task filtering'},stats:{total:30}}:
    url.endsWith('d'.repeat(40))?{author:{login:'somebody-else'},commit:{message:'Implement feature'}}:
    {author:{login:owner},commit:{message:'fix typo'},stats:{total:1}}}));
  assert.deepEqual(result.items.map(x=>x.name),['DikrCursor','NewProject','DevUP']);
  assert.equal(result.items[2].url,'https://github.com/other/DevUP/commit/'+sha);
});
test('failure of one commit request does not hide public repo activity', async()=>{
  const result=await getActivity(async url=>url.includes('/events/public')?
    {ok:true,json:async()=>[event('PushEvent','other/DevUP',{head:sha}),event('PublicEvent','MAROKI01/Nabra')]}:
    {ok:false,status:403});
  assert.equal(result.items.length,1); assert.equal(result.items[0].name,'Nabra');
});
