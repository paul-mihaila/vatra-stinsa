'use strict';
/* The bosses of the first two maps as they are drawn, and what every boss does in a fight. */
const BOSSES = {
  moara: { b: [190, 176, 92, 150], h: 118, pace: 72, draw(X, a, p, v) {
    const d = a === 'd' ? p + 1 : 0, w = a === 'a' ? p / 6 : d ? 0 : p, s = Math.sin(w * TAU), walk = a === 'w', rest = [0,-86,-36,-54,-52,-18,46,-71],
      [x,y,u,j,m,n,r,t] = d ? [[0,-80,-38,-53,-52,-18,47,-65],[-4,-61,-41,-34,-53,-18,42,-40],[-8,-41,-39,-23,-54,-18,38,-18],[-9,-19,-34,-14,-55,-18,35,-8],[-9,-10,-33,-6,-56,-18,32,-5]][p] :
      a === 'a' ? blow([rest,[-5,-89,-50,-77,-69,-53],[-8,-91,-51,-102,-72,-86],[-9,-92,-42,-119,-68,-118],[-8,-92,-32,-128,-67,-128],[-6,-91,-26,-132,-62,-129],[16,-67,46,-41,73,-18],[15,-68,48,-42,70,-18],[10,-74,36,-46,57,-19],[6,-78,16,-49,34,-18],[2,-81,-7,-51,4,-18],[0,-84,-25,-53,-27,-18],rest].map((q,i) => q.length === 8 ? q : q.concat(i < 6 ? [45-i,-72-i*5] : [56,-55-(i-6)*3])),p*2) :
      [0,-86+s*3,-36+s*2,-54+s*3,-52-(walk?6:1)+s*2,-18,46+s*3,-71+s*5],
      c = '#8296ac', D = '#445a78', white = '#c1c8c6', bone = '#a1bdc6', iron = '#636474', wood = '#755744', rag = { folds: 3, tx: 'rag' }, F = (...P) => P.map((z,i) => z+(i&1?y:x)),
      chain = (A,B,sag) => { const N = Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/4);
        for(let i=0;i<=N;i++){ const k=i/(N||1), h=mid(A[0],B[0],k), l=mid(A[1],B[1],k)+4*sag*k*(1-k);
          X.disc(h,l,2.7,2.7,iron); X.disc(h,l,1.5,1.5,'#121527'); X.p(h-1,l-2,'#b3b0a7'); if(i&1) X.ln(h-1,l,h+1,l,'#737686'); } };
    // Broken paddles, two iron pins in each surviving rim board.
    const z = [1,1,.95,.73,.4,.16][d], R = (i,l) => { const q = i*TAU/12+.21+s*.04+d*.24; return [x-7+Math.sin(q)*l*.91,y-4*z+Math.cos(q)*l*z]; };
    for(let i=0;i<12;i++){
      const b = i===4 || i===9, A=R(i,39), B=R(i+1,39);
      X.limb(...R(i,6),...R(i,i===5?29:44),5,4,farc(wood),'bark');
      if(i!==5) X.poly([...R(i-.31,40),...R(i+.25,40),...R(i+.32,46),...R(i-.22,48)],wood,{tx:'bark'});
      if(b || i===5) continue;
      X.limb(...A,...B,8,8,'#392937'); X.limb(...A,...B,6,6,wood,'bark');
      X.ln(...R(i,42),...R(i+1,42),'#997658');
      for(const k of [.1,.89]) X.disc(...R(i+k,39),1.5,1.5,iron);
    }
    const sleeve = (A,E,H,C) => {
      X.limb(...A,...E,17,11,C,'rag'); X.limb(...E,...H,6,4,bone);
      tatter(X,E[0]-7,E[0]+7,E[1]-3,Math.min(27+s*4,4-E[1]),C,w,{dx:walk?8:3,n:3,sw:2});
      X.limb(...between(E,H,.69),...between(E,H,.84),7,6,iron);
    };
    if(d<5){
      sleeve(F(13,0),[x+27,y+Math.min(23,1-y+t*.2)], [r,t],D);
      X.disc(r,t,5,4,bone);
      for(let i=0;i<5;i++){ const M=[r-5+i*4,t-6+Math.abs(i-2)], B=[M[0]+(i<2?2:-2),M[1]-6+Math.abs(i-2)];
        X.limb(r+i-2,t,...M,2.6,2,bone); X.limb(...M,...B,2,1,white); }
      if(a==='a' && p>0 && p<3){ const k=swell(a,p)*5;
        X.poly([r-3,t-13,r+1-k,t-16,r+2,t-14-k*2,r+2,t-17,r+1+k,t-20,r+4,t-13,r+1,t-11],'#55a6ce');
        X.limb(r+1,t-13,r+2,t-13-k,3,1,'#d7faff'); }
    }
    const drift = (walk?17:6)+s*3+x*.7;
    tatter(X,x-17,x+16,y,-6-y,D,w,{fl:11,dx:drift,n:7,sw:4});
    tatter(X,x-17,x+14,y,-y-12,c,w+.2,{fl:6,dx:drift-5,n:6,fall:1.6});
    for(let i=0;i<5;i++){ const b=x-17+i*7, L=(-y-2)*[.87,.99,.73,.92,.78][i], h=b-drift, g=Math.sin(w*TAU+i)*5;
      X.poly([b,y,b+8,y+5,h+9+g,y+L*.72,h+g-8,y+L,h+g-1,y+L*.82,h-6+g,y+L*.91,b-2,y+L*.44],i&1?D:'#a1b1be',{folds:2,fall:2,tx:'rag'}); }
    if(d<5){
      X.poly(F(-23,9,-18,-5,-7,-13,11,-11,21,0,17,19,12,11,5,24,-10,14,-16,21),white,rag);
      chain(F(-17,2),F(16,6),13); chain(F(-15,13),F(12,21),7);
      X.poly(F(-20,6,-14,-9,-12,-23,-6,-32,4,-37,13,-30,17,-16,16,-4,20,7,9,2,4,11,-5,4,-14,14,-12,1),white,{...rag,fall:1.4});
      X.poly(F(-12,-9,-9,-23,1,-32,10,-29,15,-18,13,-5,7,4,-4,-1),D);
      X.poly(F(-8,-12,-6,-22,3,-28,11,-24,14,-15,11,-5,6,0,-3,-5),'#0a0c19',{flat:0});
      X.map(['....ddddddd..','..dssSSSSssd.','.dsSLLLSSSSsd','.dSLLSSssSSsd','dsSSsssdssssd','dskkkkksdkkkd','dkkeewkSkewkd','dsdkkdsSskkdd','dLLSdsSLsdssd','.sSsdskSkdSsd','..sddykkydsd.','..sddSSSSssd.','..dsSLLLLSs..','...dLkLkLks..','...dkkkkkkd..','...dkkkkkkd..','...sdkLkLsd..','....sSLLSs...','.....dssd....'],...F(-3,-24),{L:'#c8d8d6',S:bone,s:'#738d9e',d:'#39475d',k:'#090d1c',e:d>2?'#151227':'#e0ffff',w:d>2?'#151227':'#59caff',y:D});
      for(const h of [-6,-4,12]) X.ln(...F(h,-8),...F(h-2+s,6+h%5),'#426462');
      sleeve(F(-16,1),[(u+x-16)*.5-10,(j+y)*.5+8],[u,j],c);
    }
    chain([u,j],[m,n],d?1:4);
    if(d<5){ X.disc(u,j,5,5,bone); for(let i=-1;i<=1;i++) X.limb(u-3,j+i*3,u+3,j+i*3+1,2.6,2,white); }
    const G = (...P) => P.map((q,i)=>q+(i&1?n:m));
    X.disc(m+4,n,18,18,'#504b56','pelt'); X.disc(m,n,17,18,'#928e89','pelt');
    for(let i=0;i<9;i++){ const q=i*TAU/9+m*.04; X.ln(...pol(m,n,q,7),...pol(m,n,q+.34,16),'#514c57'); }
    X.disc(m,n,6,6,'#696370'); X.disc(m,n,4,4,'#191727');
    X.poly(G(-13,-12,-6,-10,-7,-6,-2,-4,-6,-3,-10,-6,-8,-9),INK,{flat:0});
    X.ln(...G(3,3,9,9),INK); X.ln(...G(9,9,8,15),INK);
    const link=between([m,n],[u,j],Math.min(.75,16/Math.hypot(u-m,j-n)));
    X.limb(m,n,...link,4,4,iron); X.ln(m,n,...link,INK); X.disc(...link,3,3,iron); X.disc(...link,1.5,1.5,INK);
  } },
  lupb: { b: [240, 190, 108, 164], h: 104, pace: 64, draw(X, a, p, v) {
    const d=a==='d'?p+1:0, w=a==='w', s=d?0:Math.sin(TAU*(a==='a'?p/6:p)), g=w?Math.cos(p*TAU):0,
      foot=(k)=>{const [u,j]=w?stride(p+k,16,9,.5):[0,0]; return [u+(k?10:-14),j-4];},
      rest=[-6,-40,9,-75,34,-74,19,-18,55,-23,3,[-14,-4],[10,-4]],
      [x,y,b,h,f,l,u,j,r,t,o,A,B]=d?[
        [-9,-38,0,-74,22,-81,14,-28,45,-36,10,[-14,-4],[10,-4]],
        [-14,-27,-3,-56,19,-59,18,-13,46,-15,8,[-14,-4],[10,-4]],
        [-21,-20,4,-41,29,-35,27,-10,51,-11,6,[-20,-4],[5,-4]],
        [-24,-15,10,-25,36,-19,20,-7,61,-8,4,[-38,-4],[-7,-4]],
        [-27,-13,11,-19,37,-13,15,-9,48,-8,2,[-54,-4],[-12,-4]]][p]:
      a==='a'?blow([rest,[-14,-33,-2,-66,23,-68,-17,-19,43,-20,5,[-15,-4],[10,-4]],
        [-22,-26,-13,-57,12,-59,-49,-32,37,-18,9,[-17,-4],[8,-4]],
        [-24,-25,-14,-56,12,-61,-55,-43,36,-22,12,[-18,-4],[7,-4]],
        [10,-49,44,-75,69,-78,90,-114,99,-61,17,[-34,-26],[-16,-24]],
        [13,-43,46,-66,71,-67,103,-55,93,-44,16,[-29,-16],[-8,-15]],
        [7,-31,36,-55,61,-56,78,-19,80,-25,10,[-20,-5],[25,-4]],
        [0,-34,20,-65,46,-64,42,-16,66,-25,6,[-17,-4],[19,-4]],rest],p<=2?p:p<=4?p*2-2:p+2):
      [-6,-40+(w?2*Math.abs(s):s),9+g*3,-75+(w?3*Math.abs(s):3*s),34+g*2,-74+4*s,19-18*g+s*2,-18-4*Math.abs(g)+s,55+g*12,-23+2*s,3+s,foot(0),foot(.5)],
      c='#726d76', D=farc(c), white='#bdbbb4', bone='#e0d1ad', rust='#965c3b', scar='#994b47', tx={tx:'pelt',fall:1.6},
      leg=([a,z],near)=>{
        const C=near?c:D, H=[x+(near?-6:7),y], E=[a-10,z-12], K=d>2?[a+13,z-8]:bend(...H,...E,23,21,1);
        X.limb(...H,...K,23,14,C,'pelt'); X.limb(...K,...E,12,8,C,'pelt'); X.limb(...E,a,z,8,7,C); X.limb(a,z,a+11,z,8,6,C);
        for(let i=0;i<3;i++) X.limb(a+8+i*3,z,a+11+i*3,z+2,2,1,near?bone:farc(bone));
        if(!near)return;
        for(let i=0;i<6;i++){ const m=a-18-i*5,n=Math.min(-2,z-9+i*3); X.disc(m,n,3,2.4,rust); X.disc(m,n,1.8,1,INK); }
        X.limb(a-17,z-8,a+1,z-11,6,5,rust);
        for(let i=0;i<5;i++){ const q=a-18+i*4; X.poly([q,z-10,q+1,z-17-i%2*2,q+4,z-11],'#b18c6b'); }
        X.disc(a-16,z-9,3,3,'#635458'); X.p(a-17,z-10,bone);
      },
      arm=(S,H,near)=>{
        const C=near?c:D, E=d>2?[S[0]-12,Math.min(-11,S[1]+13)]:near && a==='a' && p<=2.5?between(bend(...S,...H,29,34,-1),[S[0]-27,S[1]+6],Math.max(0,p-1.5)):near && a==='a' && p>=3 && p<=3.5?[S[0]+24,S[1]+(p===3?-30:23)]:bend(...S,...H,29,34,-1), ang=Math.atan2(H[0]-E[0],H[1]-E[1]), q=d>2?1.75:ang;
        X.limb(...S,...E,25,17,C,'pelt'); X.limb(...E,...H,21,12,C,'pelt',.8);
        for(let i=0;i<4;i++){const M=between(E,H,i*.15); X.limb(...M,...pol(...M,d>2?3.7:ang-2.25,17-i),8,1,C,'pelt');}
        if(near)for(let i=0;i<3;i++){ const M=between(E,H,.32+i*.12); X.limb(...pol(...M,ang-1,8),...pol(...M,ang+1.9,7),2,1,scar); }
        X.disc(...H,8,7,C,'pelt');
        for(let i=-1.5;i<2;i++){const M=pol(...H,q+1.57,i*4), N=pol(...M,q+i*.15,9-Math.abs(i)), T=pol(...N,q-.35,6);
          X.limb(...M,...N,4.6,3,C); X.limb(...N,...T,3,1,near?bone:farc(bone)); X.ln(...T,...pol(...T,q-.9,3),near?bone:farc(bone)); }
      };
    arm([b+13,h+6],[r,t],false); leg(B,false);
    X.limb(x-7,y,x-30,y+7,11,15,D,'pelt'); X.limb(x-30,y+7,x-54,y+10+s*5,15,2,c,'pelt');
    leg(A,true);
    X.limb(x,y,b,h,28,47,c,'pelt'); X.limb(b,h,f,l,42,24,c,'pelt');
    X.poly([x-15,y-4,x+13,y-8,x+16,y+5,x+9,y+3,x+7,y+12,x,y+5,x-8,y+13,x-9,y+4,x-15,y+6],'#574238',{folds:4,tx:'rag'});
    X.limb(x-14,y-6,x+13,y-11,6,6,'#724634'); X.disc(x+5,y-10,4,4,'#b1874e'); X.disc(x+5,y-10,2,2,D);
    for(let i=0;i<4;i++) X.p(x-12+i*4,y-7-i*.7,bone);
    // Silver hackles along the spine
    for(let i=0;i<13;i++){const k=i/12, M=between([x-10,y-4],[b+9,h-12],k), L=11+Math.sin(k*3)*12;
      X.limb(...M,M[0]-L,M[1]-9-i%3*3,11,1,i%3===0?'#99969b':white,'pelt');}
    const swipe=()=>arm([b-9,h+4],[u,j],true), front=a==='a' && p>=3 && p<=4;
    if(!front) swipe();
    for(let i=0;i<9;i++){ const q=2.3+i*.37,M=pol(b+4,h,q,10);
      X.limb(...M,...pol(...M,q-.48,15+i%3*3),12,1,i%3===0?'#928d94':white,'pelt'); }
    // the living roots wound round him; they let go when he dies
    if(!d) for(const [k,q] of [[.02,5],[.42,-6],[.8,6]]){ const M=between([x,y],[b,h],k), z=Math.hypot(b-x,h-y)||1, U=[(b-x)/z,(h-y)/z], w=15+k*9, B=v=>[M[0]-U[1]*w*v+U[0]*q*v+U[0]*5*(v*v-1), M[1]+U[0]*w*v+U[1]*q*v+U[1]*5*(v*v-1)];
      for(const [t,C] of [[8.4,INK],[5.6,'#7a5842']]) for(let i=-5;i<5;i++) X.limb(...B(i/5),...B((i+1)/5),t,t,C,C===INK?undefined:'bark');
      X.limb(...B(.5),B(.5)[0]+5,B(.5)[1]+9,2.4,1,'#8a6850'); }
    const ang=d?.08:.18-o*.022,G=(a,z)=>[f+a*Math.cos(ang)-z*Math.sin(ang),l+z*Math.cos(ang)+a*Math.sin(ang)], P=(...M)=>M.flatMap((z,i)=>i%2?G(M[i-1],z):[]);
    X.poly(P(1,-9,6,-24,11,-8),D);
    X.poly(P(-6,1,26,4,24,7+o,10,10+o,-5,9),D);
    X.poly(P(0,1,27,3,24,5+o,13,7+o,3,5+o*.5),'#581a27',{flat:1});
    X.limb(...G(9,5+o*.7),...G(20,5+o),3,2,'#9b414a');
    for(const i of [12,16,22]) X.poly(P(i,6+o,i+1,o+(i===22?0:3),i+3,6+o),bone);
    X.poly(P(-15,4,-11,-10,-3,-15,9,-13,16,-6,29,-4,32,-1,29,4,15,4,6,2,-4,10,-13,14,-10,8,-17,9),c,tx);
    X.poly(P(-11,-5,-17,-26,-10,-19,-10,-15,-6,-17,0,-10),c,tx);
    X.poly(P(-11,-8,-14,-20,-4,-10),'#724a4c');
    X.poly(P(-13,0,1,-4,-3,3,4,2,-7,12,-5,7,-15,11),white,tx);
    X.poly(P(3,0,16,-1,29,1,29,4,15,4),white,tx);
    X.poly(P(25,-4,31,-4,32,0,29,2,26,0),'#1c1720'); X.ln(...G(27,-4),...G(30,-4),'#797581');
    for(const [i,k] of [[10,3],[14,2],[18,4],[24,7],[27,2]]) X.poly(P(i,4,i+3,4,i+1,4+k),bone);
    X.limb(...G(-2,-13),...G(7,1),2,1,scar);
    for(const i of [5,14]){ X.limb(...G(i-3,-7),...G(i+2,-5),4,3,INK);
      if(d<3){ X.disc(...G(i,-6),2,1.6,i===5?'#dae7df':'#ff9b23'); X.ln(...G(i-1,-6),...G(i+1,-6),i===5?'#e7f2ef':'#ff9716'); X.p(...G(i+1,-6),i===5?'#ffffff':'#ffdb68'); } }
    if(front) swipe();
  } }
};
Object.assign(CREA, BOSSES);

