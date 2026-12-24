import * as T from '../vendor/three.module.js';
import {mat,relief,orb,cube,gem,beam,loft,joint,hoop,rod,spike,mesh,sides,batchRig} from './sculpt.js';

const chestnut={
  coat:0xa65132, light:0xc97645, shade:0x783824, hair:0x3d2023, lock:0x6c3324,
  cloth:0x126577, border:0x16364b, stone:0x67ede5
};
const coats={
  chestnut,
  celestial:{coat:0xfff6e6,light:0xffffff,shade:0x738da5,hair:0x082a42,lock:0x008497,
    cloth:0x075476,border:0x101f41,stone:0x54ffff},
  dapple:{coat:0xc3c4c6,light:0xf0e8dc,shade:0x85828c,hair:0x434153,lock:0x6b6b82,
    cloth:0x972c4a,border:0x421d39,stone:0xff996c},
  midnight:{coat:0x373749,light:0x535368,shade:0x272330,hair:0x1a1823,lock:0x454067,
    cloth:0x554091,border:0x271b45,stone:0xbaacff}
};
const leather=0x482428,honey=0xa85428,edge=0x6a3523,ivory=0xffedca,iron=0x29222c;
const brass=mat(0xf0b953,.43);

function strap(p,color,points,r=.015) {
  for(let j=1;j<points.length;j++)beam(p,color,points[j-1],points[j],r);
}

// Sections run from chest to rump. A single continuous coat keeps the line
// of the back and the tuck below the flank smooth as the shoulders move.
function barrel(body,p) {
  const outline=[
    [-.848,.05,.069,.015],[-.815,.183,.228,.042],[-.696,.29,.36,.061],
    [-.49,.35,.424,.028],[-.26,.358,.398,-.019],[.019,.364,.379,-.037],
    [.266,.338,.35,.005],[.53,.374,.407,.032],[.693,.338,.367,.036],
    [.83,.237,.296,.026],[.908,.104,.147,.046],[.927,.026,.055,.055]
  ];
  loft(body,p.coat,outline.map(([z,xr,yr,y])=>[z,xr,yr,0,-y]),20).rotation.x=Math.PI/2;
  for(const s of sides){
    orb(body,p.coat,s*.207,.003,-.518,.172,.36,.253).rotation.x=-.24;
    orb(body,p.coat,s*.211,.018,.574,.178,.343,.288).rotation.x=.28;
    if(p===coats.dapple)for(let i=0;i<14;i++){
      const a=i*2.4, r=.16*Math.sqrt((i+1)/14);
      const y=.017+Math.sin(a)*r,z=.594+Math.cos(a)*r;
      const x=.205+.175*Math.sqrt(1-(y/.345)**2-((z-.574)/.29)**2);
      orb(body,i%3?p.light:p.shade,s*x,y,z,.013,.025+(i%3)*.006,.031).rotation.x=a;
    }
  }
}

