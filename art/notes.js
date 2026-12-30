/* Writes down what each friend wears (from people.js) for art/folk.py to sculpt.   Run:  node art/notes.js */
const fs=require('fs'),path=require('path'),vm=require('vm'),at=f=>path.join(__dirname,'..',f);
const src=['engine.js','people.js'].map(f=>fs.readFileSync(at(f),'utf8').replace(/^'use strict';/,'')).join('\n');
const out=vm.runInNewContext('const FOLK=new Map();'+src+`;const o={};for(const[id,fn]of Object.entries(PEOPLE.list)){if(id==='cam')continue;const d=fn();o[id]={rig:d.raw.rig,head:d.raw.head,clay:d.clay}}JSON.stringify(o)`,{console,Math});
fs.writeFileSync(path.join(__dirname,'notes.json'),out);console.log(Object.keys(JSON.parse(out)).join(' '),out.length);
