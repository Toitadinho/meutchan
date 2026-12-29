/* Escolha do tratamento: linha no Menu e cartão que aparece uma vez na aba Nós (js/base/tratamento.js faz a troca) */
(function () {
  const OP = [['f', 'No feminino'], ['m', 'No masculino'], ['n', 'Tanto faz']];
  window.genSet = v => { S.gen = v; save(); render(); mtGpassa(); toast(v === 'n' ? 'Beleza, fica como tá' : 'Combinado! O app já fala certo com você'); };
  const nome = document.getElementById('pfNameIn'), li = nome && nome.closest('.li');
  if (li) li.insertAdjacentHTML('afterend', `<div class="li" id="gnLi"><span style="flex:1">Me trate</span><select class="field" id="gnSel" aria-label="Como o app te trata" style="width:auto;height:40px;padding:0 10px" onchange="genSet(this.value)"><option value="" disabled>Escolher</option>${OP.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>`);
  window.gnCard = () => S.gen || !S.paired ? '' : `<div class="card col" style="gap:10px"><b>Como o app fala com você?</b><div class="row" style="gap:8px;flex-wrap:wrap">${OP.map(o => `<button class="chip" style="border:0;background:var(--soft);color:var(--pri2);padding:11px 14px;min-height:44px" onclick="genSet('${o[0]}')">${o[1]}</button>`).join('')}</div><div class="mut" style="font-size:12px">Dá pra mudar depois no Menu.</div></div>`;
  const o = window.renderExtra2; window.renderExtra2 = function () { const r = o && o.apply(this, arguments); const s = document.getElementById('gnSel'); if (s && document.activeElement !== s) s.value = S.gen || ''; return r; };
})();
