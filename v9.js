(function(){
var q=function(s){return document.querySelector(s)};
var t=q('.x-tools'),n=q('.nav-container'); if(t) n.insertBefore(t,q('.cv-button'));
var grid=q('.projects-grid'),btn=q('#more-projects'),open=false;
[].slice.call(grid.children,6).forEach(function(c){c.classList.add('x-extra')});
function sync(){var all=q('.filters [data-f="all"]').getAttribute('aria-pressed')==='true';
grid.classList.toggle('x-limit',all&&!open);btn.hidden=!all||open}
btn.addEventListener('click',function(){open=true;sync();[].forEach.call(grid.children,function(c){c.classList.add('reveal-visible')})});
q('.filters').addEventListener('click',function(){setTimeout(sync)});sync();
var box=q('#calc-groups');
[].slice.call(box.querySelectorAll('h4'),1).forEach(function(h){var w=h.nextElementSibling,d=document.createElement('details'),s=document.createElement('summary');d.className='x-group';box.insertBefore(d,h);s.appendChild(h);d.appendChild(s);d.appendChild(w)});
})();