function headAndNeck(body,p) {
  const neck=joint(body,'neck',0,.106,-.51);
  loft(neck,p.coat,[
    [-.148,.215,.229,0,-.04],[.065,.289,.314,0,-.063],[.289,.232,.303,0,-.157],
    [.521,.175,.248,0,-.263],[.728,.137,.197,0,-.374],[.809,.115,.144,0,-.449],
    [.834,.079,.104,0,-.48]
  ],16);
  const mane=joint(neck,'mane');
  loft(mane,p.hair,[
    [.208,.044,.115,0,.144],[.394,.082,.088,0,.083],[.612,.074,.092,0,-.044],
    [.791,.067,.114,0,-.215],[.888,.054,.151,0,-.343],[.901,.01,.081,0,-.387]
  ]);
  for(let i=0;i<8;i++){
    const y=.352+.073*i,z=.102-.055*i,x=(i%2?-1:1)*.031;
    const lock=loft(mane,i%3?p.hair:p.lock,[
      [-.193,.006,.008,-.159+x,.077],[-.067,.07,.06,-.076,.034],
      [.054,.071,.061,0,0],[.091,.012,.032,.018,-.028]
    ],7);
    lock.position.set(0,y,z);
  }
  // The poll sits between the ears, so a nod also moves the bit and reins.
  const head=joint(neck,'head',0,.762,-.506);
  const ears=[],bits=[],eyes=[];
  loft(head,p.coat,[
    [-.466,.077,.081,0,-.329],[-.393,.119,.126,0,-.286],
    [-.265,.112,.154,0,-.211],[-.132,.148,.194,0,-.112],
    [-.008,.169,.198,0,-.057],[.083,.148,.158,0,-.032],[.139,.081,.096,0,-.015]
  ],18);
  orb(head,p.shade,0,-.421,-.313,.134,.102,.134);
  orb(head,0x50363a,0,-.462,-.287,.107,.081,.107);
  orb(head,iron,0,-.472,-.34,.128,.013,.085).rotation.x=.449;
  // White blaze narrows down the nose.
  loft(head,ivory,[
    [-.354,.02,.012,0,-.398],[-.232,.029,.014,.006,-.352],
    [-.119,.026,.022,0,-.298],[-.044,.071,.023,0,-.256],[.024,.028,.018,0,-.243]
  ],8);
  for(const s of sides){
    const x=s*.149;
    const ear=joint(head,'ear',s*.089,.084,.025);
    loft(ear,p.shade,[[0,.043,.038],[.111,.052,.046,0,.018],[.232,.004,.007,0,.043]],9);
    orb(ear,0x9c6860,0,.124,-.014,.03,.069,.017).rotation.x=.23;
    ear.rotation.z=-s*.149;ears.push(ear);
    orb(head,p.coat,s*.094,-.111,-.013,.093,.15,.122);
    const eye=joint(head,'eye',x,-.044,-.134);
    eye.rotation.y=-s*.39;
    orb(eye,iron,0,0,0,.029,.035,.049);
    orb(eye,p===coats.celestial?p.stone:0x84472e,s*.019,0,-.01,.019,.029,.032);
    orb(eye,0x160f17,s*.028,0,-.013,.014,.027,.024);
    orb(eye,ivory,s*.038,.013,-.024,.007,.009,.01);
    eyes.push(eye);
    orb(head,p.light,s*.151,.002,-.128,.043,.018,.066).rotation.x=-.196;
    orb(head,iron,s*.087,-.406,-.397,.032,.041,.025).rotation.y=-s*.409;
    // Buckled cheekpieces and nose band, clear of the eye.
    strap(head,leather,[[s*.119,.094,.047],[s*.187,-.069,-.03],[s*.151,-.231,-.152],[s*.128,-.403,-.262]],.019);
    strap(head,leather,[[0,-.332,-.41],[s*.093,-.33,-.369],[s*.137,-.346,-.284],[s*.112,-.363,-.21]],.023);
    strap(head,brass,[[s*.173,.026,-.039],[s*.129,.041,-.182],[0,.027,-.238]],.014);
    orb(head,brass,s*.19,-.068,-.034,.023,.037,.037);
    gem(head,p.stone,s*.21,-.068,-.034,.013,.019,.019);
    const bit=hoop(head,brass,s*.132,-.402,-.258,.048,.01);
    bit.rotation.y=Math.PI/2;
    bits.push(joint(head,'bit',s*.143,-.398,-.224));
    // The breast collar follows the curve of the chest.
    const armored=p===coats.celestial;
    strap(body,armored?p.border:leather,[
      [0,-.063,-.852],[s*.218,-.037,-.818],[s*(armored?.36:.341),.036,-.685],
      [s*(armored?.362:.346),.16,-.447],[s*.294,.235,-.259]
    ],armored?.029:.041);
    for(let i=0;i<4;i++)orb(body,brass,s*(.039+i*.05),-.055+i*.007,-.885+i*.007,.012);
  }
  gem(body,brass,0,-.067,-.896,.091,.126,.026);
  gem(body,p.stone,0,-.067,-.912,.057,.084,.029);
  for(const s of sides){
    spike(head,p.hair,[0,.132,-.061],[s*.079,-.039,-.236],.078);
    spike(head,p.lock,[s*.049,.134,-.048],[s*.1,.009,-.201],.039);
    for(let i=0;i<4;i++){
      const y=.801-i*.106,z=-.374+i*.071;
      const lock=loft(mane,i%2?p.hair:p.lock,[
        [-.23,.006,.009,s*.173,.109],[-.106,.051,.064,s*.135,.069],
        [.036,.058,.093,s*.066,0],[.069,.034,.052,s*.014,-.027]
      ],8);
      lock.position.set(0,y,z);
    }
  }
  return {neck,mane,head,ears,bits,eyes};
}

