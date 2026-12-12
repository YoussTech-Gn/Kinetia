// Builds the Phase 4 blind folder: 3 runs x 2 arms x 2 tasks, fresh opaque codes, private key.json.
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync,cpSync,renameSync} from 'node:fs';
import {join,relative} from 'node:path';
import {createHash,randomBytes,randomInt} from 'node:crypto';

const repo='<REPO_DIR>';
const root=join(repo,'evals/results/day24/competitors');
const out=join(root,'phase4');
const tasks=['03-toasts','04-save-button'];
const arms=['kinetia','emil-skills'];
const model='claude-opus-5-5';
const firstRunPhase={kinetia:'phase3','emil-skills':'phase1'};

const read=p=>JSON.parse(readFileSync(p,'utf8'));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
function files(dir){
  return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    const p=join(dir,e.name);
    if(e.isSymbolicLink())throw Error('Unexpected symlink: '+p);
    return e.isDirectory()?files(p):[p];
  });
}
const manifest=dir=>files(dir).map(p=>({path:relative(dir,p).replaceAll('\\','/'),sha256:hash(p)})).sort((a,b)=>a.path.localeCompare(b.path));
const promptOf=task=>readFileSync(join(repo,'evals/tasks',task,'TASK.md'),'utf8').split('\n').filter(s=>s.startsWith('> ')).map(s=>s.slice(2).trimEnd()).join('\n').trim();

const attemptsOf=(phase,arm,task)=>readdirSync(join(root,phase,arm,task),{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>{
  const path=`${phase}/${arm}/${task}/${e.name}`;
  return {...read(join(root,path,'run.json')),path,runName:e.name.split('-')[0]};
});

const selected=[],nonCompleted=[];
for(const arm of arms)for(const task of tasks){
  const attempts=[...attemptsOf(firstRunPhase[arm],arm,task),...attemptsOf('phase4',arm,task)];
  nonCompleted.push(...attempts.filter(m=>m.status!=='COMPLETED'));
  for(const runName of ['run1','run2','run3']){
    const done=attempts.filter(m=>m.status==='COMPLETED'&&m.runName===runName);
    if(done.length!==1)throw Error(`Expected one completed ${arm}/${task}/${runName}; found ${done.length}`);
    const m=done[0];
    const usage=Object.keys(m.model_usage??{});
    if(m.arm!==arm||m.task!==task||m.model!==model||m.exit_status!==0||m.leak!=='none'||usage.length!==1||usage[0]!==model)throw Error('Invalid run metadata: '+m.path);
    if(m.prompt!==promptOf(task))throw Error('Task prompt mismatch: '+m.path);
    if(!m.discovery_verified_before_prompt?.pass||m.installed_skills.length!==(arm==='kinetia'?1:22))throw Error('Skill discovery failed: '+m.path);
    selected.push(m);
  }
}
if(new Set(selected.map(m=>m.cwd.toLowerCase())).size!==selected.length)throw Error('Workspace reused');

const keyPath=join(out,'key.json'),blind=join(out,'blind'),stage=join(out,'blind-staging');
if([keyPath,blind,stage].some(existsSync))throw Error('Refusing to overwrite an existing key.json or blind folder');

const shuffled=[...selected];
for(let i=shuffled.length-1;i>0;i--){const j=randomInt(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}

const codes=new Set();
while(codes.size<shuffled.length)codes.add('C-'+randomBytes(4).toString('hex'));
const codeList=[...codes];

mkdirSync(stage);
const mappings=shuffled.map((m,i)=>{
  const code=codeList[i],dest=join(stage,code),source=join(root,m.path);
  mkdirSync(dest);
  cpSync(join(source,'answer.md'),join(dest,'answer.md'));
  cpSync(join(source,'project'),join(dest,'project'),{recursive:true});
  const copy=manifest(join(dest,'project'));
  if(hash(join(dest,'answer.md'))!==hash(join(source,'answer.md'))||JSON.stringify(copy)!==JSON.stringify(manifest(join(source,'project'))))throw Error('Coded-copy integrity failure');
  return {code,arm:m.arm,task:m.task,run:m.runName,run_path:m.path,answer_sha256:hash(join(dest,'answer.md')),project_manifest:copy};
});
renameSync(stage,blind);

const created=new Date().toISOString();
writeFileSync(keyPath,JSON.stringify({schema_version:'1.0',phase:'phase4',created_at:created,private_do_not_give_to_scorer:true,model,runs:mappings},null,2)+'\n',{flag:'wx'});

const fresh=selected.filter(m=>m.path.startsWith('phase4/'));
const newNonCompleted=nonCompleted.filter(m=>m.path.startsWith('phase4/'));
const cost=list=>list.reduce((n,m)=>n+(Number.isFinite(m.cost_usd)?m.cost_usd:0),0);
const table=fresh.map(m=>`| ${m.arm} | ${m.task} | ${m.path} | ${m.status} | ${m.turns} | ${m.input_tokens_including_cache} | ${m.output_tokens} | ${m.duration_seconds} | ${m.cost_usd} | ${m.skill_used?'yes':'no'} |`).join('\n');
writeFileSync(join(out,'GENERATION.md'),`# Phase 4 generation: repeat runs for tasks 03 and 04

${created}. Run2 and run3 for the Kinetia and emil-skills arms on \`03-toasts\` and \`04-save-button\`, so each cell has 3 runs with its existing run1. \`${model}\`, medium effort, Claude Code 2.1.336, Kinetia commit \`${fresh[0].commits.kinetia}\`, emil-skills commit \`${fresh[0].commits.emil}\`. Scoring uses the unchanged RUBRIC_V2.

| Arm | Task | Run | Status | Turns | Input incl. cache | Output | Seconds | CLI list USD | Skill used |
|---|---|---|---|---:|---:|---:|---:|---:|---|
${table}

- Completed new runs: ${fresh.length}, ${cost(fresh).toFixed(4)} USD. Non-completed new attempts (retained): ${newNonCompleted.length}, ${cost(newNonCompleted).toFixed(4)} USD.
${newNonCompleted.map(m=>`  - \`${m.path}\`: ${m.status}, ${m.error??m.result_subtype}`).join('\n')}

## Differences from the run1 harnesses

- Variables named CLAUDE*, ANTHROPIC* and MCP_* inherited from the parent session are removed from the child environment.
- emil-skills authenticates with the same isolated-config credential as Kinetia (the Phase 1 credential has expired).
- Run1 and run2/run3 were generated at different times; CLI, model, effort, prompts and skill commits match.

## Blinded handoff

\`blind/\` holds 12 outputs (2 arms, 2 tasks, 3 runs), each only \`answer.md\` and \`project/\`, hash-verified. \`key.json\` is private and gitignored: do not give it, this report or the arm directories to a scorer. Scoring: NOT_RUN.
`);

const revealing=readdirSync(blind).filter(c=>/kinetia|\bemil\b|bench-motion|motion-tokens|animate skill/i.test(readFileSync(join(blind,c,'answer.md'),'utf8')+files(join(blind,c,'project')).map(p=>readFileSync(p,'utf8')).join('\n'))).length;
console.log(JSON.stringify({blind_count:mappings.length,new_completed:fresh.length,new_non_completed:newNonCompleted.length,new_cost_usd:cost(fresh)+cost(newNonCompleted),outputs_with_possible_source_clues:revealing}));
