const initialProducts = [
  {id:1,name:'Short Essencial',category:'short',price:119.90,color:'Areia',image:'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80',badge:'BEST-SELLER'},
  {id:2,name:'Calça Flow',category:'calça',price:189.90,color:'Oliva',image:'https://images.unsplash.com/photo-1506629905607-d405b7a30dbf?auto=format&fit=crop&w=700&q=80',badge:'NOVO'},
  {id:3,name:'Blusa Alvorada',category:'blusa',price:139.90,color:'Névoa',image:'https://images.unsplash.com/photo-1542596594-649edbc13630?auto=format&fit=crop&w=700&q=80',badge:''},
  {id:4,name:'Top Sereno',category:'top',price:109.90,color:'Cacau',image:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=700&q=80',badge:'BEST-SELLER'},
  {id:5,name:'Short Aurora',category:'short',price:129.90,color:'Terracota',image:'https://images.unsplash.com/photo-1506629905607-d405b7a30dbf?auto=format&fit=crop&w=700&q=80',badge:'NOVO'},
  {id:6,name:'Calça Horizonte',category:'calça',price:199.90,color:'Grafite',image:'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=700&q=80',badge:''}
];
let products = JSON.parse(localStorage.getItem('auryaProducts')) || initialProducts;
let cart = [];
let isOwner = sessionStorage.getItem('auryaOwner') === 'true';
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const grid = document.querySelector('#productGrid');
const currentFilter = () => document.querySelector('.filter.active').dataset.filter;
const saveProducts = () => localStorage.setItem('auryaProducts',JSON.stringify(products));

function renderProducts(filter='todos'){
  const list = filter==='todos' ? products : products.filter(p=>p.category===filter);
  grid.innerHTML=list.map(p=>`<article class="product"><div class="product-image" style="background-image:url('${p.image}')">${p.badge?`<span class="badge">${p.badge}</span>`:''}${isOwner?`<button class="delete-product" data-id="${p.id}">EXCLUIR</button>`:''}<button class="quick-add" data-id="${p.id}" aria-label="Adicionar ${p.name}">+</button></div><div class="product-info"><div><h3>${p.name}</h3><p>${p.color}</p></div><span class="product-price">${money(p.price)}</span></div></article>`).join('');
  document.querySelectorAll('.quick-add').forEach(button=>button.addEventListener('click',()=>addToCart(Number(button.dataset.id))));
  document.querySelectorAll('.delete-product').forEach(button=>button.addEventListener('click',()=>deleteProduct(Number(button.dataset.id))));
}
function deleteProduct(id){
  const product=products.find(p=>p.id===id);
  if(!confirm(`Excluir “${product.name}” da vitrine?`)) return;
  products=products.filter(p=>p.id!==id); saveProducts(); renderProducts(currentFilter()); showToast('Mercadoria excluída da vitrine.');
}
function addToCart(id){const product=products.find(p=>p.id===id);cart.push(product);updateCart();showToast(`${product.name} entrou na sua sacola.`)}
function updateCart(){
  document.querySelector('#cartCount').textContent=cart.length;
  document.querySelector('#cartTotal').textContent=money(cart.reduce((sum,p)=>sum+p.price,0));
  const items=document.querySelector('#cartItems');
  items.innerHTML=cart.length?cart.map((p,index)=>`<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><span>${p.color}</span><p>${money(p.price)}</p></div><button class="remove-item" data-index="${index}" aria-label="Remover ${p.name}">×</button></div>`).join(''):'<p class="empty-cart">Sua sacola está esperando por você.</p>';
  document.querySelectorAll('.remove-item').forEach(btn=>btn.onclick=()=>{cart.splice(Number(btn.dataset.index),1);updateCart()});
}
function setOwnerView(){document.querySelector('#ownerAccess').hidden=isOwner;document.querySelector('#sellerForm').hidden=!isOwner;renderProducts(currentFilter())}

document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.filter.active').classList.remove('active');button.classList.add('active');renderProducts(button.dataset.filter)}));
document.querySelectorAll('.category-card').forEach(card=>card.addEventListener('click',()=>document.querySelector(`.filter[data-filter="${card.dataset.filter}"]`).click()));
document.querySelector('#showAll').onclick=()=>document.querySelector('.filter[data-filter="todos"]').click();
const cartPanel=document.querySelector('#cartPanel'),overlay=document.querySelector('#overlay');
function toggleCart(show){cartPanel.classList.toggle('show',show);overlay.classList.toggle('show',show)}
document.querySelector('#cartButton').onclick=()=>toggleCart(true);document.querySelector('#closeCart').onclick=()=>toggleCart(false);overlay.onclick=()=>toggleCart(false);
const checkout=document.querySelector('#checkoutDialog');
document.querySelector('#checkoutButton').onclick=()=>{if(!cart.length)return showToast('Adicione uma peça à sua sacola primeiro.');document.querySelector('#checkoutTotal').textContent=document.querySelector('#cartTotal').textContent;checkout.showModal()};
document.querySelector('#closeCheckout').onclick=()=>checkout.close();
document.querySelectorAll('[data-payment]').forEach(button=>button.onclick=()=>{document.querySelector('#paymentMessage').textContent=`Pagamento via ${button.dataset.payment} selecionado. Em uma loja real, você seguiria para a etapa segura de pagamento.`});
document.querySelector('#loginForm').addEventListener('submit',event=>{event.preventDefault();if(document.querySelector('#ownerPassword').value==='aurya2026'){isOwner=true;sessionStorage.setItem('auryaOwner','true');document.querySelector('#ownerPassword').value='';setOwnerView();showToast('Painel do proprietário liberado.')}else document.querySelector('#loginMessage').textContent='Senha incorreta. Tente novamente.'});
document.querySelector('#logoutButton').onclick=()=>{isOwner=false;sessionStorage.removeItem('auryaOwner');setOwnerView();showToast('Você saiu do painel do proprietário.')};
document.querySelector('#sellerForm').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.target);products.unshift({id:Date.now(),name:data.get('product'),category:data.get('category'),price:Number(data.get('price')),color:'Curadoria Aurya',image:data.get('image')||'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=700&q=80',badge:'NOVIDADE'});saveProducts();document.querySelector('.filter.active').classList.remove('active');document.querySelector('.filter[data-filter="todos"]').classList.add('active');renderProducts('todos');event.target.reset();document.querySelector('#formMessage').textContent='Mercadoria cadastrada com sucesso e publicada na vitrine.'});
document.querySelector('#newsletterForm').addEventListener('submit',e=>{e.preventDefault();e.target.reset();showToast('Você agora faz parte da comunidade Aurya!')});
document.querySelector('#menuButton').onclick=()=>document.querySelector('#mainNav').classList.toggle('open');
let toastTimer;function showToast(message){const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3000)}
renderProducts();setOwnerView();
