// sample-data.js - seeded sample tournaments (one completed 8-team, one live 12-team, one draft).
// Match format: [teamA, teamB, scoreA, scoreB, 'live'?, endedAt?, startedAt?]
const T=[
{id:'cc26',name:'CampusClash 2026',game:'5v5 tactical shooter',status:'Live',teams:12,seeds:['Apex Squad','Storm Unit','Cyber Hawks','Delta Five','Team Nova','Night Fury','Red Comet','Iron Owls','Pixel Pirates','Blue Sparks','Zero Lag','Byte Wolves'],rounds:[
 ['Round 1',[['Apex Squad','BYE'],['Iron Owls','Pixel Pirates',13,11],['Team Nova','Byte Wolves',13,9],['Delta Five','BYE'],['Cyber Hawks','BYE'],['Night Fury','Zero Lag',13,7],['Red Comet','Blue Sparks',null,null,'live'],['Storm Unit','BYE']]],
 ['Quarter-finals',[['Apex Squad','Iron Owls',null,null],['Team Nova','Delta Five',null,null],['Cyber Hawks','Night Fury',null,null],['TBD','Storm Unit',null,null]]],
 ['Semi-finals',[['TBD','TBD',null,null],['TBD','TBD',null,null]]],
 ['Final',[['TBD','TBD',null,null]]]]},
{id:'arena8',name:'Arena Cup Season 1',game:'Battle royale',status:'Completed',teams:8,rounds:[
 ['Quarter-finals',[['Apex Squad','Zero Lag',13,6],['Iron Owls','Night Fury',9,13],['Team Nova','Pixel Pirates',13,10],['Delta Five','Storm Unit',11,13]]],
 ['Semi-finals',[['Apex Squad','Night Fury',13,8],['Team Nova','Storm Unit',12,13]]],
 ['Final',[['Apex Squad','Storm Unit',13,9]]]]},
{id:'warm',name:'Fest Warm-up Cup',game:'Racing',status:'Draft',teams:6,rounds:[]}
];
