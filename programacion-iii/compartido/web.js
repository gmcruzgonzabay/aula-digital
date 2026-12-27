/* Programación III. Se carga ANTES de recorrido.js, que después divide el código en líneas. */
(function () {
  'use strict'
  // Resaltado mínimo de HTML, CSS, PHP y SQL: <pre class="web">
  var T = /(<!--.*?-->|\/\/ .*)|("[^"\n]*"|'[^'\n]*')|(<\?php|\?>|<!doctype html>|<\/?[a-z][a-z0-9]*|\/?>|(?<![\wáéíóúñ])(?:echo|foreach|as|if|else|new|SELECT|FROM|WHERE)\b)|(\$\w+|\b[a-z-]+(?=: [^\n]*;)|\b\d+(?:\.\d+)?\b)/g
  function limpio (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;') }
  ;[].forEach.call(document.querySelectorAll('pre.web'), function (el) {
    var t = el.textContent, fin = 0, html = ''
    t.replace(T, function (m, c, s, k, n, pos) {
      html += limpio(t.slice(fin, pos)) + '<span class="' + (c ? 'c' : s ? 's' : k ? 'k' : 'n') + '">' + limpio(m) + '</span>'
      fin = pos + m.length
    })
    el.innerHTML = html + limpio(t.slice(fin))
  })

  // Preguntas con respuesta oculta: <button type="button" data-respuesta="PHP">Pregunta <b>?</b></button>
  ;[].forEach.call(document.querySelectorAll('[data-respuesta]'), function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation(); this.blur()
      b.lastElementChild.textContent = b.classList.toggle('visto') ? b.dataset.respuesta : '?'
    })
  })

  // Reglas CSS que se ponen y se quitan: [data-viste] con botones .guia y una .muestra (clases v0, v1…)
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  ;[].forEach.call(document.querySelectorAll('[data-viste]'), function (caja) {
    var items = caja.querySelectorAll('.guia li'), muestra = caja.querySelector('.muestra'), paso = caja.closest('.step'), reloj
    function poner (k, si) { items[k].classList.toggle('foco', si); muestra.classList.toggle('v' + k, si) }
    ;[].forEach.call(items, function (l, k) {
      l.firstElementChild.addEventListener('click', function (e) {
        e.stopPropagation(); this.blur(); clearInterval(reloj); poner(k, !l.classList.contains('foco'))
      })
    })
    paso.addEventListener('impress:stepenter', function () {
      var i = 0
      clearInterval(reloj)
      ;[].forEach.call(items, function (l, k) { poner(k, false) })
      if (!quieto) reloj = setInterval(function () { poner(i++, true); if (i === items.length) clearInterval(reloj) }, 1800)
    })
    paso.addEventListener('impress:stepleave', function () { clearInterval(reloj) })
  })

  // Dos versiones de un ejemplo: <button data-alterna="Texto al alternar">; muestra .antes o .despues
  ;[].forEach.call(document.querySelectorAll('[data-alterna]'), function (b) {
    var original = b.textContent, paso = b.closest('.step')
    b.addEventListener('click', function (e) {
      e.stopPropagation(); this.blur()
      b.textContent = paso.classList.toggle('alternada') ? b.dataset.alterna : original
    })
  })

  // Sitio de ejemplo: [data-sitio] con botones data-ir, páginas data-pagina y archivos data-archivo
  ;[].forEach.call(document.querySelectorAll('[data-sitio]'), function (caja) {
    function ir (nombre) {
      caja.querySelector('[data-direccion]').textContent = nombre
      ;[].forEach.call(caja.querySelectorAll('[data-pagina]'), function (p) { p.classList.toggle('visible', p.dataset.pagina === nombre) })
      ;[].forEach.call(caja.querySelectorAll('[data-ir],[data-archivo]'), function (x) { x.classList.toggle('foco', (x.dataset.ir || x.dataset.archivo) === nombre) })
    }
    ;[].forEach.call(caja.querySelectorAll('[data-ir]'), function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); this.blur(); ir(b.dataset.ir) })
    })
    ir('index.html')
  })

  // Vista previa en vivo: [data-vivo="Uno|Dos"] escribe cada palabra a la vez en todos los .escrito
  ;[].forEach.call(document.querySelectorAll('[data-vivo]'), function (caja) {
    var palabras = caja.dataset.vivo.split('|'), zonas = caja.querySelectorAll('.escrito'), paso = caja.closest('.step'), reloj
    function ver (t) { [].forEach.call(zonas, function (z) { z.textContent = t }) }
    function escribir (p, n, borra) {
      var w = palabras[p]
      ver(w.slice(0, n))
      if (borra && n === 0) { p = (p + 1) % palabras.length; borra = false } else if (!borra && n === w.length) borra = true
      reloj = setTimeout(function () { escribir(p, n + (borra ? -1 : 1), borra) }, borra && n === w.length ? 1800 : borra ? 70 : 170)
    }
    paso.addEventListener('impress:stepenter', function () { clearTimeout(reloj); if (!quieto) escribir(0, palabras[0].length, false) })
    paso.addEventListener('impress:stepleave', function () { clearTimeout(reloj); ver(palabras[0]) })
  })
})()
