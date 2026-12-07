(() => {
 const params=new URLSearchParams(location.search),id=params.get('id')||'daily';const key='khayalReviews_'+id;const demo=[
 {name:'سارة',rating:5,text:'التصميم أنيق وبسيط، أعجبتني التفاصيل كثيراً. (مثال تجريبي)'},
 {name:'مريم',rating:4,text:'الموديل جميل ويبدو مناسباً للإطلالات اليومية. (مثال تجريبي)'},
 {name:'نور',rating:5,text:'أحببت فكرة التصميم واللمسة الهادئة. (مثال تجريبي)'}
 ];const host=document.getElementById('reviews-list');if(!host)return;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(){let user=[];try{user=JSON.parse(localStorage.getItem(key)||'[]')}catch{};host.innerHTML='';[...user,...demo].forEach(r=>{const card=document.createElement('article');card.className='review-card';const stars='★'.repeat(Math.max(1,Math.min(5,Number(r.rating)||5)))+'☆'.repeat(5-Math.max(1,Math.min(5,Number(r.rating)||5)));card.innerHTML=`<div class="review-card-top"><strong>${escape(r.name)}</strong><span class="review-stars" aria-label="${r.rating} من 5">${stars}</span></div><p>${escape(r.text)}</p>`;host.append(card)})}
 document.getElementById('review-form').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;const rating=form.querySelector('input[name="rating"]:checked')?.value;if(!rating)return;const review={name:form.elements.namedItem('name').value.trim(),rating:Number(rating),text:form.elements.namedItem('review').value.trim()};let list=[];try{list=JSON.parse(localStorage.getItem(key)||'[]')}catch{};list.unshift(review);localStorage.setItem(key,JSON.stringify(list));form.reset();document.getElementById('review-feedback').textContent='شكراً لمشاركتكِ! أُضيفت مراجعتكِ في هذا المتصفح للعرض التجريبي.';render()});render();
})();