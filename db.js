// ฐานข้อมูลจำลองด้วย localStorage (ข้อมูลอยู่ในเบราว์เซอร์)
const $=s=>document.querySelector(s);
const DB={get(k,d){try{const v=localStorage.getItem('cos_'+k);return v?JSON.parse(v):d}catch{return d}},set(k,v){localStorage.setItem('cos_'+k,JSON.stringify(v))}};
const getPin=()=>String(DB.get('pin','1234')); // รหัสเริ่มต้น 1234 เปลี่ยนได้ในหน้าผู้จัดการ
const SHOP='บลูม บิวตี้'; // เปลี่ยนชื่อร้านได้ที่นี่
// คลังสินค้า = รายการสินค้าที่ขายในร้าน
const INIT_STOCK=[
 {id:'lip',e:'💄',name:'ลิปสติก เนื้อแมต',cat:'เมคอัพ',price:350,qty:30,min:8,unit:'แท่ง'},
 {id:'fnd',e:'🧴',name:'รองพื้น SPF 30',cat:'เมคอัพ',price:690,qty:15,min:5,unit:'ขวด'},
 {id:'eye',e:'🎨',name:'อายแชโดว์พาเลท 12 สี',cat:'เมคอัพ',price:590,qty:12,min:4,unit:'ตลับ'},
 {id:'msc',e:'👁️',name:'มาสคาร่ากันน้ำ',cat:'เมคอัพ',price:320,qty:20,min:6,unit:'แท่ง'},
 {id:'blu',e:'🌸',name:'บลัชออนโทนพีช',cat:'เมคอัพ',price:290,qty:18,min:6,unit:'ตลับ'},
 {id:'sun',e:'☀️',name:'ครีมกันแดด SPF50+',cat:'สกินแคร์',price:450,qty:25,min:8,unit:'หลอด'},
 {id:'ser',e:'✨',name:'เซรั่มวิตามินซี',cat:'สกินแคร์',price:890,qty:10,min:4,unit:'ขวด'},
 {id:'ton',e:'💧',name:'โทนเนอร์ลดสิว',cat:'สกินแคร์',price:380,qty:14,min:5,unit:'ขวด'}
];
if(!DB.get('stock'))DB.set('stock',INIT_STOCK);
const AVATARS=['💄','🌸','💅','🎀','✨','🦋'];
const session=()=>DB.get('session',null);
const fmt=n=>Number(n).toLocaleString('th-TH');
const LOGO=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#7a1f4d" stroke="#ffc2d9" stroke-width="4"/><path d="M43 50V32l7-11 7 11v18z" fill="#e0457b"/><rect x="41" y="50" width="18" height="12" fill="#fff"/><rect x="38" y="62" width="24" height="20" rx="3" fill="#ffc2d9"/><path d="M72 28l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5zM25 40l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill="#fff"/></svg>`;
function header(active){
 const u=session(),pages=[['index.html','สินค้า'],['order.html','สั่งซื้อ/รับของ'],['member.html','สมาชิก'],['inventory.html','คลังสินค้า'],['report.html','รายงาน']];
 document.body.insertAdjacentHTML('afterbegin',`<header><a class="brand" href="index.html">${LOGO}<span>${SHOP}</span></a>
 <nav>${pages.map(p=>`<a href="${p[0]}" class="${p[0]==active?'on':''}">${p[1]}</a>`).join('')}</nav>
 <div class="user">${u?`<span class="av">${u.avatar}</span><span>${u.name}</span><button class="btn sm" onclick="logout()">ออกจากระบบ</button>`:`<a class="btn sm" href="member.html">เข้าสู่ระบบ</a>`}</div></header>`);
}
function logout(){DB.set('session',null);location.href='index.html'}
function needManager(){
 if(sessionStorage.getItem('mgr'))return true;
 const m=document.querySelector('main');if(m)m.style.display='none';
 document.body.insertAdjacentHTML('beforeend',`<main><div class="card" style="max-width:380px;margin:auto"><h2>🔒 สำหรับผู้จัดการร้าน</h2><form id="mf"><input id="mp" type="password" inputmode="numeric" placeholder="รหัสผู้จัดการ" required autofocus><button class="btn red">เข้าสู่ระบบผู้จัดการ</button></form><div id="me"></div></div></main>`);
 $('#mf').onsubmit=e=>{e.preventDefault();if($('#mp').value===getPin()){sessionStorage.setItem('mgr','1');location.reload()}else $('#me').innerHTML='<div class="msg err">รหัสไม่ถูกต้อง ลองอีกครั้ง</div>'};
 return false;
}
function mgrBar(){
 $('main').insertAdjacentHTML('afterbegin',`<div class="card noprint" style="margin-bottom:1rem"><div class="row"><b>โหมดผู้จัดการ</b><span><button class="btn sm" onclick="$('#pf').style.display=$('#pf').style.display=='grid'?'none':'grid'">เปลี่ยนรหัส</button> <button class="btn sm gray" onclick="sessionStorage.removeItem('mgr');location.reload()">ออกจากโหมดผู้จัดการ</button></span></div>
 <form id="pf" style="display:none"><input id="po" type="password" placeholder="รหัสเดิม" required><input id="pn" type="password" inputmode="numeric" placeholder="รหัสใหม่ (อย่างน้อย 4 ตัว)" minlength="4" required><input id="pc" type="password" placeholder="ยืนยันรหัสใหม่" required><button class="btn red">บันทึกรหัสใหม่</button><div id="pm"></div></form></div>`);
 $('#pf').onsubmit=e=>{e.preventDefault();const say=(t,x)=>$('#pm').innerHTML=`<div class="msg ${x?'err':''}">${t}</div>`;
  if($('#po').value!==getPin())return say('รหัสเดิมไม่ถูกต้อง',1);
  if($('#pn').value.length<4)return say('รหัสใหม่ต้องมีอย่างน้อย 4 ตัว',1);
  if($('#pn').value!==$('#pc').value)return say('ยืนยันรหัสไม่ตรงกัน',1);
  DB.set('pin',$('#pn').value);e.target.reset();say('เปลี่ยนรหัสเรียบร้อย')};
}
