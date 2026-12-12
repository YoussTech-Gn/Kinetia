import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync,existsSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {randomUUID,createHash} from 'node:crypto';
import {installArmSkills,visibleListing} from '../../../../run_tasks.mjs';

const repo='<REPO_DIR>';
const out=join(repo,'evals/results/day24/competitors/phase4');
const emilSource='C:/kinetia-phase1-sources/emil-skills';
const emilCommit='8191efe18fc813cc77854c0b7dc10960d18130fa';
const cli='<HOME>/.local/bin/claude.exe';
const model='claude-opus-5-5';
const arms=['kinetia','emil-skills'];
const runs=['run2','run3'];
const tasks=['03-toasts','04-save-button'];
const builtin=['deep-research','dataviz','update-config','verify','debug','code-review','simplify','batch','fewer-permission-prompts','doctor','loop','schedule','claude-api','workflow-authoring','run','run-skill-generator','plugin-authoring'];
const hostCommands=['agents','auto-mode-setup','autocompact','clear','color','compact','config','output-style','context','effort','fast','focus','heapdump','init','mcp','model','__remote-workflow','workflow-launch-exec','reload-plugins','reload-skills','rename','security-review','usage','insights','recap','goal','list-agents','team-onboarding'];

const promptOf=task=>readFileSync(join(repo,'evals/tasks',task,'TASK.md'),'utf8').split('\n').filter(s=>s.startsWith('> ')).map(s=>s.slice(2).trimEnd()).join('\n').trim();
const globals=['<HOME>/.claude/CLAUDE.md','<HOME>/.claude/CODE-RULES.md','<HOME>/.codex/AGENTS.md','<HOME>/.codex/rules/default.rules','<HOME>/.gemini/GEMINI.md'].filter(existsSync).map(path=>({path,sha256:createHash('sha256').update(readFileSync(path)).digest('hex'),loaded:'NOT_RUN',reason:'Requested excluded via fresh CLAUDE_CONFIG_DIR/project-only settings; auto-inclusion not independently exposed'}));

const credPath='C:/kinetia-config-5465ec29-9a8f-4ca3-b846-b6a5b76de739/.credentials.json';
const oauth=JSON.parse(readFileSync(credPath,'utf8')).claudeAiOauth?.accessToken;
if(!oauth)throw Error('NOT_RUN: isolated-config OAuth credential unavailable');

const kinetiaCommit=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const cliVersion=execFileSync(cli,['--version'],{encoding:'utf8'}).trim();
if(cliVersion!=='2.1.336 (Claude Code)')throw Error('NOT_RUN: CLI version differs from Phase 2: '+cliVersion);

function files(dir){
  return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    const p=join(dir,e.name);
    if(e.isSymbolicLink())throw Error('Symlink not allowed: '+p);
    return e.isDirectory()?files(p):[p];
  });
}

