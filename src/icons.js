const art={
fox:["..##............##..","..#o#..........#o#..","..#ro#........#or#..","..#rwo########owr#..","..#rwoooyyyyoowwr#..","..#oooooyyyyooooo#..",".#ooyyyooooooyyyoo#.",".#oyo##oooooo##oyo#.","#oowo##oooooo##owoo#","#wwwo##owwwwo##owww#",".#wwrrww####wwrrww#.","..#wwwww####wwwww#..","...##wwwwwwwwww##...",".....##########.....","....#bccccccbbb#....",".....#bbbbb#bb#.....","......#####.##......"],
star:["......##......",".....#yy#.....",".....#wy#.....","....#wyyy#....","####wyyyyy####","#wyyyyyyyyyyo#",".#yyyyyyyyyo#.","..#yyyyyyyo#..","...#yyyyyo#...","..#yyyyyyyo#..","..#yyy##yyo#..",".#yy##..##yo#.",".###......###."],
flame:["......#......",".....#o#.....",".....#ro#....","....#rro#....","...#rrroo#.#.","..#rorrooo#r#",".#rooyooooor#",".#rooyyoooor#","#rooyywyooorr","#royywwwyorr#","#royywwyyorr#",".#royyyyorr#.","..##roorr##..","....#####...."],
flag:[".##...........","#yy#####...##.","#yy#rrrr###r#.",".##rrrrrrrrr#.",".##rroorrrro#.",".##ro###ooro#.",".####...####..",".##...........",".##...........",".##...........",".##...........",".##...........",".##..........."],
calendar:["...##....##...","..#ww#..#ww#..",".##ww####ww##.","#rr##rrrr##rr#","#rrrrrrrrrrrr#","##############","#wwwwwwwwwwww#","#wwbbwwbbwwbw#","#wwwwwwwwwwww#","#wwbbwwbbwwbw#","#wwwwwwwwwwww#","#wwbbwwbbwwww#","#cccccccccccc#",".############."],
book:["..##########..",".#wwwwwwwww#..","#############.","#b#ccccccccb#.","#b#ccccccccb#.","#b#ccwwwwccb#.","#b#ccwwwwccb#.","#b#ccccccccb#.","#b#ccccccccb#.","#b#bbbbbbbbb#.",".###########..","#wwwwwwwwww#..",".############."],
bag:[".....####.....","....#yyyy#....","..##########..",".#roooooyyrr#.",".#royyy#yyrr#.",".#roooyyooor#.","##r########r##","#b#yyyyyyyy#b#","#b#rro##orr#b#","#b#roo##oor#b#","#b#roooooor#b#","###rrrrrrrr###","..##########.."],
map:["..........###.","...###.###gy#.","###ggy#gyygy#.","#yyggg#yyyyy#.","#yyyyy#yyrry#.","#yycyy#yryry#.","#ycccy#yrrry#.","#ccycc#yyyyy#.","#cyyyc#cyygg#.","#yyryy#ccggy#.","#yryry#yycyy#.","#yy###yyyg###.","###...####...."],
scroll:["..##########..",".#yyyyyyyyyo#.","#yy########oy#","#wy#wwwwww#yy#",".###wwwwww###.","...#w####w#...","...#wwwwww#...","...#w###ww#...","...#wwwwww#...","..#wwwwwww#...","##########....","#yy#yyyyy#....",".#oooooo#.....","..######......"],
chest:["...##########...",".##yyrrrrrryy##.","#oyyrooooorryyo#","#oyyrooooorryyo#","#oyyrrrrrrrryyo#","################","#yyyyy####yyyyy#","#####yyyyyy#####","#roy#yy##yy#yor#","#roy#yy##yy#yor#","#royy######yyor#","#royyooooooyyor#","#royyooooooyyor#",".##############."],
gem:["....######....","...#cwwwww#...","..#cwcbbccw#..",".#cwcbbbbccw#.","#cwcbbbbbcccw#","#ccbbbbbbbccc#","#cbbbbbbbbbbc#","#bbbppppppbbb#",".#bbppppppbb#.","..#bppppppb#..","...#pppppp#...","....######...."],
trophy:["..##########..","###wyyyyyyy###","#y#wyyyyyyo#y#","#y#wyyyyyyo#y#",".##yyyyyyyo##.","...#yyyyyo#...","....#yyyo#....",".....#yo#.....",".....#yo#.....","...########...","..#oooooooo#..","..##########.."],
sword:["..........####",".........#wwc#","........#wwcc#",".......#wwcc#.","......#wwcc#..",".....#wwcc#...","..#.#wwcc#....",".#y#wwcc#.....","..#yycc#......","...#yy#.......","..#r#yy#......",".#r#.#y#......","#y#...#.......","##............"],
bolt:["......####..",".....#ywy#..","....#ywy#...","...#ywy#....","..#ywy#.....",".#ywy#####..","#yyyyyyyy#..","####yyyy#...","...#yyy#....","..#yyy#.....","..#yy#......",".#yy#.......",".#y#........",".##........."],
gift:["..###..###..",".#yry##yry#.",".#rrr##rrr#.","############","#ywyyrroyyy#","#yyyyrryyyy#",".##########.",".#wwyrryyy#.",".#yyyrryyy#.",".#yyyrryyy#.",".#ooorrooo#.",".##########."],
heart:["..###..###..",".#ror##rrr#.","#rwwrrrrrrr#","#rwrrrrrrrr#","#rrrrrrrrrr#",".#rrrrrrrr#.","..#rrrrrr#..","...#rrrr#...","....#rr#....",".....##....."]
}
const paths={down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',x:'M6 6l12 12M6 18L18 6',check:'M4 12l5 5L20 6',volume:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',slow:'M7 16H4a2 2 0 0 1-2-2 8 8 0 0 1 16 0v2H7M5 16v2M15 16v2M18 13a3 3 0 1 1 3 3h-3M6 7l4 4 4-4M10 11v5',back:'M19 12H4m7-7-7 7 7 7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',setting:'M9 4l1-2h4l1 2 2 1 2-.1 2 3-1 2v4l1 2-2 3-2-.1-2 1-1 2h-4l-1-2-2-1-2 .1-2-3 1-2v-4L3 8l2-3 2 .1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',play:'M5 3l15 9-15 9Z',lock:'M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v2',save:'M6 3h12v18l-6-4-6 4z',restore:'M4 11a8 8 0 1 1 2 7M4 4v7h7',pause:'M8 5v14M16 5v14',minus:'M5 12h14'}
const palette={'#':'#182741',r:'#ff6045',o:'#ff9926',y:'#ffda42',b:'#2678f4',c:'#67d7fb',w:'#fffdec',g:'#65cc65',p:'#7056e5'}
const cache={}
function ic(type,size=22){
 const lines=art[type]
 if(!lines)return '<svg class="ico" viewBox="0 0 24 24" height="'+size+'" width="'+size+'" fill="'+(type==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" aria-hidden="true"><path d="'+paths[type]+'"/></svg>'
 if(!cache[type]){let p={};lines.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')p[c]=(p[c]||'')+'M'+x+' '+y+'h1v1h-1z'}));cache[type]=Object.keys(p).map(c=>'<path fill="'+palette[c]+'" d="'+p[c]+'"/>').join('')}
 return '<svg class="ico pixel" width="'+size+'" height="'+size+'" viewBox="0 0 '+lines[0].length+' '+lines.length+'" aria-hidden="true" shape-rendering="crispEdges">'+cache[type]+'</svg>'
}
function hello(){
 const letters=['110011 110011 110011 111111 110011 110011 110011','000000 000000 011110 110011 111111 110000 011111','1110 0110 0110 0110 0110 0110 0011','1110 0110 0110 0110 0110 0110 0011','000000 000000 011110 110011 110011 110011 011110','11 11 11 11 11 00 11']
 let path='',x=0
 for(let c of letters){const rows=c.split(' ');rows.forEach((r,y)=>[...r].forEach((v,j)=>{if(+v)path+='M'+(x+j)+' '+y+'h1v1h-1z'}));x+=rows[0].length+1}
 return '<svg class="hello" viewBox="0 0 '+(x-1)+' 7" role="img" aria-label="Hello!" fill="currentColor"><path d="'+path+'"/></svg>'
}
