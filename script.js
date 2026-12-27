"use strict";
const $=(s, root=document)=>root.querySelector(s);
const $$=(s, root=document)=>Array.from(root.querySelectorAll(s));
const money=n=>"NT$"+Number(n).toLocaleString("zh-TW");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const findProduct=id=>PRODUCTS.find(p=>p.id===id);
const displayCategory=c=>({"蜂蜜":"天然蜂蜜"})[c]||c;
const productImage=(p,v)=>v?.image
  ? '<img src="'+esc(v.image)+'" alt="'+esc(p.name+" "+v.size)+'" loading="lazy">'
  : '<div class="product-placeholder"><span class="placeholder-mark" aria-hidden="true">⬡</span><span class="placeholder-name">'+esc(p.name)+'</span><small>商品照片待補</small></div>';
const featured=p=>p.variants.find(v=>v.size==="250g")||p.variants[0];
const categories=["全部商品","蜂蜜","蜂花粉"];
let state={category:"全部商品",product:null,variant:null,quantity:1,cart:[]};
try{const saved=JSON.parse(localStorage.getItem("green-bee-cart-v2")||"[]");if(Array.isArray(saved))state.cart=saved.filter(s=>findProduct(s.id)?.variants[s.index]&&Number.isInteger(s.qty)&&s.qty>0).map(s=>({...s,qty:Math.min(s.qty,99)}));}catch{}
let toastTimer;
function toast(message){const opened=$("dialog[open]");const t=opened?.querySelector(".dialog-status")||$("#toast");clearTimeout(toastTimer);t.textContent=message;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,3000);}
function renderFilters(){
  $("#filters").innerHTML=categories.map(c=>'<button type="button" class="filter" data-category="'+esc(c)+'" aria-pressed="'+(state.category===c)+'">'+esc(displayCategory(c))+'</button>').join("");
}
function renderProducts(){
  const list=PRODUCTS.filter(p=>state.category==="全部商品"||state.category===p.category);
  $("#product-count").textContent="共 "+list.length+" 個商品系列";
  $("#product-list").innerHTML=list.map(p=>{
    const v=featured(p), min=Math.min(...p.variants.map(x=>x.price)), max=Math.max(...p.variants.map(x=>x.price));
    const price=min===max?money(min):money(min)+" 起";
    return '<article class="product-card"><button class="product-image-button" data-product="'+esc(p.id)+'" aria-label="查看'+esc(p.name)+'"><div class="product-image">'+productImage(p,v)+'</div></button><p class="category">'+esc(displayCategory(p.category))+'</p><h3>'+esc(p.name)+'</h3><p class="card-spec">'+p.variants.map(x=>esc(x.size)).join(" ・ ")+'</p><p class="price">'+esc(price)+'</p><button class="card-action" data-product="'+esc(p.id)+'">查看商品</button></article>';
  }).join("");
}
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;renderFilters();renderProducts();const next=$('[data-category="'+CSS.escape(state.category)+'"]');if(next)next.focus();});
$("#product-list").addEventListener("click",e=>{const b=e.target.closest("[data-product]");if(b)location.hash="product/"+b.dataset.product;});

