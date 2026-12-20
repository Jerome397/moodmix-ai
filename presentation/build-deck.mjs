import fs from 'node:fs/promises';
import { makeSpeakerNotesParagraphs } from 'file:///C:/Users/user/.codex/plugins/cache/openai-primary-runtime/presentations/26.1218.11356/skills/presentations/container_tools/artifact_tool_utils.mjs';

const ROOT = 'C:/Users/user/OneDrive/Desktop/moodmix-AI';
const C = {navy:'#0B101B', ink:'#102532', muted:'#536875', mint:'#8DE4BD', teal:'#087F6D', line:'#D3DDD9', paper:'#F5F7F2', gold:'#D6A44C', light:'#D7E4E6', red:'#AF4D45'};
const noLine = {style:'solid',fill:'none',width:0};

function text(s, value, x, y, w, h, size=20, color=C.ink, bold=false, name='Body') {
  const p=s.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:noLine});
  p.text=value;
  p.text.style={fontFamily:'Arial',fontSize:`${size}pt`,color,bold,verticalAlignment:'top',insets:0,wrap:'word'};
  return p;
}
function rect(s,x,y,w,h,fill,line='none',radius=0){return s.shapes.add({geometry:'rect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:line==='none'?0:1},borderRadius:radius});}
function line(s,x,y,w,fill=C.line){return rect(s,x,y,w,1.5,fill);}
function box(s,label,x,y,w,h,dark=false){const a=rect(s,x,y,w,h,dark?'#172B38':'#E7EEE9',dark?'#31505B':C.line,10);text(s,label,x+18,y+20,w-36,h-30,18,dark?C.light:C.ink,true);return a;}
function arrow(s,a,b,from='right',to='left',color=C.teal){s.shapes.connect(a,b,{kind:'elbow',fromSide:from,toSide:to,line:{style:'solid',fill:color,width:2.5},tail:{type:'triangle',width:'med',length:'med'}});}
function base(p, title, subtitle, dark=false){const s=p.slides.add({width:1280,height:720});s.background.fill=dark?C.navy:C.paper;text(s,title,64,52,1152,62,32,dark?'#F6FAF7':C.ink,true,'Title');if(subtitle)text(s,subtitle,64,125,1120,65,18,dark?C.light:C.muted,false,'Subtitle');text(s,'MoodMix AI',64,664,160,22,10,dark?C.mint:C.teal,true,'Brand');return s;}
function source(s,v,dark=false){text(s,v,250,663,956,32,9,dark?'#A6BFC1':C.muted,false,'Source footnote');}
function metric(s,v,label,x,y,w=310,dark=false){text(s,v,x,y,w,86,55,dark?C.mint:C.teal,true,'Metric');text(s,label,x,y+90,w,66,18,dark?C.light:C.muted);}
function note(s,d){s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:[`${d.speaker} | ${d.seconds} seconds`,d.script],sources:d.sources.map(v=>v.startsWith('http')?v:`MoodMix AI repository: ${v}. https://github.com/Jerome397/moodmix-ai`)});}

export async function build({presentation,input}){
 const talk=JSON.parse(await fs.readFile(`${ROOT}/presentation/moodmix-talk.json`,'utf8'));
 const evaluation=JSON.parse(await fs.readFile(`${ROOT}/evaluation/results.json`,'utf8'));
 for(const i of input.indices){
  const d=talk.slides[i]; let s;
  if(i===0){
    if(presentation.slides.items.length===1 && presentation.slides.items[0].shapes.items.length===0) presentation.slides.delete(0);
    s=presentation.slides.add({width:1280,height:720});s.background.fill=C.navy;
    s.images.add({path:`${ROOT}/presentation/assets/cover-art.png`,fit:'cover',position:{left:0,top:0,width:1280,height:720},alt:'Concept illustration of sound flowing through headphones into ordered track tiles'});
    rect(s,0,0,570,720,C.navy);
    text(s,'MoodMix AI',64,70,510,55,26,C.mint,true,'Brand');
    text(s,'From sound\nto intent',64,174,570,194,54,'#F7FCFA',true,'Title');
    text(s,'A generative music agent\ngrounded in real tracks',64,385,500,82,23,C.light,false,'Subtitle');
    line(s,64,519,440,'#36524E');
    text(s,'Jerome Khater\nLynn Mechrek  /  Lynn Najm\nKarl Iskandar  /  Joseph Yaghi',64,549,510,115,17,'#C3D6D5');
    d.sources.push('Cover: generated conceptual illustration, built-in ImageGen; presentation/assets/cover-art.png');
  }
  if(i===1){s=base(presentation,d.title,'Natural-language requests combine musical preferences with practical constraints');
    text(s,'“Ten minutes of jazz.\nStart gently.\nBuild toward a lively finish.”',70,223,765,205,34,C.ink,true,'User request');
    line(s,70,468,710);text(s,'Research question',70,495,300,34,18,C.teal,true,'Panel heading');text(s,'Can a generative planner interpret intent\nand return a verifiable playlist?',70,539,740,83,24,C.ink);
    line(s,904,226,303,C.teal);text(s,'The engineering challenge',904,249,303,69,23,C.ink,true,'Panel heading');text(s,'Interpret the request\n\nKeep track facts canonical\n\nCheck time and energy',904,347,303,240,20,C.muted);
    source(s,'Source: MoodMix AI planner design and validation rules');}
  if(i===2){s=base(presentation,d.title,'The original application remains available beside the conversational Studio');
    text(s,'MoodMix',70,216,455,44,26,C.ink,true,'Panel heading');text(s,'Audio analysis, form-based planning\nand recorded evaluation results',70,274,470,76,21,C.muted);
    text(s,'MoodMix Studio',720,216,488,44,26,C.ink,true,'Panel heading');text(s,'Conversational plans, catalog tools\nand iterative playlist refinement',720,274,488,76,21,C.muted);
    line(s,70,386,1135);
    const labels=['Audio / text','Retrieve real tracks','Gemini planning','Validate result'];let nodes=labels.map((v,k)=>box(s,v,70+k*290,444,250,95));nodes.slice(0,-1).forEach((a,k)=>arrow(s,a,nodes[k+1]));
    text(s,'Streamlit interfaces     FastAPI for the original backend     Shared Python analysis and catalog',70,578,1130,50,18,C.muted);
    source(s,'Source: MoodMix AI application architecture and launch scripts');}
  if(i===3){s=base(presentation,d.title,'Only a compact tempo and model-score summary reaches Gemini');
    metric(s,'30 s','Maximum analyzed excerpt',70,221,315);metric(s,'200 MiB','Maximum upload size',70,422,370);
    text(s,'Signal features',490,220,310,43,24,C.ink,true,'Panel heading');line(s,490,274,300,C.teal);text(s,'Estimated BPM\nRMS amplitude and dBFS\nSpectral centroid / bandwidth\nSpectral rolloff\nZero-crossing rate',490,307,335,225,18.5,C.muted);
    text(s,'Neural estimates',869,220,340,43,24,C.ink,true,'Panel heading');line(s,869,274,340,C.teal);text(s,'MusiCNN encoder\nLocal ONNX inference',869,307,340,75,21,C.ink);text(s,'4 independent mood attributes\n9 genre classes\nUncalibrated model scores',869,418,340,131,19,C.muted);
    text(s,'RMS signal level and catalog energy use different scales',490,582,718,44,18,C.teal,true);
    source(s,'Source: MoodMix AI audio pipeline and MTG-UPF model manifest');}
  if(i===4){s=base(presentation,d.title,'Canonical metadata supplies identity, duration, tempo, energy and provenance');
    metric(s,'240','Real FMA track records',70,218,350);metric(s,'12','Catalog genres',490,218,300);metric(s,'60','Initial candidate limit',902,218,300);
    text(s,'Retrieval provides evidence for generation',70,424,1100,48,25,C.ink,true,'Panel heading');
    const t=s.tables.add({rows:3,columns:4,left:70,top:491,width:1138,height:115,columnWidths:[350,285,255,248],values:[['Grounding','Numeric ranking','Audio cues','Agent expansion'],['Real track IDs','BPM and energy distance','Soft genre preference','Up to 120 candidates'],['Canonical song facts','Genre / duration filtering','Explicit taxonomy mapping','Search preserves constraints']]});
    for(let r=0;r<3;r++)for(let c=0;c<4;c++){let cell=t.getCell(r,c);cell.fill=r===0?'#DDEAE1':C.paper;cell.text.style={fontFamily:'Arial',fontSize:r===0?'17pt':'15pt',color:r===0?C.ink:C.muted,bold:r===0,insets:8};}
    source(s,'Source: FMA catalog manifest and MoodMix AI retrieval implementation. Catalog moods are unannotated');}
  if(i===5){s=base(presentation,d.title,'The original LLM mode conditions a pretrained Transformer on retrieved metadata');
    text(s,'A bounded playlist decision',70,218,540,45,26,C.ink,true,'Panel heading');
    text(s,'Python offers up to 8 valid mixes',70,287,548,45,23,C.teal,true);
    ['User intent and audio cues','Candidate track metadata','Duration-checked alternatives'].forEach((v,k)=>{line(s,70,363+k*64,500);text(s,v,82,376+k*64,510,35,20,C.muted);});
    rect(s,700,213,508,342,'#142B35');text(s,'Generated structured output',730,244,449,43,24,C.mint,true,'Panel heading');text(s,'Selected option and track sequence\n\nPlaylist title and rationale\n\nGrounded notes for each track',730,316,449,211,22,'#EDF7F2');
    text(s,'Course concepts',70,594,250,30,17,C.teal,true,'Panel heading');text(s,'Transformer inference   Retrieved context   Structured JSON   Pydantic validation',310,594,895,33,17,C.ink);
    source(s,'Source: MoodMix AI generation, option construction and schema contracts. Pretrained model, no custom LLM training');}
  if(i===6){s=base(presentation,d.title,'Model-directed actions connect generative decisions to deterministic checks',true);
    const a=box(s,'Generate musical brief',70,241,300,92,true);const b=box(s,'Propose tool action',490,241,300,92,true);const c=box(s,'Execute Python tool',910,241,300,92,true);arrow(s,a,b,'right','left',C.mint);arrow(s,b,c,'right','left',C.mint);
    const e=box(s,'Critique or revise',490,474,300,92,true);arrow(s,c,e,'bottom','right',C.mint);arrow(s,e,b,'top','bottom',C.mint);
    text(s,'Phase budgets\nPreferences and summary',70,365,318,88,19,C.light);
    text(s,'search_catalog\nvalidate_playlist\nfit_playlist',820,365,220,108,18,C.light);
    text(s,'At most 5 Gemini calls per message',70,586,800,42,25,C.mint,true);
    source(s,'Source: MoodMix Studio agent. Application-dispatched JSON tool protocol. Phase boundaries remain soft intentions',true);}
  if(i===7){s=base(presentation,d.title,'Refinement includes the previous brief and selected track metadata as context');
    text(s,'Initial request',70,224,295,34,17,C.teal,true,'Panel heading');text(s,'“Create 10 minutes of jazz,\nstarting gently and building energy.”',70,277,1000,105,31,C.ink,true);
    line(s,70,406,1138);
    text(s,'Follow-up',70,439,295,34,17,C.teal,true,'Panel heading');text(s,'“Keep the duration. Make it calmer\nand include more artists.”',70,491,1000,105,31,C.ink,true);
    text(s,'Existing mix + new instruction = revised structured plan',70,606,1138,35,18,C.muted);
    source(s,'Source: MoodMix Studio conversation design and context tests. Illustrative interaction, not a measured quality result');}
  if(i===8){s=base(presentation,d.title,'Original planner development run, 11 November 2026. Six baseline / LLM pairs');
    const cases=['gentle_jazz','electronic_build','rock_cooldown','mixed_artists','short_pop','long_variety'];
    const labels=['Jazz','Electronic','Rock','Mixed','Pop*','Variety'];
    text(s,'Distinct artists per final playlist',70,218,730,40,23,C.ink,true,'Panel heading');
    const vals=mode=>cases.map(id=>evaluation.rows.find(r=>r.case_id===id&&r.requested_mode===mode).artist_count);
    s.charts.add('bar',{position:{left:64,top:276,width:775,height:315},categories:labels,series:[{name:'Baseline',values:vals('baseline'),fill:'#617C87'},{name:'LLM requested',values:vals('llm'),fill:C.teal}],barOptions:{direction:'column',grouping:'clustered',gapWidth:90},hasLegend:true,legend:{position:'bottom',textStyle:{typeface:'Arial',fontSize:'13pt',fill:C.muted}},chartFill:C.paper,plotAreaFill:C.paper,chartLine:noLine,plotAreaLine:noLine,dataLabels:{showValue:true,position:'outEnd',textStyle:{typeface:'Arial',fontSize:'14pt',fill:C.ink,bold:true}},xAxis:{textStyle:{typeface:'Arial',fontSize:'13pt',fill:C.muted},line:noLine},yAxis:{min:0,max:9,majorUnit:3,textStyle:{typeface:'Arial',fontSize:'12pt',fill:C.muted},majorGridlines:{style:'solid',fill:C.line,width:1},line:noLine}});
    metric(s,'5 / 6','Successful LLM attempts',905,215,300);text(s,'12 / 12 final outputs valid',905,402,300,78,24,C.ink,true);text(s,'2.16 s mean latency\nSuccessful LLM outputs only',905,519,300,96,20,C.muted);
    source(s,'Source: MoodMix AI paired development evaluation. *Pop used fallback after HTTP 503. Validity includes fallback. No human quality ratings');}
  if(i===9){s=base(presentation,d.title,'One later tool-enabled integration trial completed a 600-second mix in four calls',true);
    const stages=[['1','Musical brief','Structured plan'],['2','Fitting rejected','Invalid track IDs'],['3','Fitting accepted','Validated playlist'],['4','Critique complete','Agent finishes']];
    const nodes=stages.map((v,k)=>{const x=70+k*291; text(s,v[0],x,225,250,91,54,k===1?C.gold:C.mint,true);text(s,v[1],x,346,250,69,23,'#F3F8F6',true,'Panel heading');text(s,v[2],x,432,250,75,19,C.light);return rect(s,x,535,250,5,k===1?C.gold:C.mint);});
    text(s,'Earlier development: 2 runs exhausted the call budget after duration failures and used fallback',70,582,1140,51,18,C.light);
    source(s,'Source: MoodMix Studio development trace, trial 3. Trials used evolving code. This is not a success-rate benchmark',true);}
  if(i===10){s=base(presentation,d.title,'Software correctness and recommendation quality require different evidence');
    metric(s,'91','Automated tests passed',70,220,430);text(s,'Audio and upload checks\nCanonical IDs and duration\nProvider failures and fallback\nAudio-to-form handoff\nAgent feedback and call limits',70,428,470,192,20,C.muted);
    line(s,669,224,537,C.teal);text(s,'What remains to evaluate',669,247,537,47,26,C.ink,true,'Panel heading');
    text(s,'Blinded human relevance ratings\nInstruction satisfaction on held-out prompts\nStudio against existing planners',669,331,537,162,21,C.muted);
    text(s,'Known limits',669,527,537,34,19,C.teal,true,'Panel heading');text(s,'Small historical catalog, unknown track moods,\nestimated tempo and provider availability',669,575,537,66,17.5,C.muted);
    source(s,'Source: Current MoodMix AI test run and evaluation protocol. 91 passed in 29.78 seconds. Human ratings remain uncollected');}
  if(i===11){s=base(presentation,d.title,'MoodMix AI: From Sound to Intent',true);
    text(s,'An inspectable musical plan',70,235,1100,70,36,'#F4FAF6',true,'Closing statement');text(s,'Local audio cues inform generation.\nReal metadata grounds every selected track.\nTool feedback makes the agent observable.',70,343,1100,174,27,C.light);
    text(s,'Next research step: establish listener preference',70,563,1110,44,23,C.mint,true);
    const repo=text(s,'github.com/Jerome397/moodmix-ai',70,616,1000,33,17,C.light);repo.hyperlink={uri:'https://github.com/Jerome397/moodmix-ai',isExternal:true};
    source(s,'Source: MoodMix AI project repository and documented evaluation roadmap',true);}
  note(s,d);
 }
 return {slideCount:presentation.slides.items.length,built:input.indices};
}
