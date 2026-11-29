(function(){
  'use strict';
  var URL = 'https://script.google.com/macros/s/AKfycbzi5j4yWk1y53HibXQxnsSc7mN-UivqlgG_SugqmqijTkWoIpDJs4at8_8Il_UaR8Ui/exec';
  var form = document.getElementById('survey');
  var st = document.getElementById('s-status');
  function $(id){ return document.getElementById(id); }
  function preview(){ return location.protocol === 'file:' || /claude/.test(location.hostname); }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    st.className = 'status';
    var name = $('s-name').value.trim(), email = $('s-email').value.trim();
    if (!name){ st.className = 'status err'; st.textContent = '请填写您的名字。Please add your name.'; $('s-name').focus(); return; }
    if (!email || !$('s-email').checkValidity()){ st.className = 'status err'; st.textContent = '请填写有效的邮箱。Please enter a valid email.'; $('s-email').focus(); return; }
    var lines = [], rated = 0;
    Array.prototype.forEach.call(form.querySelectorAll('fieldset.item'), function(f){
      var c = f.querySelector('input[type=radio]:checked');
      if (c) rated++;
      lines.push((c ? c.value : '-') + '/5  ' + f.getAttribute('data-label'));
    });
    if (!rated){ st.className = 'status err'; st.textContent = '请至少为一项打分。Please rate at least one item.'; return; }
    var facts = [['Tanks', 'f1'], ['Hand-picked and pickers', 'f2'], ['Bottling', 'f3'], ['Anything else', 'f4']];
    lines.push('');
    facts.forEach(function(x){ lines.push(x[0] + ': ' + ($(x[1]).value.trim() || '-')); });
    var top = Array.prototype.filter.call(form.querySelectorAll('fieldset.item'), function(f){ var c = f.querySelector('input:checked'); return c && Number(c.value) >= 4; })
      .map(function(f){ return f.getAttribute('data-label'); });
    var payload = {
      token: 'vantory-site-2026',
      page: location.pathname,
      name: name, email: email,
      company: "Re'em Yarra Valley",
      industry: 'Winery, restaurant and hotel',
      process: 'Interest check: ' + (top.length ? 'rated 4 or 5: ' + top.join('; ') : 'nothing rated 4 or 5'),
      notes: lines.join('\n'),
      botcheck: $('s-bot').checked ? '1' : ''
    };
    if (preview()){ st.className = 'status ok'; st.textContent = '预览模式，未发送。Preview only, nothing was sent.'; return; }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; st.textContent = '提交中... Sending...';
    fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
      .then(function(r){ return r.json(); })
      .then(function(res){
        if (!res || !res.ok) throw new Error(res && res.message ? res.message : 'not sent');
        st.className = 'status ok';
        st.textContent = '谢谢！我们已收到您的回复。Thank you, we have your answers.';
        form.querySelectorAll('input, select, textarea, button').forEach(function(el){ el.disabled = true; });
      })
      .catch(function(err){
        st.className = 'status err';
        st.textContent = '抱歉，提交失败，请稍后再试。Sorry, that did not send (' + (err && err.message ? err.message : 'no reply') + '). Please try again.';
        btn.disabled = false;
      });
  });
})();
