import {test} from "node:test"; import assert from "node:assert";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../core/index.html",import.meta.url),"utf8");
const js=html.split("<script>")[1].split("/* ---- stage ---- */")[0];
const mod={exports:{}}; new Function("module",js)(mod);
const {matchFx,affectionTier,timeLine,chatReply,parseExprTag,nextBehavior,EXPRS}=mod.exports;
test("keyword fx",()=>{assert.equal(matchFx("谢谢你").expr,"shy");assert.equal(matchFx("生日快乐").fx,"🎉");assert.equal(matchFx("随便聊聊"),null)});
test("affection tiers",()=>{assert.equal(affectionTier(0),"初次见面");assert.equal(affectionTier(99),"形影不离")});
test("time lines",()=>{assert.match(timeLine(3),/晚/);assert.match(timeLine(8),/早上/);assert.match(timeLine(23),/夜深/)});
test("chat remembers name",()=>{assert.equal(chatReply("我叫小明",{}).setName,"小明")});
test("chat comfort uses tired + calm idle default",()=>{
  assert.equal(chatReply("我好累",{name:"小明"}).expr,"tired");
  assert.ok(["idle","happy"].includes(chatReply("随便聊聊",{}).expr))});
test("LLM expression tag parsing",()=>{
  assert.deepEqual(parseExprTag("[expr:shy] 嘿嘿"),{expr:"shy",text:"嘿嘿"});
  assert.deepEqual(parseExprTag("没有标签"),{expr:"idle",text:"没有标签"});
  assert.equal(EXPRS.length,8)});
test("shimeji behavior picker",()=>{
  assert.equal(nextBehavior(0),"wander");assert.equal(nextBehavior(.5),"sit");
  assert.equal(nextBehavior(.7),"edge");assert.equal(nextBehavior(.8),"climb");
  assert.equal(nextBehavior(.95),"idleAction")});
test("8 sprites embedded, optional features present",()=>{
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,8);
  for(const n of EXPRS) assert.match(html,new RegExp(n+':"data:image/webp;base64,'),n);
  assert.ok(!/assets\/sprites/.test(html),"no relative sprite paths");
  assert.ok(!/<link|<script src/.test(html),"no static external css/js; Live2D libs load on demand");
  assert.match(html,/pixi-live2d-display@0\.4\.0/);
  assert.match(html,/live2dcubismcore\.min\.js/);
  assert.match(html,/SpeechRecognition/); assert.match(html,/speechSynthesis/);
  assert.match(html,/chat\/completions/);
  assert.ok(!/sk-[A-Za-z0-9]{16,}/.test(html),"no hardcoded API key")});
const {PERSONALITIES,personaLine,rpsResult,fortuneFor,JOKES}=mod.exports;
test("5 personalities with distinct lines and TTS defaults",()=>{
  assert.equal(Object.keys(PERSONALITIES).length,5);
  const lines=Object.keys(PERSONALITIES).map(k=>personaLine("greet",{personality:k}));
  assert.equal(new Set(lines).size,5);
  for(const p of Object.values(PERSONALITIES)){assert.ok(p.pitch>0&&p.rate>0&&p.label)}});
test("smarter chat: topic memory + multi-turn follow-up + no-repeat jokes",()=>{
  const st={name:"小明",affection:20};
  const r1=chatReply("工作好多，开会开不完",st,{hour:15});
  assert.match(r1.reply,/工作/); assert.ok(st.memory.topics.includes("work"));
  const r2=chatReply("就是汇报卡住了",st,{hour:15});
  assert.match(r2.reply,/最急|计时|拆/);
  const jokes=new Set(); for(let i=0;i<8;i++)jokes.add(chatReply("讲个笑话",st,{}).reply);
  assert.ok(jokes.size>=6,"jokes should not repeat quickly: "+jokes.size);
  assert.ok(JOKES.length>=10)});
test("rps + fortune deterministic",()=>{
  assert.equal(rpsResult("rock","scissors"),"win");
  assert.equal(rpsResult("rock","paper"),"lose");
  assert.equal(rpsResult("paper","paper"),"draw");
  assert.deepEqual(fortuneFor("2026-12-19"),fortuneFor("2026-12-19"))});
test("games and extras present in page",()=>{
  for(const s of ["追我呀","躲猫猫","猜拳","接星星","每日签到","换装小配件","成就徽章","软萌撒娇","毒舌傲娇","fakewin"])
    assert.ok(html.includes(s),s)});