function renderDetail(p){
  state.product=p;state.variant=p.variants.indexOf(featured(p));state.quantity=1;
  const dataEntries=[
    ["產地／蜜源",p.origin||"待農場確認"],
    ["風味與外觀特色",p.flavor||"待農場確認"],
    ["建議食用／使用方式",p.usage||"待農場確認"],
    ["保存方式",p.storage||"待農場確認"],
    ["注意事項",p.notes||"待農場確認"]
  ];
  $("#detail-view").innerHTML=
    '<div class="crumbs"><a href="#home">首頁</a><span>／</span><a href="#products">蜂產品</a><span>／</span><span>'+esc(p.name)+'</span></div>'+
    '<div class="detail-grid"><div><div id="detail-image" class="detail-image"></div><div id="detail-thumbs" class="detail-thumbs" aria-label="商品規格圖片"></div></div>'+
    '<div class="detail-info"><p class="eyebrow">'+esc(displayCategory(p.category))+'</p><h1 tabindex="-1">'+esc(p.name)+'</h1><p class="detail-summary">'+esc(p.summary)+'</p><p class="detail-price" id="detail-price"></p>'+
    '<span class="detail-label">選擇規格</span><div id="variant-list" class="variant-list"></div><p class="pack-line" id="pack-line"></p>'+
    '<span class="detail-label">數量</span><div class="quantity" aria-label="商品數量"><button type="button" data-delta="-1" aria-label="減少數量">−</button><output id="detail-qty">1</output><button type="button" data-delta="1" aria-label="增加數量">+</button></div>'+
    '<div class="detail-actions"><button class="btn outline" data-add="cart">加入購物車</button><button class="btn" data-add="buy">整理訂購清單</button></div><p class="notice">目前為網站原型，無實際付款或出貨功能。</p></div></div>'+
    '<div class="product-data"><h2>商品介紹</h2><div class="data-grid">'+dataEntries.map(([k,v])=>'<article><h3>'+esc(k)+'</h3><p>'+esc(v)+'</p></article>').join("")+'</div></div>';
  updateDetailVariant();
}
function updateDetailVariant(){
  const p=state.product,v=p.variants[state.variant];
  $("#detail-image").innerHTML=productImage(p,v);
  $("#detail-price").textContent=money(v.price);
  $("#pack-line").textContent=v.pack+" ・ "+v.status;
  $("#variant-list").innerHTML=p.variants.map((x,i)=>'<button type="button" class="variant '+(i===state.variant?"active":"")+'" data-variant="'+i+'" aria-pressed="'+(i===state.variant)+'"><span>'+esc(x.size)+'</span>'+money(x.price)+'</button>').join("");
  $("#detail-thumbs").innerHTML=p.variants.map((x,i)=>'<button class="detail-thumb" type="button" data-variant="'+i+'" aria-label="選擇'+esc(x.size)+'" aria-pressed="'+(i===state.variant)+'">'+(x.image?'<img src="'+esc(x.image)+'" alt="">':"")+esc(x.size)+'</button>').join("");
}
$("#detail-view").addEventListener("click",e=>{
  const variant=e.target.closest("[data-variant]"),qty=e.target.closest("[data-delta]"),add=e.target.closest("[data-add]");
  if(variant&&state.product){state.variant=Number(variant.dataset.variant);const area=variant.closest("#variant-list")?"#variant-list":"#detail-thumbs";updateDetailVariant();$(area+' [data-variant="'+state.variant+'"]').focus();}
  if(qty){state.quantity=Math.max(1,Math.min(99,state.quantity+Number(qty.dataset.delta)));$("#detail-qty").textContent=state.quantity;}
  if(add){addCart(state.product.id,state.variant,state.quantity);if(add.dataset.add==="buy")openCart();else toast("已加入購物車");}
});
function route(){
  const productMatch=location.hash.match(/^#product\/([\w-]+)$/);
  const p=productMatch?findProduct(productMatch[1]):null;
  if(p){$("#home-view").hidden=true;$("#detail-view").hidden=false;renderDetail(p);$("#detail-view h1").focus({preventScroll:true});document.title=p.name+"｜綠碧農場";window.scrollTo({top:0,behavior:"instant"});return}
  const wasDetail=!$("#detail-view").hidden;
  $("#detail-view").hidden=true;$("#home-view").hidden=false;document.title="綠碧農場 Green and Bee｜以自然為本，以蜜蜂為伴";
  if(wasDetail){requestAnimationFrame(()=>{const hash=location.hash.slice(1);const dest=document.getElementById(hash);if(dest)dest.scrollIntoView({behavior:"instant"});else window.scrollTo({top:0,behavior:"instant"});});}
}
window.addEventListener("hashchange",route);

const menu=$("#menu-toggle"), nav=$("#nav");
function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","開啟選單")}
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";if(open)closeMenu();else{nav.classList.add("open");menu.setAttribute("aria-expanded","true");menu.setAttribute("aria-label","關閉選單")}});
nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu();});
$(".brand").addEventListener("click",closeMenu);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});