/* ------------------------------------------------ what they do. Each has a short list of moves, always in the same order, each with its warning on the ground,
   and stands still a moment after every one. Below half life the list grows; on later nights it is the long one from the start. */
const MOVES = {
  moara: [['bolt', 'slam'], ['fan', 'slam', 'bolt', 'slam']],
  lupb: [['charge', 'leap', 'charge'], ['strain', 'charge', 'leap', 'charge', 'howl']],
  muma: [['seeds', 'roots', 'ring'], ['seeds', 'roots', 'burrow', 'ring']]
}, CRY = { moara: 'ghost', lupb: 'wolf', muma: 'scream' };
let sealed = 0;
function resetBoss(b) { Z.nav = null; unseal(); b.hp = b.mhp; b.st = 'sleep'; b.burn = b.bt = b.slow = b.stun = b.fl = b.na = b.kx = b.ky = b.dz = b.z = b.tight = 0; b.nt = b.fly = b.run = null; b.x = b.hx = Z.boss[0]; b.y = b.hy = Z.boss[1] - 110; b.hidden = 0; b.q = []; b.w = 0; b.i = 0; b.rings = []; b.phase = 1; b.fr = null; b.sk = b.skT = 0; }
function seal() { if (sealed) return; sealed = 1; const W = Z.w; Z.sealc = []; const by = Math.floor(Z.boss[1] / C), hw = Z.core ? 5 : W, bx = Math.floor(Z.boss[0] / C); for (const y of [by + 11, by + 12]) for (let x = Math.max(2, bx - hw); x < Math.min(W - 2, bx + hw); x++) { const i = y * W + x; if (Z.g[i] === 0) { Z.g[i] = 3; Z.sealc.push(i); Z.nav = null; for (const o of [.2, .7]) prop(Z, 'radacina', (x + o) * C, (y + .7) * C, { tmp: 1 }); } } GM.pt = 0; shake(9); AU.p('root'); }
function unseal() { if (!sealed) return; sealed = 0; const z = forest; if (!z) return; for (const i of z.sealc || []) z.g[i] = 0; z.nav = null; z.props = z.props.filter(p => { if (p.tmp === 1) { drop(p.s); p.s = null; } return p.tmp !== 1; /* the snares of the forest open by themselves */ }); }
/** the frame that belongs to a pose: _a0 winds up, _a1 holds, _a2 strikes and comes back to rest */
function bossFrame(e, fr) {
  const k = 1 - e.frt / (e.frT || 1); if (fr === '_a0') return '_a' + Math.min(e.k === 'muma' ? 4 : 5, Math.floor(k * 7)); if (fr === '_a1') return '_a' + (5 + Math.floor(GM.t * 9) % 3);
  if (fr !== '_a2') return fr; if (e.k === 'muma') return '_a' + (k < .12 ? 9 : k < .6 ? 10 : k < .8 ? 11 : 12); return '_a' + Math.min(12, 6 + Math.floor(k * 7));
}
function updBoss(b, dt, d) {
  if (b.st === 'sleep') { b.fd = H.x < b.x ? 4 : 0; if (dist(H, { x: Z.boss[0], y: Z.boss[1] }) < Z.bossR - 30 && !H.dead) { b.st = 'fight'; b.w = 1.7; seal(); AU.zone(mapNow().war); AU.heat(.62); AU.p(CRY[b.k]); if (b.k !== 'muma') AU.p('scream'); UI.boss(b); } return null; }
  if (H.dead) return null; const ph = b.hp / b.mhp > .5 ? 1 : 2, night = nightOf(Z.tier), fast = 1 / (1 + .1 * (night - 1)) * (ph > 1 && night > 1 ? .9 : 1);
  if (ph !== b.phase) { AU.heat(1); b.phase = ph; b.i = 0; if (!b.hidden && !b.fly && !b.run) { b.skT = 0; b.q = []; for (const h of HZ) if (h.foe === b) h.done = 1; b.w = 1.5; b.fr = null; AU.p('scream'); AU.p(CRY[b.k]); shake(8); ringFx(b.x, b.y, 150, b.d.glow, .6); } }
  for (const r of b.rings) { r.r += r.v * dt; if (R() < dt * 45) { const a = r.g + GAP / 2 + (ri(0, 5) + R() * .5) * SIXTH; puff(r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r * KY, 1, 40, r.col, 6); } const q = dist(H, r); if (!r.h && Math.abs(q - r.r) < 11 && q > HOLLOW && !inGap(H, r)) { if (hurtHero(b.dmg * 1.05, b)) r.h = 1; } } b.rings = b.rings.filter(r => r.r <= WAVER);
  if (b.run) return charging(b, dt, d); if (b.fly) return leaping(b, dt);
  for (const q of b.q) q.t -= dt; const go = b.q.filter(q => q.t <= 0); b.q = b.q.filter(q => q.t > 0); go.forEach(q => q.f()); if (b.fr) { b.frt -= dt; if (b.frt <= 0) b.fr = null; } if (b.run || b.fly) return b.fr;
  if (b.q.length) return b.fr; b.w -= dt; if (b.w > 0) { if (b.tight > GM.t) return b.fr; /* the roots hold him */ if (!b.fr && !b.hidden && d > (b.k === 'lupb' ? 150 : 90)) steer(b, b.sp * (ph > 1 ? 1.25 : 1), dt); else if (!b.fr && !b.hidden) b.fd = H.x < b.x ? 4 : 0; return b.fr; }
  const L = MOVES[b.k][night > 1 ? 1 : ph - 1].slice(); if (b.k === 'muma' && night > 1) L.push('cage', ...(E.filter(e => e.minion && !e.dead).length < 3 ? ['summon'] : [])); const m = L[b.i++ % L.length]; b.fd = H.x < b.x ? 4 : 0;
  const q = (t, f) => t > 0 ? b.q.push({ t, f }) : f(), pose = (f, t) => { b.fr = f; b.frt = b.frT = t; }, a0 = Math.atan2(H.y - b.y, H.x - b.x); BLOWS[m](b, { q, pose, a0, fast, ph, night }); b.w = Math.max(.7, 1.5 - .25 * (night - 1)); return b.fr;
}
const BLOWS = {
  /* the mill: something is thrown along a line, then the stone comes down */
  bolt(b, { q, pose, a0, fast, night }) { const T0 = .8 * fast; pose('_a0', T0); AU.p('mo_foc'); throwLine(b, a0, T0); q(T0, () => { pose('_a2', .35); boltAt(b, a0); }); if (night > 2) { q(T0 + .2, () => { const a = Math.atan2(H.y - b.y, H.x - b.x); pose('_a0', T0); AU.p('mo_foc'); throwLine(b, a, T0); q(T0, () => { pose('_a2', .35); boltAt(b, a); }); }); } },
  fan(b, { q, pose, a0, fast, night }) { const T0 = Math.max(.9, fast), n = night > 1 ? 5 : 3; pose('_a0', T0); AU.p('mo_foc'); for (let i = 0; i < n; i++) throwLine(b, a0 + (i - (n - 1) / 2) * .42, T0); q(T0, () => { pose('_a2', .35); for (let i = 0; i < n; i++) boltAt(b, a0 + (i - (n - 1) / 2) * .42); }); },
  slam(b, { q, pose, a0, fast, night }) { const T0 = Math.max(1.15, 1.3 * fast), D0 = dist(b, H) || 1, k = clamp(D0, 50, 230) / D0, x = b.x + (H.x - b.x) * k, y = b.y + (H.y - b.y) * k, w = night > 1 ? warnWaves(b, x, y, T0, 1, 0, 0x9ac0ff) : 0; pose('_a0', T0); AU.p('mo_piatra'); hazard({ x, y, r: 92, T: T0, dmg: b.dmg * 1.5, foe: b, big: 1, snd: 'mo_izb', col: 0x8fb4ff, on: () => { pose('_a2', .7); shake(9); rocks(x, y, 14, [0x8a8a92, 0x5a5a64, 0xb8b8c0]); puff(x, y, 12, 170, 0xb8b4b0); if (w) ringWave(b, w); } }); q(T0, () => { }); },
  /* the ridge: a straight run, a leap on the head, a howl that goes out over the ground */
  charge(b, { q, pose, a0, fast }) { const T0 = Math.max(.8, .9 * fast); pose('_a0', T0); AU.p('lu_goana'); hazard({ kind: 'l', x: b.x, y: b.y, a: a0, len: 430, w: 2 * (b.r + 14), T: T0, foe: b, soft: 1, col: 0xff8a40 }); q(T0, () => { b.run = { a: a0, t: 0, T: .62, hit: 0 }; AU.p('lu_fuga', b); }); },
  leap(b, { q, pose, fast }) { const T0 = Math.max(1.1, 1.2 * fast); pose('_a0', T0 - .42); AU.p('lu_salt'); const [x, y] = freeSpot(H.x, H.y); hazard({ x, y, r: 86, T: T0, dmg: b.dmg * 1.35, foe: b, big: 1, snd: 'lu_cade', col: 0xff8a40, on: () => { shake(8); puff(x, y, 12, 170, 0xb0a090); } }); q(T0 - .42, () => { b.fly = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, T: .42 }; b.fd = x < b.x ? 4 : 0; }); },
  howl(b, { q, pose, night }) { pose('_a0', 1); AU.p('lu_urla'); ringFx(b.x, b.y, 70, 0xe0b070, .9); const w = warnWaves(b, b.x, b.y, 1, night > 1 ? 2 : 1, .85, 0xe0b070); q(1, () => { pose('_a2', .5); ringWave(b, w); }); if (night > 1) q(1.85, () => ringWave(b, w)); },
  /* he pulls at the roots that bind him, and they tighten: they break out of the ground under whoever is near, and when they have him fast he cannot move */
  strain(b, { q, pose, fast, night }) { const n = 2 + night, gap = Math.max(.29, .34 * fast); pose('_a0', .4 + n * gap); AU.p('lu_urla'); b.tight = GM.t + 3 + n * .34; shake(4); if (!b.told) { b.told = 1; UI.toast(T('Rădăcinile se strâng', 'The roots tighten'), T('Cât îl țin, nu se poate mișca', 'While they hold him, he cannot move')); } for (let i = 0; i < n; i++) q(.3 + i * gap, () => { AU.p('mu_rad'); hazard({ x: H.x + IN.x * 12, y: H.y + IN.y * 12, r: 42, T: .85, dmg: b.dmg * .8, foe: b, root: 1, col: 0xc88a50 }); }); q(.5 + n * gap, () => { b.w = 2.4; b.dz = GM.t + 2.3; pose('_a2', .6); AU.p('root'); puff(b.x, b.y, 8, 90, 0x8a7460); /* they come up round his paws and stay as long as he is held */ for (const [x, y, s] of [[-46, 4, .8], [-20, 12, .42], [16, 13, .46], [44, 5, .84], [-30, -12, .9], [32, -12, .9]]) fx('radacina', b.x + x, b.y + y, 2.3, (o, k) => sz(o.s.setAlpha(b.dead ? 0 : k > .92 ? (1 - k) / .08 : 1).setRotation(-x * .006), x < 0 ? s : -s, s * Math.min(1, k * 14) * (k > .88 ? (1 - k) / .12 : 1)), b.y + y); }); },
  /* the forest: everything met before, and more of it */
  seeds(b, { q, pose, a0, ph, night }) { const n = ph > 1 ? 4 : 3; pose('_a0', 1); AU.p('mu_ghinde'); for (let i = 0; i < n; i++) throwLine(b, a0 + (i - (n - 1) / 2) * .5, 1, 170); q(1, () => { pose('_a1', .4); AU.p('mu_arunca'); for (let i = 0; i < n; i++) shoot(b.x, b.y - 26, a0 + (i - (n - 1) / 2) * .5, 170, { f: 'ghinda', dmg: b.dmg * .85, foe: b, life: 4, r: 11, spin: 1, sc: 1.7, split: 1, sn: night > 1 ? 5 : 4 }); }); },
  roots(b, { q, pose, a0, fast, ph }) { const n = ph > 1 ? 5 : 3, T0 = ph > 1 ? Math.max(.9, fast) : fast, wave = (a, k) => { for (let i = 0; i < k; i++) hazard({ kind: 'l', x: b.x, y: b.y, a: a + (i - (k - 1) / 2) * .46, len: 460, w: 38, T: T0, dmg: b.dmg * 1.1, foe: b, root: 1, col: 0xc88a50 }); }; pose('_a0', T0); AU.p('mu_rad'); wave(a0, n); q(T0, () => pose('_a2', .4)); if (ph > 1) q(T0 * 1.1, () => { AU.p('mu_rad'); wave(Math.atan2(H.y - b.y, H.x - b.x), 2); }); },
  ring(b, { q, pose, fast, ph }) { const n = ph > 1 ? 3 : 2, T0 = Math.max(1, fast), w = warnWaves(b, b.x, b.y, T0, n, .85, 0xb48ad8); pose('_a0', T0); AU.p('mu_val'); ringFx(b.x, b.y, 80, 0xb48ad8, .9); for (let j = 0; j < n; j++) q(T0 + j * .85, () => { pose('_a2', .4); ringWave(b, w); }); },
  cage(b, { q, pose, night }) { const n = 4 + night; pose('_a1', n * .28); for (let i = 0; i < n; i++) q(.02 + i * .28, () => hazard({ x: H.x + IN.x * 12, y: H.y + IN.y * 12, r: 40, T: .85, dmg: b.dmg * .85, foe: b, root: 1, col: 0xc88a50 })); },
  summon(b, { q, pose, night }) { pose('_a1', .8); q(.4, () => summon(b, 1 + night)); },
  burrow(b, { q, pose, fast }) {
    AU.p('mu_sapa'); pose('_a0', .62); b.skT = 1; b.skV = 1.75; shake(3); q(.62, () => { b.hidden = 1; }); q(.9, () => { const x0 = b.x, y0 = b.y, n = Math.max(3, Math.round(dist(b, H) / 40)), [X1, Y1] = freeSpot(H.x, H.y), T0 = Math.max(1.2, 1.5 * fast); for (let i = 1; i < n; i++) q(T0 * .7 * i / n, () => ridge(x0 + (X1 - x0) * i / n, y0 + (Y1 - y0) * i / n)); b.x = X1; b.y = Y1; hazard({ x: X1, y: Y1, r: 96, T: T0, dmg: b.dmg * 1.5, foe: b, big: 1, root: 1, on: () => { b.hidden = 0; b.sk = .85; b.skT = 0; b.skV = 4.2; b.fl = .1; burst(b.x, b.y - 10, 20, 0x6a523e, 240); pose('_a1', .5); } }); q(T0 + .3, () => { b.hidden = 0; b.skT = 0; }); });
  }
};
/** a mark on the ground, as wide as what will fly along it */
const throwLine = (b, a, T0, len = 430) => hazard({ kind: 'l', x: b.x, y: b.y, a, len, w: 44, T: T0, foe: b, soft: 1, col: b.k === 'muma' ? 0xffa050 : 0x8fb4ff });
const boltAt = (b, a) => { AU.p('mo_arunca'); shoot(b.x + Math.cos(a) * 26, b.y - 22 + Math.sin(a) * 18, a, 250, { f: 'bilaf', dmg: b.dmg, foe: b, r: 11, sc: 1.8, life: 2.6 }); };
/** a heavy acorn comes to rest, swells and cracks, and only then bursts into small ones, always the same way: a cross turned from its path. While it swells it touches nobody and shows where they will fly */
const SWELL = .65;
function splitSeed(p) { p.split = 0; p.rip = SWELL; p.a0 = Math.atan2(p.vy, p.vx); p.vx = p.vy = 0; AU.p('mu_ghinde', p); for (let i = 0; i < p.sn; i++) hazard({ kind: 'l', x: p.x, y: p.y + 22, a: p.a0 + (i + .5) * TAU / p.sn, len: 130, w: 36, T: SWELL, soft: 1, col: 0xffa050 }); }
function ripen(p, dt) { const k = 1 - (p.rip -= dt) / SWELL; if (p.rip > 0) { sz(p.s.setPosition(p.x + rf(-1.5, 1.5) * k, p.y), p.sc * (1 + .5 * k)); return; } p.done = 1; AU.p('mu_sparge', p); burst(p.x, p.y, 8, 0xc88a50, 110); for (let i = 0; i < p.sn; i++) shoot(p.x, p.y, p.a0 + (i + .5) * TAU / p.sn, 135, { f: 'ghinda', dmg: p.dmg * .65, foe: p.foe, life: 2.4, r: 7, spin: 1 }); }
function charging(b, dt, d) {
  const c = b.run, v = 690; c.t += dt; b.fd = Math.cos(c.a) < 0 ? 4 : 0; const x0 = b.x, y0 = b.y, hit = move(b, Math.cos(c.a) * v * dt, Math.sin(c.a) * v * dt); if (R() < .8) puff(b.x, b.y, 1, 40, 0xa89888, 6);
  { const X = b.x - x0, Y = b.y - y0, u = clamp(((H.x - x0) * X + (H.y - y0) * Y) / (X * X + Y * Y || 1), 0, 1); d = dist({ x: x0 + X * u, y: y0 + Y * u }, H); } // how near he passed, not where he began
  if (!c.hit && d < b.r + 14) { c.hit = 1; if (hurtHero(b.dmg * 1.3, b, { big: 1 })) { H.kx = Math.cos(c.a) * 260; H.ky = Math.sin(c.a) * 200; } } b.ph += dt * v / 150;
  if (hit || c.t >= c.T) { b.run = null; b.w = 1.5; if (hit) { b.w = 2.5; b.dz = GM.t + 2.2; shake(9); AU.p('lu_zid'); puff(b.x, b.y, 10, 130, 0xb0a498); rocks(b.x, b.y, 8, [0x6a6a72, 0x4a4a52]); } b.fr = '_a2'; b.frt = b.frT = .5; return b.fr; } return '_w' + Math.floor(b.ph * WALK) % WALK; // a charge that ends in a rock leaves him dazed
}
function leaping(b, dt) { const c = b.fly; c.t += dt; const u = Math.min(1, c.t / c.T); b.x = c.x0 + (c.x1 - c.x0) * u; b.y = c.y0 + (c.y1 - c.y0) * u; b.z = Math.sin(u * Math.PI) * 74; if (u >= 1) { b.fly = null; b.z = 0; b.fr = '_a2'; b.frt = b.frT = .55; return b.fr; } return '_a' + (5 + Math.min(1, Math.floor(u * 2))); }
/** the ground heaves where she passes underneath */
function ridge(x, y) { burst(x, y - 4, 4, 0x6a523e, 110); const m = rf(.6, .85), l = R() < .5 ? -1 : 1; fx('musuroi', x + rf(-8, 8), y, .8, (o, k) => { const u = k < .12 ? k / .12 : k > .6 ? (1 - k) / .4 : 1; o.s.setScale(m * l, m * .8 * Math.max(.05, u)).setAlpha(k > .75 ? (1 - k) * 4 : 1); }, y - 8); }
/** she sinks into the earth or climbs out of it: what is below the ground line is not drawn, and earth is thrown up around her */
/** the living roots that hold the old wolf: each breaks out of the ground behind him (STAKE, from his place) and is wound round his body. Slack, they lie in bends on the ground; tight, they stand taut in the air and glow in the cracks */
const STAKE = [[-150, -214], [0, -262], [150, -214]], ROOTN = 12;
function tether(b, dt) {
  if (!b.rope) { b.rope = []; for (let i = 0; i < ROOTN * 9; i++) b.rope.push(spr('funie0', 0, 0)); } b.tk = (b.tk || 0) + ((b.tight > GM.t ? 1 : 0) - (b.tk || 0)) * (1 - Math.exp(-dt * 8)); const k = b.tk, f = b.fd === 4 ? -1 : 1, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  for (let j = 0; j < 3; j++) {
    const x0 = Z.boss[0] + STAKE[j][0], y0 = Z.boss[1] + STAKE[j][1], [ax, top] = [[-14, 40], [2, 56], [15, 58]][f > 0 ? j : 2 - j], x3 = b.x + ax * f, y3 = b.y - 6, L = Math.hypot(x3 - x0, y3 - y0) || 1, nx = -(y3 - y0) / L, ny = (x3 - x0) / L, wav = clamp(Math.sqrt(Math.max(0, 190000 - L * L)) * .11, 11, 36) * (1 - k);
    const at = u => { const e = Math.sin(u * Math.PI), m = Math.sin(u * 8 + j * 2.1 + Math.sin(GM.t * .9 + j) * .25) * wav * e + Math.sin(GM.t * 44 + j * 2 + u * 5) * 1.3 * k * e; return [x0 + (x3 - x0) * u + nx * m, y0 + (y3 - y0) * u + ny * m * KY, (1 - k) * ((top + (b.z || 0)) * ease((u - .7) / .3) + (u < .2 ? Math.sin(u * 5 * Math.PI) * 12 : 0)) + k * ((top + (b.z || 0)) * u + e * 12)]; };
    for (let i = 0, p = at(0); i < ROOTN; i++) { const q = at((i + 1) / ROOTN), gx = (p[0] + q[0]) / 2, gy = (p[1] + q[1]) / 2, z = (p[2] + q[2]) / 2, dx = q[0] - p[0], dy = q[1] - q[2] - p[1] + p[2], l = (Math.hypot(dx, dy) + 5) / 40, a = Math.atan2(dy, dx), d = Math.min(b.y - 1, gy), n = Math.min(3, i >> 2) + (k > .5 ? 4 : 0), [sh, ink, bark] = b.rope.slice((j * ROOTN + i) * 3, (j * ROOTN + i) * 3 + 3), on = !b.dead && !b.hidden, w = (1.34 - i * .052 - (n % 4 ? 0 : .06)) * clamp(300 / L, .62, 1);
      sz(sh.setTexture(FR['funie' + n].t, 'funie' + n).setPosition(gx + 2, gy + 4).setRotation(Math.atan2(q[1] - p[1], dx)).setDepth(d - 60).setTint(0).setAlpha(.34).setVisible(on), (Math.hypot(dx, q[1] - p[1]) + 5) / 40, w * .8); sz(ink.setTexture(FR['funie' + n].t, 'funie' + n).setPosition(gx, gy - z).setRotation(a).setDepth(d - Math.abs(q[1] - p[1]) - 1).setTint(0x0c0808).setAlpha(1).setVisible(on), l * 1.04, w * 1.32); sz(bark.setTexture(FR['funie' + n].t, 'funie' + n).setPosition(gx, gy - z).setRotation(a).setDepth(d).setTint(k > .5 ? 0xffffff : 0xc8c0bc).setAlpha(1).setVisible(on), l, w); p = q; }
  }
}
/** when he falls they let go and draw back into the ground they came from */
function slack(b) { if (!b.rope) return; b.rope.forEach((s, i) => { if (i % 3 !== 2) return; const j = Math.floor(i / 3 / ROOTN), n = Math.floor(i / 3) % ROOTN, X = Z.boss[0] + STAKE[j][0], Y = Z.boss[1] + STAKE[j][1], { x, y, rotation: a, scaleX: w, scaleY: h, depth: d } = s; fx('funie' + (n >> 2), x, y, .5 + n * .07, (o, k) => o.s.setPosition(x + (X - x) * k * k, y + (Y - y) * k * k).setRotation(a).setScale(w, h * (1 - k * .6)).setAlpha(k > .7 ? (1 - k) / .3 : 1), d); }); b.rope.forEach(drop); b.rope = null; }
function sinkBoss(e, dt) {
  if (e.k === 'lupb') tether(e, dt);
  if (e.sk !== e.skT) { const v = (e.skV || 2) * dt; e.sk = e.sk < e.skT ? Math.min(e.skT, e.sk + v) : Math.max(e.skT, e.sk - v); if (R() < .7) for (const l of [-1, 1]) burst(e.x + l * rf(30, 78) * e.sc, e.y + rf(-4, 16), 1, R() < .5 ? 0x6a523e : 0x4a372a, 150); if (R() < dt * 9) shake(2); }
  const on = e.sk > 0; if (on && !e.hl) { e.hl = [spr('groapa', 0, 0), spr('tarana', 0, 0)]; } if (e.hl) { if (!on) { for (const s of e.hl) drop(s); e.hl = null; } else { const u = Math.min(1, e.sk * 4) * (e.hidden ? .9 : 1); e.hl[0].setPosition(e.x, e.y + 1).setDepth(e.y - 1).setScale(e.sc * u, e.sc * u).setAlpha(1); e.hl[1].setPosition(e.x, e.y + 1).setDepth(e.y + 1).setScale(e.sc * u, e.sc * u).setAlpha(1); if (e.hidden) { e.hla = Math.max(0, (e.hla ?? 1) - dt * 3); for (const s of e.hl) s.setAlpha(e.hla); } else e.hla = 1; } }
  if (on) { const f = e.s.frame, dep = e.sk * e.sk * (e.d.h + 12) * e.sc; e.s.y += dep; e.s.setCrop(0, 0, f.realWidth, Math.max(0, f.realHeight * e.s.originY + 10 - dep / e.sc)); e.sh.setAlpha(1 - e.sk); e.cr = 1; } else if (e.cr) { e.s.setCrop(); e.sh.setAlpha(1); e.cr = 0; }
}
/* A wave that goes out over the ground is broken in six places, and hollow in the middle: whoever stands there is not touched. The parts that will be swept are painted from the first moment of the warning,
   and all the waves of one cry break in the same places. g: where the first break is, on the ground */
