const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem("lc_"+k))??d}catch(e){return d}},set(k,v){localStorage.setItem("lc_"+k,JSON.stringify(v))}};
const money=n=>"৳"+n.toLocaleString("en-IN");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function hash(p,salt){let h=5381;const s=salt+p;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}
const user=()=>store.get("session",null);
let favs=store.get("favs",[]),cart=store.get("cart",[]);
function saveFavs(){store.set("favs",favs)} function saveCart(){store.set("cart",cart);paintCart()}
function paintCart(){const el=$("#cartcount");if(el)el.textContent=cart.reduce((a,c)=>a+c.qty,0)}
function header(page){const u=user();const links=[["index.html","Home"],["gallery.html","Gallery"],["collections.html","Collections"],["packages.html","Packages"],["prints.html","Prints"],["about.html","About"],["contact.html","Contact"]];
document.body.insertAdjacentHTML("afterbegin",`<header><div class="wrap nav"><a class="logo" href="index.html">Lens<b>Craft</b></a>
<button class="burger" onclick="document.querySelector('.nav nav').classList.toggle('open')" aria-label="Menu">☰</button>
<nav>${links.map(l=>`<a href="${l[0]}" class="${page===l[0]?"on":""}">${l[1]}</a>`).join("")}</nav>
<a class="iconbtn" href="cart.html">Cart (<span id="cartcount">0</span>)</a>
${u?`<a class="iconbtn" href="dashboard.html">${esc(u.name.split(" ")[0])}</a>`:`<a class="iconbtn" href="login.html">Sign in</a>`}
<button class="iconbtn" onclick="toggleTheme()" aria-label="Theme">◐</button>
<a class="btn small" href="book.html">Book a session</a></div></header>`);
document.body.insertAdjacentHTML("beforeend",`<footer><div class="wrap"><div class="fgrid">
<div><div class="logo">Lens<b>Craft</b></div><p class="mut">Photography studio in Dhaka, Bangladesh. Weddings, portraits, brands and fine-art prints — honest light, real moments.</p><p class="mut">House 12, Road 5, Dhanmondi, Dhaka 1205<br>+880 1700-000000 · hello@lenscraft.example</p></div>
<div><h3>Explore</h3><a href="gallery.html">Gallery</a><a href="collections.html">Collections</a><a href="packages.html">Packages</a><a href="prints.html">Print store</a></div>
<div><h3>Studio</h3><a href="about.html">About us</a><a href="book.html">Book a session</a><a href="faq.html">FAQ</a><a href="contact.html">Contact</a></div>
<div><h3>Account</h3><a href="login.html">Sign in</a><a href="signup.html">Create account</a><a href="dashboard.html">My dashboard</a><a href="cart.html">My cart</a></div>
</div><p class="mut" style="margin-top:36px">© ${new Date().getFullYear()} LensCraft Studio. All photographs by LensCraft.</p></div></footer>
<div id="toast"></div><div id="lightbox"></div>`);
if(store.get("theme","dark")==="light")document.body.classList.add("light");paintCart()}
function toggleTheme(){const l=document.body.classList.toggle("light");store.set("theme",l?"light":"dark");toast(l?"Light theme on":"Dark theme on")}
function photoCard(p){const on=favs.includes(p.id);return `<figure data-id="${p.id}"><button class="fav ${on?"on":""}" onclick="event.stopPropagation();toggleFav(${p.id},this)" aria-label="Favourite">${on?"♥":"♡"}</button>
<img loading="lazy" src="${p.img}" alt="${esc(p.title)} — ${esc(p.cat)} photograph by LensCraft" onclick="openLB(${p.id})">
<figcaption><small>${esc(p.cat)} · ${p.year}</small><div style="font-family:Georgia,serif;font-size:20px">${esc(p.title)}</div><div style="color:#d8d2c4;font-size:14px">${esc(p.loc)} · ♥ ${p.likes.toLocaleString()}</div></figcaption></figure>`}
function toggleFav(id,btn){if(favs.includes(id)){favs=favs.filter(f=>f!==id);toast("Removed from favourites")}else{favs.push(id);toast("Saved to your favourites ♥")}saveFavs();
$$("figure[data-id='"+id+"'] .fav").forEach(b=>{b.classList.toggle("on",favs.includes(id));b.textContent=favs.includes(id)?"♥":"♡"})}
let lbList=[],lbIdx=0;
function openLB(id){lbList=window._visible&&window._visible.length?window._visible:PHOTOS;lbIdx=Math.max(0,lbList.findIndex(p=>p.id===id));paintLB();$("#lightbox").classList.add("open")}
function paintLB(){const p=lbList[lbIdx];$("#lightbox").innerHTML=`<img src="${p.img}" alt="${esc(p.title)}">
<div class="lbbar"><button onclick="stepLB(-1)">← Prev</button><span><b style="font-family:Georgia,serif;font-size:20px">${esc(p.title)}</b> · ${esc(p.loc)} · ${p.year}<br><small style="color:#c9a45c">${esc(p.exif)}</small></span>
<button onclick="stepLB(1)">Next →</button><button onclick="toggleFav(${p.id})">${favs.includes(p.id)?"♥ Saved":"♡ Favourite"}</button>
<button onclick="addPrint(${p.id})">Order print · ${money(p.price)}</button><button onclick="closeLB()">✕ Close</button></div>`}
function stepLB(d){lbIdx=(lbIdx+d+lbList.length)%lbList.length;paintLB()}
function closeLB(){$("#lightbox").classList.remove("open")}
document.addEventListener("keydown",e=>{if(!$("#lightbox")||!$("#lightbox").classList.contains("open"))return;if(e.key==="Escape")closeLB();if(e.key==="ArrowRight")stepLB(1);if(e.key==="ArrowLeft")stepLB(-1)});
function addPrint(id,size="12×18 in"){const p=PHOTOS.find(x=>x.id===id);const mult={"8×12 in":0.7,"12×18 in":1,"16×24 in":1.6,"24×36 in":2.4}[size]||1;
const key=id+"|"+size;const ex=cart.find(c=>c.key===key);if(ex)ex.qty++;else cart.push({key,id,title:p.title,img:p.img,size,price:Math.round(p.price*mult/10)*10,qty:1});
saveCart();toast(`Added “${p.title}” print (${size}) to cart`)}
function fieldErr(id,msg){const e=$("#err-"+id);if(e){e.textContent=msg;e.style.display=msg?"block":"none"}return !msg}
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
/* ---------- pages ---------- */
function pageHome(){window._visible=PHOTOS.slice(0,9);
$("#app").innerHTML=`<div class="hero"><img class="bg" src="images/1024993.jpg" alt="Couple celebrating their wedding by the sea at Cox's Bazar">
<div class="wrap in"><div class="eyebrow">LensCraft Studio · Dhaka</div><h1>Honest light.<br>Real moments.</h1>
<p class="lead">Weddings, portraits and brand photography across Bangladesh — plus fine-art prints of our favourite frames, ready for your wall.</p>
<p style="margin-top:26px"><a class="btn" href="gallery.html">View the gallery</a> <a class="btn ghost" href="book.html" style="color:#fff;border-color:#888">Book a session</a></p>
<div class="stats"><div><b>12+</b><span>years behind the lens</span></div><div><b>480+</b><span>weddings & sessions</span></div><div><b>41</b><span>frames in the gallery</span></div><div><b>4.9★</b><span>from 312 client reviews</span></div></div></div></div>
<section><div class="wrap"><div class="eyebrow">Selected work</div><h2>Frames we're proud of</h2><p class="mut">Click any photograph to view it full-screen with camera details, save it to favourites, or order a print.</p>
<div class="masonry" style="margin-top:28px">${window._visible.map(photoCard).join("")}</div>
<p style="text-align:center"><a class="btn ghost" href="gallery.html">See all 41 photographs →</a></p></div></section>
<section class="alt"><div class="wrap"><div class="eyebrow">Collections</div><h2>Browse by story</h2>
<div class="grid g4" style="margin-top:28px">${CATS.slice(1).concat(["Commercial"]).slice(0,4).map(c=>{const p=PHOTOS.find(x=>x.cat===c);const n=PHOTOS.filter(x=>x.cat===c).length;
return `<a class="card" href="collection.html?c=${encodeURIComponent(c)}"><img class="thumb" src="${p.img}" alt="${esc(c)} collection cover"><div class="pad"><h3>${esc(c)}</h3><p class="mut">${n} photographs</p></div></a>`}).join("")}</div></div></section>
<section><div class="wrap"><div class="eyebrow">Packages</div><h2>Simple, honest pricing</h2>
<div class="grid g4" style="margin-top:28px">${PACKAGES.map((k,i)=>`<div class="card"><img class="thumb" src="${k.img}" alt="${esc(k.name)}"><div class="pad"><h3>${esc(k.name)}</h3>
<div class="price">${money(k.price)}<small style="font-size:15px;color:var(--mut)"> / ${k.unit}</small></div><p class="mut">${esc(k.desc)}</p>
<a class="btn small" href="book.html?pkg=${i}">Book this package</a></div></div>`).join("")}</div></div></section>
<section class="alt"><div class="wrap"><div class="eyebrow">Kind words</div><h2>Clients, in their words</h2>
<div class="grid g3" style="margin-top:28px">${TESTIMONIALS.map(t=>`<div class="card"><div class="pad"><div class="stars">${"★".repeat(t.stars)}</div>
<p class="quote">“${esc(t.text)}”</p><div style="display:flex;gap:14px;align-items:center"><img class="avatar" src="${t.img}" alt="${esc(t.name)}"><div><b>${esc(t.name)}</b><br><span class="mut">${esc(t.role)}</span></div></div></div></div>`).join("")}</div></div></section>
<section><div class="wrap" style="text-align:center"><h2>Your date might be free.</h2><p class="mut">Tell us about your wedding, portrait or brand shoot — we reply within one working day.</p>
<p><a class="btn" href="book.html">Check availability</a></p></div></section>`}
function galleryUI(el,preset){let cat=preset||"All";
el.innerHTML=`<div class="chips" id="chips">${CATS.map(c=>`<button class="chip ${c===cat?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
<div class="toolbar"><input type="search" id="q" placeholder="Search title or place…">
<select id="sort"><option value="likes">Most loved</option><option value="new">Newest first</option><option value="old">Oldest first</option><option value="priceAsc">Print price: low to high</option><option value="priceDesc">Print price: high to low</option><option value="title">Title A–Z</option></select>
<span class="mut" id="count"></span></div><div class="masonry" id="grid"></div>`;
function paint(){const q=$("#q").value.toLowerCase(),s=$("#sort").value;
let list=PHOTOS.filter(p=>(cat==="All"||p.cat===cat)&&(p.title+" "+p.loc+" "+p.cat).toLowerCase().includes(q));
list.sort((a,b)=>s==="likes"?b.likes-a.likes:s==="new"?b.year-a.year||b.likes-a.likes:s==="old"?a.year-b.year:s==="priceAsc"?a.price-b.price:s==="priceDesc"?b.price-a.price:a.title.localeCompare(b.title));
window._visible=list;$("#count").textContent=list.length+" photograph"+(list.length===1?"":"s");
$("#grid").innerHTML=list.length?list.map(photoCard).join(""):`<div class="empty">No photographs match. Try another search or category.</div>`}
$$("#chips .chip").forEach(b=>b.onclick=()=>{cat=b.dataset.c;$$("#chips .chip").forEach(x=>x.classList.toggle("on",x===b));paint()});
$("#q").oninput=paint;$("#sort").onchange=paint;paint()}
function pageGallery(){$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">Gallery</div><h1 style="font-size:52px">The gallery</h1>
<p class="mut" style="max-width:640px">Forty-one frames from twelve years of weddings, portraits, journeys and brand work across Bangladesh. Every photograph is available as a fine-art print.</p><div id="gal" style="margin-top:26px"></div></div><section></section>`;
galleryUI($("#gal"))}
function pageCollections(){$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">Collections</div><h1 style="font-size:52px">Collections</h1>
<p class="mut">Five bodies of work, each with its own mood. Open a collection to explore it in full.</p>
<div class="grid g3" style="margin:34px 0 70px">${CATS.slice(1).map(c=>{const ps=PHOTOS.filter(x=>x.cat===c);const p=ps[0];
return `<a class="card" href="collection.html?c=${encodeURIComponent(c)}"><img class="thumb" style="height:280px" src="${p.img}" alt="${esc(c)} collection">
<div class="pad"><h3>${esc(c)}</h3><p class="mut">${ps.length} photographs · ${Math.min(...ps.map(x=>x.year))}–${Math.max(...ps.map(x=>x.year))}</p><span class="badge">Open collection →</span></div></a>`}).join("")}</div></div>`}
function pageCollection(){const c=new URLSearchParams(location.search).get("c")||"Portraits";
$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">Collection</div><h1 style="font-size:52px">${esc(c)}</h1>
<p class="mut"><a href="collections.html">← All collections</a></p><div id="gal" style="margin-top:20px"></div></div><section></section>`;
galleryUI($("#gal"),CATS.includes(c)?c:"All")}
function pagePackages(){$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">Packages</div><h1 style="font-size:52px">Packages & pricing</h1>
<p class="mut" style="max-width:640px">No hidden costs. A 30% advance confirms your date; the balance is due when your gallery is delivered.</p>
<div class="grid g2" style="margin:34px 0 70px">${PACKAGES.map((k,i)=>`<div class="card"><img class="thumb" style="height:260px" src="${k.img}" alt="${esc(k.name)}">
<div class="pad"><h3 style="font-size:24px">${esc(k.name)}</h3><div class="price">${money(k.price)}<small style="font-size:15px;color:var(--mut)"> / ${k.unit}</small></div>
<p class="mut">${esc(k.desc)}</p><ul class="tick">${k.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
<a class="btn" href="book.html?pkg=${i}">Book ${esc(k.name)}</a></div></div>`).join("")}</div></div>`}
function pageBook(){const pkg=new URLSearchParams(location.search).get("pkg");const u=user();
$("#app").innerHTML=`<div class="wrap pagehead"><div class="form"><div class="eyebrow">Booking</div><h1 style="font-size:46px">Book a session</h1>
<p class="mut">Tell us the essentials. We confirm availability within one working day — no payment needed yet.</p>
<form id="bookform" novalidate style="margin:28px 0 70px">
<div class="field"><label>Your name</label><input id="b-name" value="${u?esc(u.name):""}" placeholder="Full name"><div class="err" id="err-b-name"></div></div>
<div class="field"><label>Email</label><input id="b-email" type="email" value="${u?esc(u.email):""}" placeholder="you@example.com"><div class="err" id="err-b-email"></div></div>
<div class="field"><label>Phone</label><input id="b-phone" placeholder="+880 1XXX-XXXXXX"><div class="err" id="err-b-phone"></div></div>
<div class="field"><label>Package</label><select id="b-pkg">${PACKAGES.map((k,i)=>`<option value="${i}" ${String(i)===pkg?"selected":""}>${esc(k.name)} — ${money(k.price)}</option>`).join("")}<option value="custom">Something else / custom</option></select></div>
<div class="field"><label>Preferred date</label><input id="b-date" type="date"><div class="err" id="err-b-date"></div><div id="avail" style="margin-top:8px"></div></div>
<div class="field"><label>Location / venue</label><input id="b-loc" placeholder="e.g. Cox's Bazar, or our Dhanmondi studio"></div>
<div class="field"><label>Tell us about it</label><textarea id="b-notes" rows="4" placeholder="Guest count, timings, ideas you love…"></textarea></div>
<button class="btn" style="width:100%">Request this date</button></form></div></div>`;
const taken=store.get("bookings",[]).map(b=>b.date);
$("#b-date").onchange=e=>{const d=e.target.value;if(!d)return;const busy=taken.includes(d);
$("#avail").innerHTML=busy?`<span class="badge" style="color:var(--bad)">That date is already requested — pick another or ask us about a second team.</span>`
:`<span class="badge" style="color:var(--ok)">✓ That date looks open — send the request to hold it.</span>`};
$("#bookform").onsubmit=e=>{e.preventDefault();let ok=true;
ok=fieldErr("b-name",$("#b-name").value.trim().length>=2?"":"Please enter your name")&&ok;
ok=fieldErr("b-email",validEmail($("#b-email").value)?"":"Enter a valid email")&&ok;
ok=fieldErr("b-phone",$("#b-phone").value.replace(/\D/g,"").length>=10?"":"Enter a valid phone number")&&ok;
const d=$("#b-date").value;ok=fieldErr("b-date",!d?"Choose a date":new Date(d)<new Date(new Date().toDateString())?"Date must be in the future":"")&&ok;
if(!ok){toast("Please fix the highlighted fields");return}
const pv=$("#b-pkg").value;const bookings=store.get("bookings",[]);
const ref="LC-"+Math.random().toString(36).slice(2,8).toUpperCase();
bookings.unshift({ref,name:$("#b-name").value.trim(),email:$("#b-email").value.trim(),phone:$("#b-phone").value.trim(),
pkg:pv==="custom"?"Custom request":PACKAGES[pv].name,price:pv==="custom"?null:PACKAGES[pv].price,date:d,loc:$("#b-loc").value.trim(),notes:$("#b-notes").value.trim(),status:"Requested",at:Date.now()});
store.set("bookings",bookings);
$("#app").innerHTML=`<div class="wrap" style="padding:90px 20px;text-align:center"><div style="font-size:56px">📸</div><h1 style="font-size:44px">Request received!</h1>
<p class="mut">Booking reference <b style="color:var(--gold2)">${ref}</b> — we'll email you within one working day to confirm <b>${esc(d)}</b>.</p>
<p><a class="btn" href="dashboard.html">View in my dashboard</a> <a class="btn ghost" href="gallery.html">Back to gallery</a></p></div>`;toast("Booking request sent ✓")}}
function pagePrints(){window._visible=PHOTOS;
$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">Print store</div><h1 style="font-size:52px">Fine-art prints</h1>
<p class="mut" style="max-width:660px">Museum-grade matte paper, printed in Dhaka and delivered anywhere in Bangladesh in 3–5 days. Choose a size on any frame.</p>
<div class="toolbar"><input type="search" id="q" placeholder="Search prints…"><select id="sort"><option value="likes">Most loved</option><option value="priceAsc">Price: low to high</option><option value="priceDesc">Price: high to low</option></select><span class="mut" id="count"></span></div>
<div class="grid g4" id="grid" style="margin-bottom:70px"></div></div>`;
function paint(){const q=$("#q").value.toLowerCase(),s=$("#sort").value;
let list=PHOTOS.filter(p=>(p.title+" "+p.loc+" "+p.cat).toLowerCase().includes(q));
list.sort((a,b)=>s==="likes"?b.likes-a.likes:s==="priceAsc"?a.price-b.price:b.price-a.price);window._visible=list;
$("#count").textContent=list.length+" prints";
$("#grid").innerHTML=list.length?list.map(p=>`<div class="card"><img class="thumb" loading="lazy" src="${p.img}" alt="${esc(p.title)} print" onclick="openLB(${p.id})" style="cursor:pointer">
<div class="pad"><small class="mut">${esc(p.cat)} · ${esc(p.loc)}</small><h3>${esc(p.title)}</h3><div class="price" style="font-size:24px">${money(p.price)}</div>
<div style="display:flex;gap:8px;margin-top:10px"><select id="size-${p.id}" style="padding:8px"><option>8×12 in</option><option selected>12×18 in</option><option>16×24 in</option><option>24×36 in</option></select>
<button class="btn small" onclick="addPrint(${p.id},document.getElementById('size-${p.id}').value)">Add to cart</button></div></div></div>`).join("")
:`<div class="empty">No prints match that search.</div>`}
$("#q").oninput=paint;$("#sort").onchange=paint;paint()}
function pageCart(){const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),ship=cart.length?(sub>=10000?0:250):0;
$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">Cart</div><h1 style="font-size:52px">Your cart</h1>
${cart.length?`<div style="overflow-x:auto;margin:26px 0"><table><tr><th>Print</th><th>Size</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr>
${cart.map((c,i)=>`<tr><td><div style="display:flex;gap:14px;align-items:center"><img src="${c.img}" alt="" style="width:76px;height:56px;object-fit:cover;border-radius:8px"><b>${esc(c.title)}</b></div></td>
<td>${esc(c.size)}</td><td>${money(c.price)}</td><td><button class="iconbtn" onclick="qty(${i},-1)">−</button> ${c.qty} <button class="iconbtn" onclick="qty(${i},1)">+</button></td>
<td>${money(c.price*c.qty)}</td><td><button class="iconbtn" onclick="qty(${i},-999)">Remove</button></td></tr>`).join("")}</table></div>
<div class="card" style="max-width:460px;margin-left:auto"><div class="pad">
<div style="display:flex;justify-content:space-between"><span class="mut">Subtotal</span><b>${money(sub)}</b></div>
<div style="display:flex;justify-content:space-between;margin:8px 0"><span class="mut">Delivery ${ship===0?"(free over ৳10,000)":""}</span><b>${ship?money(ship):"Free"}</b></div>
<div style="display:flex;justify-content:space-between;font-size:20px;border-top:1px solid var(--line);padding-top:12px"><span>Total</span><b style="color:var(--gold2)">${money(sub+ship)}</b></div>
<div class="field" style="margin-top:18px"><label>Delivery name</label><input id="c-name" placeholder="Full name"><div class="err" id="err-c-name"></div></div>
<div class="field"><label>Delivery address</label><input id="c-addr" placeholder="House, road, area, city"><div class="err" id="err-c-addr"></div></div>
<div class="field"><label>Payment</label><select id="c-pay"><option>Cash on delivery</option><option>bKash</option><option>Bank transfer</option><option>Card on delivery</option></select></div>
<button class="btn" style="width:100%" onclick="checkout()">Place order</button></div></div><div style="height:70px"></div>`
:`<div class="empty"><div style="font-size:52px">🖼️</div><p>Your cart is empty.</p><a class="btn" href="prints.html">Browse prints</a></div>`}</div>`}
function qty(i,d){cart[i].qty+=d;if(cart[i].qty<1)cart.splice(i,1);saveCart();pageCart()}
function checkout(){let ok=true;ok=fieldErr("c-name",$("#c-name").value.trim().length>=2?"":"Enter the delivery name")&&ok;
ok=fieldErr("c-addr",$("#c-addr").value.trim().length>=8?"":"Enter a full delivery address")&&ok;if(!ok)return;
const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),ship=sub>=10000?0:250;
const orders=store.get("orders",[]);const ref="LCP-"+Math.random().toString(36).slice(2,8).toUpperCase();
orders.unshift({ref,items:cart,total:sub+ship,name:$("#c-name").value.trim(),addr:$("#c-addr").value.trim(),pay:$("#c-pay").value,status:"Confirmed",at:Date.now()});
store.set("orders",orders);cart=[];saveCart();
$("#app").innerHTML=`<div class="wrap" style="padding:90px 20px;text-align:center"><div style="font-size:56px">🎉</div><h1 style="font-size:44px">Order confirmed!</h1>
<p class="mut">Order <b style="color:var(--gold2)">${ref}</b> · ${money(sub+ship)} · arriving in 3–5 days.</p>
<p><a class="btn" href="dashboard.html">Track in dashboard</a> <a class="btn ghost" href="prints.html">Keep browsing</a></p></div>`;toast("Order placed ✓")}
function pageAbout(){$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">About</div><h1 style="font-size:52px">The studio behind the lens</h1>
<div class="grid g2" style="margin:34px 0;align-items:center"><img src="images/2873476.jpg" alt="LensCraft photographer at work with a camera" style="border-radius:16px;height:420px;width:100%;object-fit:cover">
<div><h2>Twelve years, one rule: no fake moments.</h2><p class="mut">LensCraft began in 2013 with a borrowed camera and a stubborn belief — the best photographs happen between the poses. Since then we've photographed more than 480 weddings, portraits and brand stories from Dhaka to Saint Martin.</p>
<p class="mut">Our small team of four photographers and two editors works from a daylight studio in Dhanmondi. We shoot quietly, edit honestly, and deliver galleries families actually print.</p>
<ul class="tick"><li>480+ weddings & sessions delivered</li><li>Featured in three national wedding showcases</li><li>Same-week highlight galleries</li><li>Fine-art printing in-house</li></ul>
<a class="btn" href="book.html">Work with us</a></div></div>
<div class="grid g4" style="margin-bottom:70px">${[["1264210","The studio"],["90946","Tools of the trade"],["1207918","On location"],["821735","Editing suite"]].map(x=>`<div class="card"><img class="thumb" src="images/${x[0]}.jpg" alt="${x[1]}"><div class="pad"><h3>${x[1]}</h3></div></div>`).join("")}</div></div>`}
function pageContact(){$("#app").innerHTML=`<div class="wrap pagehead"><div class="form"><div class="eyebrow">Contact</div><h1 style="font-size:46px">Say hello</h1>
<p class="mut">House 12, Road 5, Dhanmondi, Dhaka 1205 · +880 1700-000000 · hello@lenscraft.example<br>Studio hours: Sat–Thu, 10am–8pm.</p>
<form id="cform" novalidate style="margin:26px 0 70px">
<div class="field"><label>Your name</label><input id="m-name"><div class="err" id="err-m-name"></div></div>
<div class="field"><label>Email</label><input id="m-email" type="email"><div class="err" id="err-m-email"></div></div>
<div class="field"><label>Subject</label><select id="m-sub"><option>Wedding enquiry</option><option>Portrait session</option><option>Brand / commercial</option><option>Print order</option><option>Something else</option></select></div>
<div class="field"><label>Message</label><textarea id="m-msg" rows="5"></textarea><div class="err" id="err-m-msg"></div></div>
<button class="btn" style="width:100%">Send message</button></form></div></div>`;
$("#cform").onsubmit=e=>{e.preventDefault();let ok=true;
ok=fieldErr("m-name",$("#m-name").value.trim().length>=2?"":"Please enter your name")&&ok;
ok=fieldErr("m-email",validEmail($("#m-email").value)?"":"Enter a valid email")&&ok;
ok=fieldErr("m-msg",$("#m-msg").value.trim().length>=10?"":"Tell us a little more (10+ characters)")&&ok;if(!ok)return;
const msgs=store.get("messages",[]);msgs.unshift({name:$("#m-name").value.trim(),email:$("#m-email").value.trim(),sub:$("#m-sub").value,msg:$("#m-msg").value.trim(),at:Date.now()});store.set("messages",msgs);
e.target.reset();toast("Message sent — we reply within one working day ✓")}}
function pageFaq(){$("#app").innerHTML=`<div class="wrap pagehead" style="max-width:820px"><div class="eyebrow">FAQ</div><h1 style="font-size:52px">Questions, answered</h1>
<div style="margin:30px 0 70px">${FAQS.map(f=>`<details><summary>${esc(f[0])}</summary><p class="mut">${esc(f[1])}</p></details>`).join("")}
<p class="mut">Still curious? <a href="contact.html" style="color:var(--gold2)">Message the studio →</a></p></div></div>`}
function authForm(mode){const u=user();if(u&&mode!=="forgot"){$("#app").innerHTML=`<div class="wrap" style="padding:90px 20px;text-align:center"><h1 style="font-size:42px">You're signed in, ${esc(u.name.split(" ")[0])}.</h1><p><a class="btn" href="dashboard.html">Go to dashboard</a></p></div>`;return}
const titles={login:"Welcome back",signup:"Create your account",forgot:"Reset your password"};
$("#app").innerHTML=`<div class="wrap pagehead"><div class="form"><div class="eyebrow">LensCraft account</div><h1 style="font-size:44px">${titles[mode]}</h1>
<p class="mut">${mode==="signup"?"Save favourites, track bookings and print orders in one place.":mode==="forgot"?"Enter your account email and choose a new password.":"Sign in to see your bookings, orders and favourites."}</p>
<form id="aform" novalidate style="margin:26px 0 70px">
${mode==="signup"?`<div class="field"><label>Full name</label><input id="a-name"><div class="err" id="err-a-name"></div></div>`:""}
<div class="field"><label>Email</label><input id="a-email" type="email"><div class="err" id="err-a-email"></div></div>
<div class="field"><label>${mode==="forgot"?"New password":"Password"}</label><input id="a-pass" type="password"><div class="err" id="err-a-pass"></div></div>
<button class="btn" style="width:100%">${mode==="signup"?"Create account":mode==="forgot"?"Set new password":"Sign in"}</button>
<p class="mut" style="text-align:center;margin-top:18px">${mode==="login"?`New here? <a href="signup.html" style="color:var(--gold2)">Create an account</a> · <a href="forgot.html" style="color:var(--gold2)">Forgot password?</a>`
:mode==="signup"?`Already have an account? <a href="login.html" style="color:var(--gold2)">Sign in</a>`
:`Remembered it? <a href="login.html" style="color:var(--gold2)">Sign in</a>`}</p></form></div></div>`;
$("#aform").onsubmit=e=>{e.preventDefault();let ok=true;const email=$("#a-email").value.trim().toLowerCase(),pass=$("#a-pass").value;
if(mode==="signup")ok=fieldErr("a-name",$("#a-name").value.trim().length>=2?"":"Enter your name")&&ok;
ok=fieldErr("a-email",validEmail(email)?"":"Enter a valid email")&&ok;
ok=fieldErr("a-pass",pass.length>=6?"":"Password needs at least 6 characters")&&ok;if(!ok)return;
const users=store.get("users",{});
if(mode==="signup"){if(users[email]){fieldErr("a-email","An account with this email already exists — sign in instead");return}
const salt=Math.random().toString(36).slice(2);users[email]={name:$("#a-name").value.trim(),salt,hash:hash(pass,salt)};store.set("users",users);
store.set("session",{name:users[email].name,email});toast("Account created — welcome to LensCraft 🎉");location.href="dashboard.html"}
else if(mode==="login"){const rec=users[email];if(!rec||rec.hash!==hash(pass,rec.salt)){fieldErr("a-pass","Email or password doesn't match our records");return}
store.set("session",{name:rec.name,email});toast("Welcome back, "+rec.name.split(" ")[0]+" ✓");location.href="dashboard.html"}
else{const rec=users[email];if(!rec){fieldErr("a-email","No account found for that email");return}
rec.salt=Math.random().toString(36).slice(2);rec.hash=hash(pass,rec.salt);users[email]=rec;store.set("users",users);
toast("Password updated — sign in with your new password ✓");location.href="login.html"}}}
function pageDashboard(){const u=user();if(!u){location.href="login.html";return}
const bookings=store.get("bookings",[]),orders=store.get("orders",[]),favPhotos=PHOTOS.filter(p=>favs.includes(p.id));window._visible=favPhotos;
$("#app").innerHTML=`<div class="wrap pagehead"><div class="eyebrow">My LensCraft</div><h1 style="font-size:48px">Hello, ${esc(u.name.split(" ")[0])}</h1>
<p class="mut">${esc(u.email)} · <a href="#" onclick="logout();return false" style="color:var(--gold2)">Sign out</a></p>
<div class="kpi" style="margin:28px 0">
<div class="card"><b>${bookings.length}</b><span class="mut">Session requests</span></div>
<div class="card"><b>${orders.length}</b><span class="mut">Print orders</span></div>
<div class="card"><b>${favPhotos.length}</b><span class="mut">Favourite frames</span></div>
<div class="card"><b>${money(orders.reduce((a,o)=>a+o.total,0))}</b><span class="mut">Prints ordered</span></div></div>
<h2 style="margin-top:40px">My session requests</h2>
${bookings.length?`<div style="overflow-x:auto"><table><tr><th>Ref</th><th>Package</th><th>Date</th><th>Location</th><th>Status</th><th></th></tr>
${bookings.map((b,i)=>`<tr><td><b>${esc(b.ref)}</b></td><td>${esc(b.pkg)}${b.price?" · "+money(b.price):""}</td><td>${esc(b.date)}</td><td>${esc(b.loc||"—")}</td>
<td><span class="badge">${esc(b.status)}</span></td><td>${b.status==="Requested"?`<button class="iconbtn" onclick="cancelBooking(${i})">Cancel</button>`:""}</td></tr>`).join("")}</table></div>`
:`<p class="mut">No sessions yet. <a href="book.html" style="color:var(--gold2)">Book your first →</a></p>`}
<h2 style="margin-top:44px">My print orders</h2>
${orders.length?`<div style="overflow-x:auto"><table><tr><th>Ref</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr>
${orders.map(o=>`<tr><td><b>${esc(o.ref)}</b></td><td>${o.items.map(c=>esc(c.title)+" ("+esc(c.size)+") ×"+c.qty).join("<br>")}</td><td>${money(o.total)}</td><td>${esc(o.pay)}</td><td><span class="badge">${esc(o.status)}</span></td></tr>`).join("")}</table></div>`
:`<p class="mut">No print orders yet. <a href="prints.html" style="color:var(--gold2)">Browse prints →</a></p>`}
<h2 style="margin-top:44px">Favourite frames</h2>
${favPhotos.length?`<div class="masonry" style="margin:20px 0 70px">${favPhotos.map(photoCard).join("")}</div>`
:`<p class="mut" style="margin-bottom:70px">Tap the ♡ on any photograph to save it here. <a href="gallery.html" style="color:var(--gold2)">Open the gallery →</a></p>`}</div>`}
function cancelBooking(i){const b=store.get("bookings",[]);b[i].status="Cancelled";store.set("bookings",b);toast("Booking "+b[i].ref+" cancelled");pageDashboard()}
function logout(){localStorage.removeItem("lc_session");toast("Signed out — see you soon");location.href="index.html"}
const PAGES={"index.html":pageHome,"gallery.html":pageGallery,"collections.html":pageCollections,"collection.html":pageCollection,
"packages.html":pagePackages,"book.html":pageBook,"prints.html":pagePrints,"cart.html":pageCart,"about.html":pageAbout,
"contact.html":pageContact,"faq.html":pageFaq,"login.html":()=>authForm("login"),"signup.html":()=>authForm("signup"),
"forgot.html":()=>authForm("forgot"),"dashboard.html":pageDashboard};
document.addEventListener("DOMContentLoaded",()=>{const page=location.pathname.split("/").pop()||"index.html";header(page);(PAGES[page]||pageHome)()});
