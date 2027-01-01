const {test}=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=readFileSync(path.join(__dirname,'../index.html'),'utf8');
const [,code]=html.match(/\/\* BEGIN progress accounting \*\/([\s\S]*?)\/\* END progress accounting \*\//);
const fresh=()=>({stepDone:{},stepDates:{},days:{},boardDone:{}});
const {recordStep,activeWeek,hydrate}=vm.runInNewContext(code+';({recordStep,activeWeek,hydrate})',{defaultState:fresh});
test('new day does not inherit earlier completions; duplicate change and undo are idempotent',()=>{
 const s=fresh();recordStep(s,'a',true,'day1');recordStep(s,'b',true,'day2');recordStep(s,'b',true,'day2');
 assert.deepEqual(s.days,{day1:1,day2:1});recordStep(s,'a',false,'day2');assert.deepEqual(s.days,{day2:1});
 recordStep(s,'b',false,'day2');assert.deepEqual(s.days,{});
});
test('old snapshots retain steps and previous activity, not a fictional daily total',()=>{
 const s=hydrate({stepDone:{a:true},boardDone:{x:true},days:{day1:8,day2:9}},'day2');assert.equal(s.stepDone.a,true);assert.deepEqual(s.days,{day1:8});
 recordStep(s,'b',true,'day2');assert.equal(s.days.day2,1);assert.equal(hydrate(s,'day2').days.day2,1);
});
test('current week follows the actual first incomplete block, not a five-step formula',()=>{
 const weeks=[{steps:[1,2]},{steps:[1]}];assert.equal(activeWeek(weeks,{'1-0':true}),0);
 assert.equal(activeWeek(weeks,{'0-0':true,'0-1':true}),1);assert.equal(activeWeek(weeks,{'0-0':true,'0-1':true,'1-0':true}),1);
});