// A fitted cloth panel follows the barrel instead of disappearing inside it.
// The last row follows the dipped embroidered hem.
function blanket(body,p,s) {
  const widths=[.291,.366,.398,.405,.393,.349];
  const heights=[.319,.204,.081,-.032,-.131,-.207];
  const pos=[],ix=[];
  function point(i,j) {
    const hem=i/(heights.length-1);
    const x=s*widths[i],z=-.379+j*.08;
    return [x,heights[i]-.073*hem**2*Math.sin(j*Math.PI/10)**2,z];
  }
  for(let i=0;i<heights.length;i++){
    for(let j=0;j<=10;j++){
      pos.push(...point(i,j));
      if(!i||!j)continue;
      const n=i*11+j;
      if(s>0)ix.push(n-12,n-11,n,n-12,n,n-1);
      else ix.push(n-12,n,n-11,n-12,n-1,n);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(ix);geo.computeVertexNormals();
  mesh(body,geo,p.cloth);
  for(const j of [0,10])strap(body,p.border,heights.map((_,i)=>point(i,j)),.016);
  const bottom=Array.from({length:11},(_,j)=>point(5,j));
  strap(body,p.border,bottom,.023);
  strap(body,brass,bottom.map(([x,y,z])=>[x+s*.022,y+.014,z]),.006);
  for(let j=1;j<10;j+=2){
    const [x,y,z]=point(5,j);
    gem(body,brass,x+s*.021,y-.023,z,.008,.036,.023);
  }
}

function tack(body,p) {
  // Quilted saddlecloth, stirrup leathers and a rolled wool blanket.
  orb(body,p.border,0,.215,.028,.377,.183,.506);
  orb(body,p.cloth,0,.244,.027,.363,.169,.495);
  loft(body,leather,[[.345,.311,.364],[.429,.273,.296],[.444,.211,.226]],18);
  orb(body,edge,0,.418,.235,.258,.104,.105);
  orb(body,edge,0,.425,-.211,.232,.098,.085);
  rod(body,p.cloth,0,.498,.481,.105,.813).rotation.z=Math.PI/2;
  for(const s of sides) {
    blanket(body,p,s);
    strap(body,leather,[[s*.316,.281,-.174],[s*.434,-.031,-.152],[s*.366,-.266,-.103],[s*.16,-.391,-.079],[0,-.399,-.068]],.04);
    cube(body,brass,s*.457,-.048,-.151,.047,.087,.106);
    cube(body,leather,s*.479,-.048,-.151,.025,.053,.066);
    // Gilded roll ends, leather straps, and pin-through buckles.
    for(const [x,c,r,l] of [[.236,leather,.111,.057],[.374,brass,.108,.015],[.404,p.border,.092,.013]]){
      rod(body,c,s*x,.498,.481,r,l).rotation.z=Math.PI/2;
    }
    cube(body,brass,s*.236,.547,.571,.064,.051,.029);
    hoop(body,p.cloth,s*.416,.498,.481,.056,.018).rotation.y=Math.PI/2;
    // Pair of structured courier bags under the bedroll.
    const bag=loft(body,p===coats.celestial?p.border:edge,[[-.179,.067,.151],[-.149,.102,.169],[.089,.102,.182],[.141,.057,.158]],12);
    bag.position.set(s*.374,.081,.397);bag.rotation.x=-.114;
    orb(body,p===coats.celestial?0x026f78:honey,s*.394,.151,.396,.101,.091,.186);
    for(const k of sides){
      const z=.411+k*.091;
      beam(body,leather,[s*.434,.213,z-.021],[s*.484,.034,z],.025);
      cube(body,brass,s*.486,.066,z,.022,.05,.052);
      cube(body,leather,s*.501,.066,z,.008,.021,.024);
    }
    const tassel=s*.412;
    beam(body,brass,[tassel,.155,.556],[tassel,.012,.585],.007);
    orb(body,brass,tassel,.019,.585,.024);
    spike(body,p.cloth,[tassel,.032,.584],[tassel,-.098,.602],.033);
  }
}

// Each section extends down the local Y axis. IK later fits it exactly
// between the shoulder, elbow, knee (or hock) and fetlock on each frame.
function buildLeg(root,p,s,front){
  const leg=joint(root,front?'foreleg':'hindleg',s*.214,0,0);
  const upper=joint(leg,front?'upper arm':'thigh');
  const lower=joint(leg,front?'forearm':'gaskin');
  const cannon=joint(leg,'cannon'),hoof=joint(leg,'hoof');
  loft(upper,p.coat,[[-1.12,.084,.1],[-.66,.116,.132],[-.237,.16,.195],[.244,.124,.138]],12);
  loft(lower,p.coat,[[-1.014,.044,.047],[-.834,.055,.069],[-.419,.078,.088],[-.03,.089,.112],[.126,.079,.091]],10);
  const sock=(p===chestnut&&s===(front?-1:1))||p===coats.dapple;
  loft(cannon,sock?ivory:p.shade,[[-1.019,.051,.059],[-.762,.041,.046],[-.236,.039,.044],[.069,.058,.069]],10);
  orb(cannon,p.shade,0,.018,0,.064,.192,.073);
  if(p===coats.celestial){
    loft(cannon,p.border,[[-.88,.047,.057],[-.234,.056,.06],[-.071,.075,.082]],10);
    for(const y of [-.88,-.711,-.154])rod(cannon,0xffcb68,0,y,0,y>-.2?.075:.053,.076);
    gem(cannon,p.stone,s*.058,-.296,0,.016,.237,.039);
    loft(hoof,0xfac769,[[.024,.079,.106,0,-.011],[.046,.076,.1,0,-.006]],10);
  }
  const pastern=sock?ivory:p.shade;
  orb(hoof,pastern,0,.164,.049,.061,.061,.067);
  beam(hoof,pastern,[0,.167,.05],[0,.074,.007],.049);
  loft(hoof,iron,[[0,.078,.105,0,-.011],[.026,.078,.105,0,-.011],[.103,.061,.064,0,.018]],10);
  return {leg,upper,lower,cannon,hoof,s,front};
}

function tailHair(body,p) {
  const tail=joint(body,'tail',0,.192,.818);
  loft(tail,p.hair,[[-.504,.114,.095,0,.258],[-.233,.097,.087,0,.193],[-.083,.111,.106,0,.131],[.037,.072,.089,0,.025]],14,.07);
  const brush=joint(tail,'tail-brush',0,-.471,.254);
  loft(brush,p.hair,[[-.571,.004,.011,-.039,.067],[-.362,.106,.09,0,.049],[-.141,.127,.106,0,.026],[.054,.097,.074,0,-.009]],16,.068);
  for(let i=-2;i<=2;i++){
    const x=.042*i;
    loft(brush,i%2?p.hair:p.lock,[[-.534+.033*i,.005,.006,x-.042,.114],[-.304,.042,.032,x*1.144,.131-x*x*6],[-.089,.031,.037,x*.871,.089],[.058,.024,.031,x*.543,.014]],7);
  }
  rod(tail,p.border,0,-.18,.182,.12,.095).rotation.x=-.351;
  rod(tail,brass,0,-.166,.184,.122,.024).rotation.x=-.351;
  gem(tail,p.stone,0,-.17,.3,.033,.052,.019);
  return {tail,brush};
}

// Aster's wings are chased into the plate and turn around the croup so
// the same crest can be read in silhouette and from the saddle.
function moonArmor(body,{head,mane},tail,brush){
  const p=coats.celestial;
  const gold=mat(0xffd579,.43),moon=mat(0x19d9ff,0,.67);
  const enamel=0x103357, wave=0x008899;
  // Chamfron, crown and swept, fluted horns.
  loft(head,enamel,[
    [-.306,.025,.021,0,-.405],[-.167,.062,.035,0,-.305],
    [-.025,.112,.047,0,-.24],[.073,.154,.067,0,-.166],[.151,.074,.044,0,-.101]
  ]);
  for(const s of sides){
    strap(head,gold,[[s*.018,-.306,-.41],[s*.065,-.166,-.31],[s*.112,-.02,-.249],[s*.151,.073,-.165],[s*.074,.151,-.101]],.012);
    loft(head,gold,[
      [.038,.054,.075,s*.102,-.147],[.124,.071,.085,s*.153,-.112],
      [.209,.057,.063,s*.202,-.059],[.282,.047,.056,s*.242,.032],
      [.367,.028,.047,s*.265,.172],[.461,.002,.004,s*.252,.244]
    ],10,.19);
    strap(head,moon,[[s*.159,.107,-.192],[s*.207,.212,-.12],[s*.243,.288,-.012],[s*.27,.372,.142]],.011);
    loft(head,gold,[[.083,.039,.061,s*.171,-.096],[.158,.038,.053,s*.228,-.014],[.249,.002,.007,s*.31,.129]],8);
    // A cascade of dark locks, each striped with a luminous filament.
    for(let i=0;i<5;i++){
      const y=.882-i*.102,z=-.392+i*.093;
      const x=.076+.031*i;
      for(const accent of [false,true]){
        const d=accent?.056:0, r=accent?.26:1;
        loft(mane,accent?(i%2?wave:moon):p.hair,[
          [y-.32,.004,.005,s*(x+.111+.14*d),z+.204],
          [y-.219,r*.048,r*.059,s*(x+.119+d),z+.114],
          [y-.104,r*.064,r*.075,s*(x+.083+d*1.25),z+.054],
          [y+.003,r*.058,r*.071,s*(x+d),z],
          [y+.019,.007,.021,s*(x-.06),z-.037]
        ],7);
      }
    }
    // Gold-edged fluted plates fan over each shoulder and hip.
    for(const rear of [false,true]){
      const scale=rear?1:.77;
      for(let i=0;i<3;i++){
        const x=s*(rear?.169:.189),y=.155-i*.112,z=rear?.904:-.837;
        const outline=[[0,0],[.185,.063],[.385,.194-i*.034],[.49,.315-i*.048],[.446,.122-i*.022],[.339,0],[.194,-.072],[.086,-.065]];
        for(const [color,k,d] of [[gold,1,0],[i===1?wave:enamel,.81,.024],[i===0?moon:gold,.45,.034]]){
          const shape=outline.map(([u,v])=>[(rear?s:-s)*(u*k+.15*(1-k))*scale,(v*k+.042*(1-k))*scale]);
          // Step the tiers outward to keep the enamel clear of the neighboring bevel.
          const depth=d+(2-i)*.023;
          const plate=relief(body,color,shape,x+s*depth*.696,y,z+(rear?1:-1)*depth*.718,k===1?.026:.009,.004);
          plate.rotation.order='YXZ';
          plate.rotation.y=s*(rear?.77:Math.PI-.77);
          plate.rotation.z=-s*.043;
        }
      }
      const x=s*.249,z=rear?.937:-.884;
      for(const [color,r,d] of [[gold,.079,0],[moon,.052,.019]]){
        const jewel=gem(body,color,x+s*d,.048,z+d*(rear?1:-1),r,1.61*r,.037);
        jewel.rotation.y=s*(rear?.7:-.7);
      }
    }
    // Embroidered lightning and a star clasp on each pannier.
    gem(body,gold,s*.499,.13,.396,.018,.074,.046);
    gem(body,moon,s*.511,.13,.396,.016,.046,.027);
    const bolt=[[0,.132],[-.085,-.019],[-.018,-.009],[-.039,-.117],[.079,.036],[.016,.025],[.071,.132]];
    const stitch=relief(body,gold,bolt,s*.405,-.034,.042,.009,.002);
    stitch.rotation.y=s*Math.PI/2;
    for(let k=1;k<=3;k++){
      gem(body,k===1?moon:gold,s*(.036+.046*k),.498,.585,.015,.041/k,.018);
    }
    // Loose streamers travel with the tail joints, following each stride.
    for(const [color,span,k] of [[p.hair,.15,1],[wave,.19,.59],[moon,.211,.28]]){
      loft(tail,color,[[-.512,.061*k,.055*k,s*span*.85,.329-.064*k],[-.357,.066*k,.067*k,s*span,.322-.067*k],[-.213,.042*k,.045*k,s*span*.67,.253-.05*k],[-.139,.009,.008,s*.041,.2]],8);
      loft(brush,color,[[-.688,.002,.005,s*.123,.19],[-.451,.048*k,.041*k,s*span,.154-.043*k],[-.208,.071*k,.064*k,s*span,.149-.067*k],[.011,.06*k,.061*k,s*span*.854,.082-.072*k]],8);
    }
  }
  gem(head,gold,0,-.01,-.289,.084,.137,.032).rotation.x=.502;
  gem(head,moon,0,-.01,-.311,.057,.099,.032).rotation.x=.502;
  gem(head,moon,0,.144,-.16,.028,.092,.029);
  gem(body,enamel,0,-.057,-.891,.168,.228,.061);
  gem(body,gold,0,-.057,-.931,.134,.195,.041);
  gem(body,moon,0,-.057,-.954,.088,.144,.035);
  gem(body,gold,0,.498,.586,.078,.079,.027);
  gem(body,moon,0,.498,.608,.044,.052,.025);
  // A gilded star brooch above the tail, visible from the chase camera.
  gem(tail,gold,0,-.092,.255,.123,.164,.027);
  gem(tail,gold,0,-.092,.258,.109,.132,.027).rotation.z=Math.PI/4;
  gem(tail,enamel,0,-.092,.281,.084,.114,.026);
  gem(tail,moon,0,-.092,.298,.056,.084,.022);
  loft(brush,moon,[[-.571,.004,.007,-.039,.075],[-.335,.022,.023,-.01,.165],[-.118,.024,.026,.017,.113],[.032,.009,.012,0,.076]],7);
}

export function buildHorse(coat='chestnut') {
  const p=Object.hasOwn(coats,coat)?coats[coat]:chestnut;
  const root=new T.Group();
  root.name='horse-'+coat;
  const body=joint(root,'horse-body',0,1.182,0);
  barrel(body,p);
  tack(body,p);
  const features=headAndNeck(body,p);
  const {tail,brush}=tailHair(body,p);
  if(p===coats.celestial)moonArmor(body,features,tail,brush);
  const legs=sides.flatMap(s=>[buildLeg(root,p,s,true),buildLeg(root,p,s,false)]);
  const saddle=joint(body,'saddle',0,.446,.019);
  root.userData={coat,body,tail,brush,legs,saddle,...features};
  return batchRig(root);
}