const WAVER = 430, HOLLOW = 45, SIXTH = TAU / 6, GAP = TAU / 12, inGap = (o, r) => { const q = Math.atan2((o.y - r.y) / KY, o.x - r.x) - r.g; return Math.abs(q - Math.round(q / SIXTH) * SIXTH) < GAP / 2; };
/** T: when the first wave goes, n: how many, gap: seconds between them. Gives what ringWave asks for */
function warnWaves(b, x, y, T, n, gap, col) { return lasting({ kind: 'valuri', foe: b, x, y, g: R() * SIXTH, T, col, end: T + gap * (n - 1) + (WAVER - 20) / 215, up(h) { if (h.t > h.end || b.dead) h.done = 1; } }); }
function ringWave(b, w) { AU.p('slam'); shake(4); b.rings.push({ x: w.x, y: w.y, g: w.g, col: w.col, r: 20, v: 215 }); }
/** the painted parts, and the waves themselves, drawn anew every frame */
function drawWaves() {
  const M = HZ.filter(h => h.kind === 'valuri' && !h.done), B = E.find(e => e.boss && !e.dead), W = B && B.rings || []; let G = sc.waves; if (!M.length && !W.length) { if (G && G.used) { G.clear(); G.used = 0; } return; } if (!G) G = sc.waves = sc.add.graphics().setDepth(FLOOR + 3); G.clear(); G.used = 1;
  const at = (o, a, r) => ({ x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r * KY }), part = (o, i, r0, r1) => { const a = o.g + GAP / 2 + i * SIXTH, L = []; for (let j = 0; j <= 6; j++) L.push(at(o, a + GAP * j / 6, r1)); for (let j = 6; j >= 0; j--) L.push(at(o, a + GAP * j / 6, r0)); return L; };
  for (const h of M) { const k = Math.min(1, h.t / h.T), out = clamp((h.end - h.t) / .35, 0, 1); for (let i = 0; i < 6; i++) { G.fillStyle(h.col, .17 * out); G.fillPoints(part(h, i, HOLLOW, WAVER), true); if (k < 1) { G.fillStyle(h.col, .2); G.fillPoints(part(h, i, HOLLOW, HOLLOW + (WAVER - HOLLOW) * k), true); } G.lineStyle(2, h.col, .6 * out); const a = h.g + GAP / 2 + i * SIXTH; for (const q of [a, a + GAP]) { const p = at(h, q, HOLLOW), z = at(h, q, WAVER); G.lineBetween(p.x, p.y, z.x, z.y); } } }
  for (const r of W) { const al = Math.min(1, (WAVER - r.r) / 90); if (r.r < HOLLOW - 11) continue; for (let i = 0; i < 6; i++) for (const [d0, d1, c, o] of [[-13, 11, 0x1c1420, .55], [-9, 9, r.col, .9], [2, 7, 0xfff4e0, .95]]) { G.fillStyle(c, al * o); G.fillPoints(part(r, i, Math.max(1, r.r + d0), r.r + d1), true); } }
}
function summon(b, n) { AU.p('ghost'); for (let i = 0; i < n; i++) { const a = R() * TAU, x = b.x + Math.cos(a) * 100, y = b.y + Math.sin(a) * 90; if (!fits(x, y)) continue; const e = spawn('ciot', x, y, b.lv, { awake: 1, minion: 1 }); burst(x, y, 10, 0x8a6a5a, 110); e.cd = 1.4; } }
function bossDead(b) {
  const M = mapNow(), t = Z.tier || 1, name = TT(b.d.n); S.wins++; S.top = Math.max(S.top || 0, t); if (S.stage === M.st) S.fell = M.st; if (past(SOULS[M.soul].go) && (t > 1 || vadGot()) && (t !== 2 || poiGot())) S.maxTier = Math.max(S.maxTier, Math.min(9, t + 1)); /* in the story the road opens only when the soul is home: returnSoul */ b.rings = []; for (const e of E) if (e.minion && !e.dead) { e.hp = 0; killFoe(e); } for (const h of HZ) h.done = 1; for (const p of P) p.done = 1; unseal(); shake(14); UI.boss(null); AU.zone(M.mus); GM.slow = 1.2;
  dropG(b.x, b.y, 60 + b.lv * 16); dropM(b.x, b.y, BOSSM[Z.m], 1); dropM(b.x, b.y, M.mats[1], 2); dropI(b.x, b.y, found(luckR(nightOf(t) - 1))); // always the same: one of what only this one leaves, enough for one rare piece, and something to wear
  const add = (k, x, y) => { const n = nodeAt(Z, k, x, y); buildNodes(); return n; }, fell = T(name + ' a căzut', name + ' has fallen'); if (S.stage === M.st) { for (const n of Z.nodes) if (n.k === 'suflet' && !n.gone) { n.gone = 1; drop(n.s); n.s = null; } add('suflet', Z.boss[0], Z.boss[1] - 190); UI.toast(fell, T('Ceva cald strălucește în mijlocul cercului', 'Something warm glows inside the ring')); } else UI.toast(fell, t < 9 ? t === S.maxTier - 1 ? T('La poartă s-a deschis drumul mai departe', 'The road ahead is open at the gate') : '' : T('Ai trecut prin toate cele nouă nopți', 'You have come through all nine nights')); add('portal', Z.boss[0] + 110, Z.boss[1] - 170); GM.wayT = 0; save(); UI.obj();
}