function saveCart(){try{localStorage.setItem("green-bee-cart-v2",JSON.stringify(state.cart))}catch{};renderCart();}
function addCart(id,index,qty){const found=state.cart.find(x=>x.id===id&&x.index===index);if(found)found.qty=Math.min(99,found.qty+qty);else state.cart.push({id,index,qty});saveCart();}
function cartTotal(){return state.cart.reduce((sum,s)=>sum+findProduct(s.id).variants[s.index].price*s.qty,0)}
function selectionText(){
  if(!state.cart.length)return "";
  return "綠碧農場｜訂購清單\n"+state.cart.map(s=>{const p=findProduct(s.id),v=p.variants[s.index];return p.name+" "+v.size+" × "+s.qty+" = "+money(v.price*s.qty)}).join("\n")+"\n商品小計："+money(cartTotal())+"\n（實際訂購、運費及付款方式待與農場確認）";
}
function renderCart(){
  $("#cart-count").textContent=state.cart.reduce((sum,s)=>sum+s.qty,0);
  $("#cart-total").textContent=money(cartTotal());$("#copy-cart").disabled=state.cart.length===0;
  $("#cart-items").innerHTML=state.cart.length?state.cart.map((s,i)=>{const p=findProduct(s.id),v=p.variants[s.index];return '<article class="cart-row"><div class="cart-img">'+(v.image?'<img src="'+esc(v.image)+'" alt="">':'⬡')+'</div><div><h3>'+esc(p.name)+'</h3><p>'+esc(v.size+"・"+v.pack)+'</p><div class="quantity"><button type="button" data-cart-index="'+i+'" data-adjust="-1" aria-label="減少'+esc(p.name)+'數量">−</button><output>'+s.qty+'</output><button type="button" data-cart-index="'+i+'" data-adjust="1" aria-label="增加'+esc(p.name)+'數量">+</button></div></div><div><strong>'+money(v.price*s.qty)+'</strong><button class="remove" data-cart-index="'+i+'" data-remove="true">移除</button></div></article>'}).join(""):'<p class="notice">購物車目前沒有商品。</p>';
}
$("#cart-items").addEventListener("click",e=>{const b=e.target.closest("[data-cart-index]");if(!b)return;const i=Number(b.dataset.cartIndex);if(b.dataset.remove)state.cart.splice(i,1);else{state.cart[i].qty=Math.min(99,state.cart[i].qty+Number(b.dataset.adjust));if(state.cart[i].qty<=0)state.cart.splice(i,1);}saveCart();});
function openCart(){renderCart();$("#cart-dialog").showModal()}
$("#cart-button").addEventListener("click",openCart);
$("#close-cart").addEventListener("click",()=>$("#cart-dialog").close());
$("#continue-shopping").addEventListener("click",()=>$("#cart-dialog").close());
async function copyText(text,message){
  if(!text)return;
  try{await navigator.clipboard.writeText(text);toast(message);return;}catch{}
  const el=document.createElement("textarea");el.value=text;el.setAttribute("readonly","");el.style.position="fixed";el.style.opacity="0";(document.querySelector("dialog[open]")||document.body).append(el);el.select();
  try{if(document.execCommand("copy")){toast(message);return}}catch{}finally{el.remove();}
  window.prompt("無法自動複製，請選取以下內容自行複製：",text);
}
$("#copy-cart").addEventListener("click",()=>copyText(selectionText(),"已複製訂購清單"));
$("#inquiry-button").addEventListener("click",()=>$("#inquiry-dialog").showModal());
$("#inquiry-form").addEventListener("submit",e=>{e.preventDefault();const msg=$("#inquiry-message").value.trim();const text="綠碧農場｜合作／訂購洽詢\n類型："+$("#inquiry-type").value+"\n需求："+(msg||"待補充")+"\n"+(state.cart.length?"\n"+selectionText():"");copyText(text,"已複製洽詢需求，尚未寄送");});
const headings=new Set(["從一顆創業的種子，走進蜜蜂的世界","一路跌撞，才更懂得珍惜自然","Green and Bee：讓綠意與生命共生","以蜜蜂為核心，打造自然共生的農場","從一滴蜂蜜，傳遞對健康的堅持","不只是生產蜂蜜，更希望讓美好持續發生"]);
$("#full-story").innerHTML=FULL_STORY.map((p,i)=>headings.has(p)||i===0?'<h3>'+esc(p)+'</h3>':'<p>'+esc(p)+'</p>').join("");
$("#read-story").addEventListener("click",()=>$("#story-dialog").showModal());
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>document.getElementById(b.dataset.close).close()));
$$("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  document.documentElement.classList.add("js-motion");
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.08,rootMargin:"0px 0px 30px 0px"});
  $$(".reveal").forEach(el=>observer.observe(el));
}
renderFilters();renderProducts();renderCart();route();

// Smooth, independent cursor parallax for the two hero illustrations.
// Keep text and controls anchored; use transforms only so the animation does not reflow layout.
(function setupHeroParallax(){
  const hero=document.querySelector(".hero"), comb=document.querySelector(".hero-orbit-left img"), bee=document.querySelector(".hero-orbit-right img");
  if(!hero||!comb||!bee||typeof window.matchMedia!=="function")return;
  const fine=window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  const allowed=()=>fine.matches&&!reduce.matches;
  let targetX=0,targetY=0,x=0,y=0,raf=0;
  const clamp=n=>Math.max(-1,Math.min(1,n));
  function render(){
    raf=0;
    x+=(targetX-x)*.13;
    y+=(targetY-y)*.13;
    if(Math.abs(targetX-x)<.001)x=targetX;
    if(Math.abs(targetY-y)<.001)y=targetY;
    comb.style.setProperty("--cursor-x",(x*18).toFixed(2)+"px");
    comb.style.setProperty("--cursor-y",(y*13).toFixed(2)+"px");
    comb.style.setProperty("--cursor-turn",(x*3).toFixed(2)+"deg");
    bee.style.setProperty("--cursor-x",(x*39).toFixed(2)+"px");
    bee.style.setProperty("--cursor-y",(y*28).toFixed(2)+"px");
    bee.style.setProperty("--cursor-turn",(x*8).toFixed(2)+"deg");
    if(x!==targetX||y!==targetY)raf=requestAnimationFrame(render);
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(render)}
  function reset(){targetX=targetY=0;schedule()}
  hero.addEventListener("pointermove",event=>{
    if(!allowed()||event.pointerType==="touch")return;
    const bounds=hero.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    targetX=clamp((event.clientX-bounds.left)/bounds.width*2-1);
    targetY=clamp((event.clientY-bounds.top)/bounds.height*2-1);
    schedule();
  },{passive:true});
  hero.addEventListener("pointerleave",reset,{passive:true});
  hero.addEventListener("pointercancel",reset,{passive:true});
  window.addEventListener("blur",reset);
  function mediaChanged(){
    if(allowed())return;
    if(raf)cancelAnimationFrame(raf);
    raf=0;targetX=targetY=x=y=0;render();
  }
  for(const media of [fine,reduce]){if(media.addEventListener)media.addEventListener("change",mediaChanged);else if(media.addListener)media.addListener(mediaChanged)}
})();
