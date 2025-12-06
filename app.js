/*Autopartes Mitsubishi*/

/* configuracion*/
const MODELS = [
    { id: 'Lancer', code: 'LAN' },
    { id: 'Mirage', code: 'MIR' },
    { id: 'Outlander', code: 'OUT' },
    { id: 'ASX', code: 'ASX' },
    { id: 'Eclipse Cross', code: 'ECL' }
  ];
  
  const EXAMPLES = {
    motor: ["Filtro de aire","Filtro de aceite","Bujía Iridium","Bomba de agua","Radiador","Termostato","Correa de distribución","Inyectores","Alternador","Sensor MAF"],
    frenos: ["Pastillas freno Del.","Pastillas freno Tras.","Disco freno Del.","Disco freno Tras.","Caliper delantero","Caliper trasero","Cilindro maestro","Sensor ABS","Latiguillo de freno","Kit frenos"],
    suspension: ["Amortiguador Del.","Amortiguador Tras.","Muelles delanteros","Muelles traseros","Barra estabilizadora","Bujes","Brazo de control","Rótula","Top mount","Silentblock"],
    transmision: ["Kit embrague","Disco embrague","Plato presión","Rodamiento empuje","Caja cambios (reacond.)","Palanca de cambio","Eje de transmisión","Junta homocinética","Convertidor de par","Fuelle homocinética"],
    electrico: ["Alternador 12V","Motor de arranque","Batería 12V","Sensor O2","Sensor TPS","ECU (unidad de control)","Bobina de encendido","Fusible box","Luz delantera","Piloto trasero"],
    aceites: ["Aceite 5W-30 4L","Aceite 10W-40 4L","Aceite sintético 4L","Aditivo limpiador","Líquido frenos DOT4","Flush motor","Aceite caja 75W-90","Aditivo inyectores","Coolant (anticongelante)","Filtro + aceite kit"]
  };
  
  // Mapeo de colores para hacer las imágenes visualmente distintas por categoría
  const CATEGORY_COLORS = {
      motor: 'e74c3c', // Rojo (potencia)
      frenos: 'f39c12', // Naranja (alerta)
      suspension: '2ecc71', // Verde (estabilidad)
      transmision: '3498db', // Azul (movimiento)
      electrico: '9b59b6', // Púrpura (energía)
      aceites: '34495e' // Gris oscuro (fluidos)
  };
  
  
  function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
  function randPrice(min,max){ return +(Math.random()*(max-min)+min).toFixed(2); }
  
  /* genera producto */
  const PRODUCTS = [];
  MODELS.forEach(model=>{
    const cats = Object.keys(EXAMPLES);
    let i = 0;
    while(i < 50){
      const cat = cats[i % cats.length];
      const nameList = EXAMPLES[cat];
      const name = nameList[i % nameList.length];
      const title = `${name} - ${model.id}`;
      const sku = `${cat.substring(0,3).toUpperCase()}-${model.code}-${String(i+1).padStart(3,'0')}`;
      const price = randPrice(150, 3500);
      const stock = randInt(2, 50);
      
      //color de la categoría y el nombre de la pieza
      const color = CATEGORY_COLORS[cat]; 
      const text = encodeURIComponent(title); // Usamos el título completo
      const img = `https://placehold.co/600x400/${color}/ffffff?text=${text}&font_size=28`; // Aumentamos tamaño de fuente
      
      PRODUCTS.push({ sku, title, model: model.id, category: cat, price, stock, img });
      i++;
    }
  });
  
  /* carrito de compra */
  const CART_KEY = 'am_cart_fixed_v2';
  let CART = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  
  function saveCart(){ localStorage.setItem(CART_KEY, JSON.stringify(CART)); updateCartSummary(); }
  function loadCart(){ CART = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); updateCartSummary(); }
  
  /* buscador - */
  const page = document.body.dataset.page || 'index';
  const qs = s => document.querySelector(s);
  const qsa = s => Array.from(document.querySelectorAll(s));
  
  /*  HAMBURGER + OFFCANVAS MENU LATERAL */
  function setupHamburger(){
    const ham = qs('#hamburger');
    const off = qs('#offcanvas');
    const closeOff = qs('#closeOff');
    if(ham && off){
      ham.addEventListener('click', ()=> off.classList.remove('hidden'));
      if(closeOff) closeOff.addEventListener('click', ()=> off.classList.add('hidden'));
      off.querySelectorAll('a').forEach(a=> a.addEventListener('click', ()=> off.classList.add('hidden')));
    }
  }
  
  /* buscador */
  function setupSearch(){
    const input = qs('#globalSearch');
    const dropdown = qs('#searchDropdown');
    if(!input || !dropdown) return;
    let to = null;
    input.addEventListener('input', e=>{
      const q = e.target.value.trim().toLowerCase();
      clearTimeout(to);
      to = setTimeout(()=> renderSuggestions(q), 200);
    });
    function renderSuggestions(q){
      dropdown.innerHTML = '';
      if(!q){ dropdown.classList.add('hidden'); return; }
      const matches = PRODUCTS.filter(p => (p.title + ' ' + p.sku + ' ' + p.model).toLowerCase().includes(q)).slice(0, 6);
      if(matches.length===0){ dropdown.classList.add('hidden'); return; }
      matches.forEach(m=>{
        const div = document.createElement('div'); 
        div.className='search-item';
        div.innerHTML = `<img src="${m.img}" alt="img"><div><div style="font-weight:700;font-size:14px">${m.title}</div><div class="muted" style="font-size:12px">${m.sku}</div></div>`;
        div.addEventListener('click', ()=> { localStorage.setItem('search_open_sku', m.sku); window.location.href = 'piezas.html'; });
        dropdown.appendChild(div);
      });
      dropdown.classList.remove('hidden');
    }
    document.addEventListener('click', (ev)=> { if(!ev.target.closest('.search-wrap')) dropdown.classList.add('hidden'); });
  }
  
  /* modelos */
  function renderModels(){
    const grid = qs('#modelsGrid');
    if(!grid) return;
    grid.innerHTML = '';
    MODELS.forEach(m=>{
      const card = document.createElement('div'); 
      card.className = 'card model-card';
      card.style.cursor = 'pointer';
      const sample = PRODUCTS.find(p => p.model === m.id);
      const img = sample ? sample.img : 'https://placehold.co/600x400?text=Mitsubishi';
      card.innerHTML = `<img src="${img}" alt="${m.id}"><div style="font-weight:800;margin-top:8px;font-size:18px">${m.id}</div><div class="muted">Ver repuestos disponibles</div>`;
      card.addEventListener('click', ()=> window.location.href = `piezas.html?model=${encodeURIComponent(m.id)}`);
      grid.appendChild(card);
    });
  }
  
  /*piezas */
  function createPieceCard(p){
    const card = document.createElement('div');
    card.className = 'pieza-card';
    card.innerHTML = `<img src="${p.img}" alt="${p.title}"><div style="font-weight:700;margin-top:8px">${p.title}</div><div class="muted">${p.model} • ${p.sku}</div><div class="price">$${p.price}</div><div class="card-actions"><button class="btn-primary btn-add" style="flex:1">Agregar</button><button class="btn-outline btn-view">Ver</button></div>`;
    const addBtn = card.querySelector('.btn-add');
    const viewBtn = card.querySelector('.btn-view');
    addBtn.addEventListener('click', (e)=> { e.stopPropagation(); addToCart(p.sku); });
    viewBtn.addEventListener('click', (e)=> { e.stopPropagation(); openProductModal(p.sku); });
    card.addEventListener('click', ()=> openProductModal(p.sku));
    return card;
  }
  function renderPiezas(){
    const grid = qs('#catalogGrid'); if(!grid) return;
    grid.innerHTML = '';
    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get('model');
    const sel = qs('#modelFilter');
    if(modelParam && sel) sel.value = modelParam;
    let list = PRODUCTS.slice();
    const filterVal = sel ? sel.value : (modelParam || 'all');
    if(filterVal !== 'all') list = list.filter(p => p.model === filterVal);
    list.forEach(p => grid.appendChild(createPieceCard(p)));
    const info = qs('#resultsInfo'); if(info) info.textContent = `${list.length} productos encontrados`;
  }
  
  /*  MODAL ventana 2  */
  const MODAL = qs('#productModal');
  function openProductModal(sku){
    const p = PRODUCTS.find(x=>x.sku === sku); if(!p || !MODAL) return;
    qs('#modalImg').src = p.img; qs('#modalName').textContent = p.title; qs('#modalDesc').textContent = `SKU: ${p.sku} \n Categoría: ${p.category} \n Modelo compatible: ${p.model}`; qs('#modalPrice').textContent = `$${p.price}`;
    const btn = qs('#modalAdd'); const newBtn = btn.cloneNode(true); btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', ()=> { addToCart(p.sku); closeProductModal(); });
    MODAL.classList.remove('hidden');
  }
  function closeProductModal(){ if(MODAL) MODAL.classList.add('hidden'); }
  if(qs('#closeModal')) qs('#closeModal').addEventListener('click', closeProductModal);
  if(MODAL) MODAL.addEventListener('click', (e)=> { if(e.target === MODAL) closeProductModal(); });
  
  /*funcion de carrito logica - */
  function addToCart(sku){
    const p = PRODUCTS.find(x=>x.sku===sku); if(!p) return;
    const item = CART.find(i=>i.sku===sku);
    if(item){ item.qty++; } else { CART.push({ sku: p.sku, title: p.title, price: p.price, qty: 1, img: p.img, model: p.model }); }
    saveCart(); showToast(`Agregado: ${p.title}`);
  }
  function removeFromCart(sku){ CART = CART.filter(i=>i.sku!==sku); saveCart(); if(page === 'carrito' || page === 'factura') renderCartPage(); }
  function changeQty(sku, delta){
    const item = CART.find(i=>i.sku===sku); if(!item) return;
    const next = item.qty + delta;
    if(next < 1){ if(confirm('¿Eliminar producto?')) removeFromCart(sku); } else { item.qty = next; saveCart(); if(page === 'carrito' || page === 'factura') renderCartPage(); }
  }
  function showToast(msg){
    const div = document.createElement('div'); div.className = 'toast'; div.textContent = msg; document.body.appendChild(div); setTimeout(()=> div.remove(), 2500);
  }
  function updateCartSummary(){
    const count = CART.reduce((acc, item) => acc + item.qty, 0); qsa('#cartBadge').forEach(el => el.textContent = count);
    if(page === 'carrito' || page === 'factura'){
      const sub = CART.reduce((acc, item) => acc + (item.price * item.qty), 0);
      const tax = sub * 0.16; const total = sub + tax;
      if(qs('#cartSubtotal')) qs('#cartSubtotal').textContent = `$${sub.toFixed(2)}`;
      if(qs('#cartTax')) qs('#cartTax').textContent = `$${tax.toFixed(2)}`;
      if(qs('#cartTotal')) qs('#cartTotal').textContent = `$${total.toFixed(2)}`;
    }
  }
  function renderCartPage(){
    const container = qs('#cartList'); if(!container) return;
    container.innerHTML = '';
    if(CART.length === 0){ container.innerHTML = '<div style="padding:20px">El carrito está vacío. <a href="piezas.html">Ir al catálogo</a></div>'; return; }
    CART.forEach(it => {
      const row = document.createElement('div'); row.className = 'card';
      row.innerHTML = `<img src="${it.img}" style="width:100px;height:80px;object-fit:cover;border-radius:6px"><div style="flex:1; padding: 0 12px;"><div style="font-weight:700">${it.title}</div><div class="muted">${it.sku}</div><div style="margin-top:6px; color:var(--blue)">$${it.price}</div></div><div style="display:flex;align-items:center;gap:10px"><button class="btn-outline" onclick="changeQty('${it.sku}', -1)">-</button><span style="font-weight:bold;width:20px;text-align:center">${it.qty}</span><button class="btn-outline" onclick="changeQty('${it.sku}', 1)">+</button></div><div style="margin-left:12px"><button class="btn-outline" style="border-color:#e74c3c;color:#e74c3c" onclick="removeFromCart('${it.sku}')">✕</button></div>`;
      container.appendChild(row);
    });
    updateCartSummary();
  }
  
  /*  FACTURA PDF (Versión Robusta)  */
  function generateInvoice(){
    if(CART.length === 0) return alert('El carrito está vacío, agrega productos primero.');
    if (!window.jspdf || !window.jspdf.jsPDF) {
       return alert('Error: La librería de PDF no se ha cargado. Verifica tu internet y recarga.');
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const fecha = new Date().toLocaleString();
    let y = 20;
  
    // Cabecera
    doc.setFontSize(18); doc.setTextColor(30, 115, 191); doc.text('FACTURA', 14, y);
    doc.setFontSize(12); doc.setTextColor(0, 0, 0); doc.text('Autopartes Mitsubishi', 14, y + 8);
    doc.setFontSize(10); doc.setTextColor(100); doc.text(`Fecha de emisión: ${fecha}`, 14, y + 16);
    doc.setDrawColor(200); doc.line(14, y + 22, 196, y + 22);
    
    y = 55;
    doc.setFont(undefined, 'bold'); doc.text('Producto / Descripción', 14, y); doc.text('Cant.', 140, y); doc.text('Total', 170, y);
    doc.setFont(undefined, 'normal'); y += 8;
  
    let subtotal = 0;
    CART.forEach(it => {
      const totalItem = it.price * it.qty;
      subtotal += totalItem;
      if(y > 270) { doc.addPage(); y = 20; }
      const title = it.title.length > 50 ? it.title.substring(0, 50) + '...' : it.title;
      doc.text(title, 14, y); doc.text(String(it.qty), 140, y); doc.text(`$${totalItem.toFixed(2)}`, 170, y);
      y += 8;
    });
  
    const tax = subtotal * 0.16; const total = subtotal + tax;
    doc.line(14, y + 5, 196, y + 5); y += 12;
    doc.setFontSize(11); doc.text(`Subtotal:`, 140, y); doc.text(`$${subtotal.toFixed(2)}`, 170, y);
    y += 6; doc.text(`IVA (16%):`, 140, y); doc.text(`$${tax.toFixed(2)}`, 170, y);
    y += 8; doc.setFontSize(14); doc.setFont(undefined, 'bold'); doc.text(`TOTAL:`, 140, y); doc.text(`$${total.toFixed(2)}`, 170, y);
  
    doc.save(`Factura_AM_${Date.now()}.pdf`);
  }
  
  /*  BOOTSTRAP prepara la app y ejecuta */
  document.addEventListener('DOMContentLoaded', ()=>{
    loadCart(); setupHamburger(); setupSearch();
    if(page === 'index'){ const mini = qs('#miniProducts'); if(mini) PRODUCTS.slice(0, 4).forEach(p => mini.appendChild(createPieceCard(p))); }
    if(page === 'modelos') renderModels();
    if(page === 'piezas'){
      const sel = qs('#modelFilter');
      if(sel){ sel.innerHTML = `<option value="all">Todos los modelos</option>` + MODELS.map(m=>`<option value="${m.id}">${m.id}</option>`).join(''); sel.addEventListener('change', renderPiezas); }
      renderPiezas();
      const openSku = localStorage.getItem('search_open_sku');
      if(openSku){ setTimeout(()=> { openProductModal(openSku); localStorage.removeItem('search_open_sku'); }, 300); }
    }
    if(page === 'carrito' || page === 'factura') renderCartPage(); 
    const btnPdf = qs('#generatePDFBtn'); if(btnPdf) btnPdf.addEventListener('click', generateInvoice);
    const btnClear = qs('#clearCartBtn'); if(btnClear) btnClear.addEventListener('click', ()=>{ if(confirm('¿Vaciar carrito?')){ CART=[]; saveCart(); renderCartPage(); }});
  });