if(execFileSync('git',['-C',emilSource,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==emilCommit)throw Error('NOT_RUN: emil-skills source commit changed');
// Same commit as the run1 outputs, so all three runs of a cell measure one skill version.
if(kinetiaCommit!=='384d1b42126879c534c8557908e8d1b58e97f20c')throw Error('NOT_RUN: Kinetia commit differs from run1');
if(execFileSync('git',['-C',repo,'status','--porcelain','--','skills','evals/tasks','evals/run_tasks.mjs'],{encoding:'utf8'}).trim())throw Error('NOT_RUN: skill, task or installer files are modified');

function setup(arm,task){
  const work=`C:/kinetia-phase4-run-${randomUUID()}`;mkdirSync(work);
  const config=`C:/kinetia-config-${randomUUID()}`;mkdirSync(config);
  cpSync(join(repo,'evals/tasks',task,'project'),join(work,'project'),{recursive:true});
  const installed=installArmSkills(arm,arm==='emil-skills'?join(emilSource,'skills'):undefined,work);
  const plugin=join(work,'.claude');
  mkdirSync(join(plugin,'.claude-plugin'),{recursive:true});
  writeFileSync(join(plugin,'.claude-plugin/plugin.json'),JSON.stringify({name:'bench-motion',version:'1.0.0',description:'Locally installed benchmark arm skills; no hooks or servers.'})+'\n');
  for(const p of files(plugin))if(/(?:^|[\\/])(?:hooks|mcp|commands|agents)[\\/]|\.mcp\.json$|hooks\.json$/i.test(p))throw Error('Unexpected executable plugin component: '+p);
  // A parent Claude Code session exports variables that change the child CLI; drop them all.
  const inherited=Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^(CLAUDE|ANTHROPIC|MCP_)/i.test(k)));
  const env={...inherited,CLAUDE_CONFIG_DIR:config,CLAUDE_CODE_OAUTH_TOKEN:oauth,CLAUDE_CODE_DISABLE_AUTO_MEMORY:'1',CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1'};
  const common=['--model',model,'--effort','medium','--output-format','stream-json','--verbose','--permission-mode','acceptEdits','--permission-prompts','none','--restricted','--tools','Read,Write,Edit,Glob,Grep,Skill','--allowedTools','Read,Write,Edit,Glob,Grep,Skill','--no-session-persistence','--strict-mcp-config','--mcp-config','{"mcpServers":{}}','--setting-sources','project','--max-budget-usd','3','--plugin-dir',plugin];
  return {arm,work,config,plugin,installed,env,common};
}

const totalInput=u=>u&&[u.input_tokens,u.cache_creation_input_tokens,u.cache_read_input_tokens].every(Number.isFinite)?u.input_tokens+u.cache_creation_input_tokens+u.cache_read_input_tokens:'NOT_RUN';
const skillName=s=>typeof s==='string'?s:s.name;
function checkCatalog(s,names){
  const missing=s.installed.filter(n=>!names.includes('bench-motion:'+n));
  const foreign=names.filter(n=>![...builtin,...hostCommands].includes(n)&&!s.installed.some(x=>n==='bench-motion:'+x));
  return {missing,foreign,pass:!missing.length&&!foreign.length};
}

if(process.argv[2]!=='--generate'){
  console.error('Use --generate; scope is run2/run3 of Kinetia and emil-skills on tasks 03-toasts and 04-save-button.');
  process.exit(2);
}

const onlyArg=process.argv.find(a=>a.startsWith('--only='));
const targetTasks=onlyArg?onlyArg.slice('--only='.length).split(','):tasks;

// Arms alternate inside each run index so that drift over time hits both alike.
const cells=runs.flatMap(run=>targetTasks.flatMap(task=>arms.map(arm=>({run,task,arm}))));
for(const {run,task,arm} of cells){
  const prompt=promptOf(task);
  for(let attempt=1;attempt<=3;attempt++){
    const dirName=attempt===1?run:`${run}-retry${attempt-1}`;
    const dest=join(out,arm,task,dirName);
    if(existsSync(dest)){
      const prevPath=join(dest,'run.json');
      if(existsSync(prevPath)){
        const prev=JSON.parse(readFileSync(prevPath,'utf8'));
        if(prev.status==='COMPLETED'){
          console.log(JSON.stringify({event:'skip-completed',arm,task,dirName}));
          break;
        }
        console.log(JSON.stringify({event:'retain-non-completed',arm,task,dirName,status:prev.status}));
        continue;
      }
      throw Error('Refusing to overwrite '+dest);
    }
    const s=setup(arm,task);
    mkdirSync(dest,{recursive:true});
    const visible=visibleListing(s.work);
    writeFileSync(join(dest,'visible_files.txt'),JSON.stringify({workspace:visible,config_dir:s.config,config_files:files(s.config),global_instruction_files:globals,expected_skills:s.installed,plugin_manifest:JSON.parse(readFileSync(join(s.plugin,'.claude-plugin/plugin.json'),'utf8'))},null,2)+'\n');
    const started=new Date();
    console.log(JSON.stringify({event:'run-start',arm,task,run,attempt,model,start:started.toISOString()}));
    const raw=await new Promise(done=>{
      const args=['-p','--input-format','stream-json',...s.common];
      const child=spawn(cli,args,{cwd:s.work,env:s.env,windowsHide:true});
      let buffer='',stderr='',discovery=null,promptSentAt=null,abortReason=null;
      const events=[];let initialized=false;
      const timer=setTimeout(()=>{abortReason='Process exceeded 20 minute timeout';child.kill();},20*60*1000);
      const abort=reason=>{abortReason=reason;child.kill();};
      child.stdout.on('data',chunk=>{
        buffer+=chunk;let n;
        while((n=buffer.indexOf('\n'))!==-1){
          const line=buffer.slice(0,n);buffer=buffer.slice(n+1);
          let e;try{e=JSON.parse(line);}catch{continue;}
          events.push(e);
          if(e.type==='control_response'&&!initialized){
            initialized=true;
            const c=e.response?.response??e.response;
            const names=(c?.commands??[]).map(skillName);
            discovery={...checkCatalog(s,names),catalog_names:names,verified_at:new Date().toISOString()};
            if(!discovery.pass){abort('Required skill catalog failed before prompt');continue;}
            console.log(JSON.stringify({event:'catalog-verified-before-prompt',arm,task,expected:s.installed.length,discovered:s.installed.filter(x=>names.includes('bench-motion:'+x)).length}));
            promptSentAt=new Date().toISOString();
            child.stdin.write(JSON.stringify({type:'user',message:{role:'user',content:prompt},parent_tool_use_id:null,session_id:''})+'\n');
          }
          if(e.type==='system'&&e.subtype==='init'){
            const catalogCheck=checkCatalog(s,(e.skills??[]).map(skillName));
            const tools=e.tools??[];
            if(!catalogCheck.pass)abort('Generation init catalog differs from verified catalog');
            if(e.model!==model)abort('Generation model differs from pinned model');
            if(tools.some(t=>!['Read','Write','Edit','Glob','Grep','Skill'].includes(t)))abort('Unexpected generation tool');
            if((e.mcp_servers??[]).length)abort('Unexpected MCP server');
          }
          if(e.type==='result'){child.stdin.end();}
        }
      });
      child.stderr.on('data',x=>stderr+=x);
      child.stdin.on('error',()=>{});
      child.on('error',error=>{clearTimeout(timer);done({events,stderr,error:error.message,discovery,promptSentAt,abortReason,args});});
      child.on('close',(exit,signal)=>{clearTimeout(timer);done({events,stderr,exit,signal,discovery,promptSentAt,abortReason,args});});
      child.stdin.write(JSON.stringify({type:'control_request',request_id:'catalog-before-prompt',request:{subtype:'initialize'}})+'\n');
    });
    const ended=new Date();
    const init=raw.events.find(e=>e.type==='system'&&e.subtype==='init');
    const result=raw.events.findLast(e=>e.type==='result');
    const accesses=[];const leak=[];const skillUse=[];const resultStatuses=new Map();
    for(const e of raw.events)for(const b of e.message?.content??[])if(b.type==='tool_result')resultStatuses.set(b.tool_use_id,{is_error:b.is_error===true});
    for(const e of raw.events)for(const b of e.message?.content??[])if(b.type==='tool_use'){
      const i=b.input??{};const path=i.file_path??i.path;
      const item={id:b.id,name:b.name,path:path??null,skill:i.skill??null,pattern:i.pattern??null,result:resultStatuses.get(b.id)??'NOT_RUN: result not observed'};
      accesses.push(item);
      if(!['Read','Write','Edit','Glob','Grep','Skill'].includes(b.name))leak.push('Unexpected tool: '+b.name);
      if(path){const normalized=resolve(path);const rel=relative(s.work,normalized);if(rel.startsWith('..')||resolve(rel)===rel)leak.push('File access request outside workspace: '+path);}
      if(/benchmark_checklist|scores-blind|hidden.?rubric|evals[\\/]+tasks[\\/]+README|Agents_Docs[\\/]+Kinetia[\\/]+(?:AGENTS|CLAUDE)\.md/i.test(String(path??'')))leak.push('Forbidden file requested: '+path);
      if(b.name==='Skill'){const allowed=s.installed.some(n=>i.skill==='bench-motion:'+n||i.skill===n);if(!allowed&&!builtin.includes(i.skill))leak.push('Foreign skill requested: '+i.skill);if(allowed)skillUse.push(item);}
      if(b.name==='Read'&&path&&s.installed.some(n=>relative(join(s.work,'.claude/skills',n),resolve(path)).replaceAll('\\','/')==='SKILL.md'))skillUse.push(item);
    }
    const after=files(s.work).map(p=>relative(s.work,p).replaceAll('\\','/'));
    for(const p of after)if(/(?:^|\/)(?:AGENTS|CLAUDE|TASK)\.md$|benchmark_checklist|rubric|scores-blind|(?:^|\/)answer\.md$/i.test(p))leak.push('Forbidden workspace file: '+p);
    const modelKeys=Object.keys(result?.modelUsage??{});
    const modelMatches=init?.model===model&&modelKeys.length===1&&modelKeys[0]===model;
    const success=raw.exit===0&&!raw.abortReason&&!result?.is_error&&typeof result?.result==='string'&&result.result.trim()&&raw.discovery?.pass&&modelMatches;
    const status=leak.length?'INVALID':success?'COMPLETED':'NOT_RUN';
    writeFileSync(join(dest,'answer.md'),typeof result?.result==='string'?result.result:'NOT_RUN: no final response');
    if(arm==='emil-skills'){
      const sourceHashes=new Set(files(join(emilSource,'skills')).map(p=>createHash('sha256').update(readFileSync(p)).digest('hex')));
      const copied=files(join(s.work,'project')).filter(p=>sourceHashes.has(createHash('sha256').update(readFileSync(p)).digest('hex')));
      if(copied.length)throw Error('Refusing to copy byte-identical competitor source into repository: '+copied.join(','));
    }
    cpSync(join(s.work,'project'),join(dest,'project'),{recursive:true});
    const usage=result?.usage;
    const metadata={
      phase:'phase4',
      run,
      arm,
      task,
      attempt,
      replaces:attempt>1?`${run} (earlier non-completed attempts retained)`:null,
      cli_version:cliVersion,
      status,
      model:init?.model??'NOT_RUN',
      requested_model:model,
      effort:'medium',
      start:started.toISOString(),
      end:ended.toISOString(),
      duration_seconds:(ended-started)/1000,
      prompt_sent_at:raw.promptSentAt,
      turns:result?.num_turns??'NOT_RUN',
      input_tokens:usage?.input_tokens??'NOT_RUN',
      output_tokens:usage?.output_tokens??'NOT_RUN',
      cache_creation_input_tokens:usage?.cache_creation_input_tokens??'NOT_RUN',
      cache_read_input_tokens:usage?.cache_read_input_tokens??'NOT_RUN',
      input_tokens_including_cache:totalInput(usage),
      usage:usage??'NOT_RUN',
      model_usage:result?.modelUsage??'NOT_RUN',
      cost_usd:result?.total_cost_usd??'NOT_RUN',
      global_instruction_files:globals,
      global_motion_context:'Home film-motion skills exist but are absent from init catalog. No UI motion rules in inspected home CLAUDE.md/CODE-RULES.md. Exact automatic global instruction inclusion is NOT_RUN.',
      discovery_verified_before_prompt:raw.discovery,
      installed_skills:s.installed,
      init_skills:init?.skills??'NOT_RUN',
      init_tools:init?.tools??'NOT_RUN',
      init_plugins:init?.plugins??'NOT_RUN',
      init_mcp_servers:init?.mcp_servers??'NOT_RUN',
      skill_use:skillUse,
      skill_used:skillUse.some(t=>t.result!=='NOT_RUN: result not observed'&&t.result?.is_error===false),
      leak:leak.length?leak:'none',
      exit_status:raw.exit??'NOT_RUN',
      signal:raw.signal??null,
      error:raw.error??raw.abortReason??null,
      result_subtype:result?.subtype??'NOT_RUN',
      stderr:raw.stderr,
      prompt,
      cwd:s.work,
      config_dir:s.config,
      plugin_dir:s.plugin,
      args:raw.args,
      commits:{kinetia:kinetiaCommit,emil:emilCommit},
      tool_accesses:accesses,
      after_files:after,
      protocol_change:'Parent-session CLAUDE*/ANTHROPIC*/MCP_* variables removed from the child environment. Otherwise the Phase 2 harness: file-only CLI flags, exact TASK prompt, explicit --plugin-dir .claude discovering installArmSkills output in restricted mode, control initialize catalog checked before any user message.'
    };
    writeFileSync(join(dest,'run.json'),JSON.stringify(metadata,null,2)+'\n');
    console.log(JSON.stringify({event:'run-finish',arm,task,run,attempt,status,model:metadata.model,turns:metadata.turns,input_total:metadata.input_tokens_including_cache,output:metadata.output_tokens,seconds:metadata.duration_seconds,cost_usd:metadata.cost_usd,skill_used:metadata.skill_used,skill_calls:skillUse.map(x=>({name:x.name,skill:x.skill,path:x.path,result:x.result})),leak:metadata.leak,error:metadata.error}));
    if(status==='INVALID'&&attempt<3){console.log('Retaining invalid attempt; retrying once with a fresh workspace/config.');continue;}
    if(status!=='COMPLETED'){process.exitCode=1;}
    break;
  }
  if(process.exitCode)break;
}
console.log('STOPPED: Phase 4 generation finished.');
