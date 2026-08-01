const fs=require('fs');
const html=fs.readFileSync('index.html','utf8');
// pull the engine functions out of the artifact and eval them
const s=html.indexOf('var UP = ['), e=html.indexOf('/* ══ chart rows');
eval(html.slice(s,e));
const ROWS={hard:[8,9,10,11,12,13,14,15,16,17,18],
            soft:[13,14,15,16,17,18,19,20],
            pairs:[11,10,9,8,7,6,5,4,3,2]};
function decide(f,t,u,r){
  if(f==='pairs')return pairPlay(t,u,r);
  if(f==='soft')return softPlay(t,u,r);
  return hardSurrenders(t,u,r)?'R':hardPlay(t,u,r);
}
// Reference: Wizard of Odds 4-8 deck. Columns 2 3 4 5 6 7 8 9 10 A
const REF={
 // S17, DAS, late surrender
 'S17':{
  hard:{ 8:'HHHHHHHHHH', 9:'HDDDDHHHHH',10:'DDDDDDDDHH',11:'DDDDDDDDDH',
        12:'HHSSSHHHHH',13:'SSSSSHHHHH',14:'SSSSSHHHHH',15:'SSSSSHHHRH',
        16:'SSSSSHHRRR',17:'SSSSSSSSSS',18:'SSSSSSSSSS'},
  soft:{13:'HHHDDHHHHH',14:'HHHDDHHHHH',15:'HHDDDHHHHH',16:'HHDDDHHHHH',
        17:'HDDDDHHHHH',18:'SDDDDSSHHH',19:'SSSSSSSSSS',20:'SSSSSSSSSS'},
  pairs:{11:'PPPPPPPPPP',10:'SSSSSSSSSS',9:'PPPPPSPPSS',8:'PPPPPPPPPP',
         7:'PPPPPPHHHH',6:'PPPPPHHHHH',5:'DDDDDDDDHH',4:'HHHPPHHHHH',
         3:'PPPPPPHHHH',2:'PPPPPPHHHH'}},
 // H17, DAS, late surrender
 'H17':{
  hard:{ 8:'HHHHHHHHHH', 9:'HDDDDHHHHH',10:'DDDDDDDDHH',11:'DDDDDDDDDD',
        12:'HHSSSHHHHH',13:'SSSSSHHHHH',14:'SSSSSHHHHH',15:'SSSSSHHHRR',
        16:'SSSSSHHRRR',17:'SSSSSSSSSR',18:'SSSSSSSSSS'},
  soft:{13:'HHHDDHHHHH',14:'HHHDDHHHHH',15:'HHDDDHHHHH',16:'HHDDDHHHHH',
        17:'HDDDDHHHHH',18:'DDDDDSSHHH',19:'SSSSDSSSSS',20:'SSSSSSSSSS'},
  pairs:{11:'PPPPPPPPPP',10:'SSSSSSSSSS',9:'PPPPPSPPSS',8:'PPPPPPPPPR',
         7:'PPPPPPHHHH',6:'PPPPPHHHHH',5:'DDDDDDDDHH',4:'HHHPPHHHHH',
         3:'PPPPPPHHHH',2:'PPPPPPHHHH'}}
};
let fails=0,checks=0;
for(const [name,rules] of [['S17',{h17:false,das:true,surr:true}],['H17',{h17:true,das:true,surr:true}]]){
  for(const fam of ['hard','soft','pairs']){
    for(const t of ROWS[fam]){
      let got='';
      for(const u of UP) got+=decide(fam,t,u,rules);
      checks+=10;
      const want=REF[name][fam][t];
      if(got!==want){fails++;console.log(`MISMATCH ${name} ${fam} ${t}\n  want ${want}\n  got  ${got}`);}
    }
  }
}
// no-DAS spot checks (4-8 deck): 4,4 never split; 6,6 vs 2 hit; 2,2 & 3,3 vs 2-3 hit
const nd={h17:false,das:false,surr:true};
const spot=[[4,'HHHHHHHHHH'],[6,'HPPPPHHHHH'],[3,'HHPPPPHHHH'],[2,'HHPPPPHHHH']];
for(const [card,want] of spot){
  let got='';for(const u of UP) got+=pairPlay(card,u,nd);
  checks+=10;
  if(got!==want){fails++;console.log(`MISMATCH noDAS pair ${card}\n  want ${want}\n  got  ${got}`);}
}
// surrender off => never emit R
let r=0;
for(const fam of ['hard','soft','pairs'])for(const t of ROWS[fam])for(const u of UP)
  if(decide(fam,t,u,{h17:true,das:true,surr:false})==='R')r++;
checks++; if(r){fails++;console.log('MISMATCH: R emitted with surrender off:',r);}
console.log(`\n${checks-fails} checks, ${fails} mismatch group(s)`);
process.exit(fails?1:0);
