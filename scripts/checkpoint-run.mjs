#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const args=process.argv.slice(2);
const stage=args.shift();
const fileFlag=args.indexOf("--files");
const split=args.indexOf("--");
if(!stage||fileFlag<0||split<0||fileFlag>split||split===args.length-1){
  console.error("Usage: node scripts/checkpoint-run.mjs <stage> --files <file...> -- <command> [args...]");
  process.exit(2);
}
const files=args.slice(fileFlag+1,split);
const command=args[split+1], commandArgs=args.slice(split+2);
const stateDir=".github-checkpoints";
const statePath=path.join(stateDir,"verify-site.json");
fs.mkdirSync(stateDir,{recursive:true});
let state={version:1,passed:{},history:[]};
try{state=JSON.parse(fs.readFileSync(statePath,"utf8"));}catch{}
state.passed??={};state.history??=[];
const hash=crypto.createHash("sha256");
for(const file of files){
  hash.update(file+"\0");
  try{hash.update(fs.readFileSync(file));}catch{hash.update("<missing>");}
  hash.update("\0");
}
const fingerprint=hash.digest("hex");
const write=()=>{
  const tmp=statePath+".tmp";
  fs.writeFileSync(tmp,JSON.stringify(state,null,2)+"\n");
  fs.renameSync(tmp,statePath);
};
const prior=state.passed[stage];
if(prior?.fingerprint===fingerprint){
  console.log("CHECKPOINT_SKIP "+stage+" (same inputs; previously passed "+prior.completedAt+")");
  process.exit(0);
}
const startedAt=new Date().toISOString();
state.current={stage,fingerprint,startedAt,status:"running"};
state.lastFailure=null;
write();
console.log("CHECKPOINT_RUN "+stage);
const result=spawnSync(command,commandArgs,{stdio:"inherit",env:process.env});
const code=result.error?1:(result.status??1);
if(code!==0){
  state.current.status="failed";
  state.current.finishedAt=new Date().toISOString();
  state.current.exitCode=code;
  state.lastFailure={stage,fingerprint,failedAt:state.current.finishedAt,exitCode:code};
  state.history.push({stage,fingerprint,status:"failed",at:state.current.finishedAt,exitCode:code});
  write();
  console.error("CHECKPOINT_FAILED "+stage+"; failure saved. Next run will retry this stage and skip unchanged passed stages.");
  process.exit(code);
}
const completedAt=new Date().toISOString();
state.passed[stage]={fingerprint,completedAt};
state.current={stage,fingerprint,status:"passed",completedAt};
state.lastFailure=null;
state.history.push({stage,fingerprint,status:"passed",at:completedAt});
if(state.history.length>100)state.history=state.history.slice(-100);
write();
console.log("CHECKPOINT_PASS "+stage);
