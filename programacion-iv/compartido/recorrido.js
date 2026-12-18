/*
 * Coloca los pasos sobre una espiral que se abre desde la portada e inicia impress.js.
 * El orden del HTML es el orden de la clase: para agregar una diapositiva basta con insertarla.
 *   .modulo        portadilla: gira la cámara 90° y baja un nivel de profundidad
 *   data-vista     "mapa": vista general de todo el recorrido
 */
(function () {
  'use strict'
  var AVANCE = 1800      // distancia entre diapositivas
  var BRAZO = 2100       // separación entre vueltas de la espiral
  var NIVEL = 900        // profundidad que baja cada módulo
  var raiz = document.getElementById('impress')
  var pasos = [].slice.call(raiz.querySelectorAll('.step'))
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches

  var r = 2000, ang = 0, z = 0, mapa = null
  var decor = document.createDocumentFragment()
  function poner (el, x, y, prof, giro) {
    el.dataset.x = Math.round(x); el.dataset.y = Math.round(y); el.dataset.z = Math.round(prof)
    el.dataset.rotateZ = giro.toFixed(2)
  }
  function avanzar (d) { var a = d / r; ang += a; r += BRAZO * a / (2 * Math.PI) }
  pasos.forEach(function (p, i) {
    if (i === 0) { poner(p, 0, 0, 0, 0); return }
    if (p.dataset.vista === 'mapa') { mapa = p; return }
    var modulo = p.classList.contains('modulo')
    if (modulo) z -= NIVEL
    poner(p, r * Math.sin(ang), -r * Math.cos(ang), z, ang * 180 / Math.PI - (modulo ? 90 : 0))
    for (var k = 0; k < 4; k++) {
      avanzar(AVANCE / 4)
      if (k === 3 || i === pasos.length - 1) continue
      var h = document.createElement('div')
      h.className = 'huella'; h.setAttribute('aria-hidden', 'true')
      h.style.transform = 'translate(-50%,-50%) translate3d(' + r * Math.sin(ang) + 'px,' + -r * Math.cos(ang) + 'px,' + (z - 5) + 'px)'
      decor.appendChild(h)
    }
  })
  if (mapa) {
    poner(mapa, 0, 0, z / 2, Math.round(ang / (2 * Math.PI)) * 360)
    mapa.dataset.scale = ((2 * r + 1400) / 720).toFixed(2)
    mapa.style.pointerEvents = 'none'
  }
  raiz.appendChild(decor)

  // Resaltado mínimo para Dart
  var T = /(\/\/.*)|('(?:[^'\\]|\\.)*')|\b(void|String|int|double|bool|var|final|const|import|class|extends|return|true|false|super|for|in|enum)\b|(@\w+)|\b(\d+(?:\.\d+)?)\b/g
  ;[].forEach.call(document.querySelectorAll('pre.dart'), function (el) {
    el.innerHTML = el.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(T, function (m, c, s, k, a, n) { return '<span class="' + (c ? 'c' : s ? 's' : n ? 'n' : 'k') + '">' + m + '</span>' })
  })

  // App de ejemplo: contador que funciona
  ;[].forEach.call(document.querySelectorAll('[data-contador]'), function (tel) {
    var n = 0, salida = tel.querySelector('output')
    tel.querySelector('button').addEventListener('click', function (e) {
      e.stopPropagation(); salida.textContent = ++n; this.blur()
    })
  })

  // Cifras que suben al entrar: <strong data-cuenta="10000000">10.000.000</strong>
  function contar (el) {
    var meta = +el.dataset.cuenta, inicio = null
    if (quieto) return
    function cuadro (t) {
      if (inicio === null) inicio = t
      var k = Math.min((t - inicio) / 1800, 1)
      el.textContent = String(Math.round(meta * (1 - Math.pow(1 - k, 4)))).replace(/\B(?=(\d{3})+$)/g, '.')
      if (k < 1) requestAnimationFrame(cuadro)
    }
    requestAnimationFrame(cuadro)
  }

  // Snake en modo demostración: <canvas data-snake width="480" height="288">
  function snake (lienzo) {
    var g = lienzo.getContext('2d'), L = 24, W = lienzo.width / L, H = lienzo.height / L, reloj = null, s, f
    function en (x, y) { return s.some(function (p) { return p[0] === x && p[1] === y }) }
    function comida () { do { f = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)] } while (en(f[0], f[1])) }
    function pintar () {
      g.clearRect(0, 0, lienzo.width, lienzo.height); g.fillStyle = '#1f2d12'
      s.concat([f]).forEach(function (p) { g.fillRect(p[0] * L + 1, p[1] * L + 1, L - 2, L - 2) })
    }
    function nuevo () { s = [[5, 5], [4, 5], [3, 5], [2, 5]]; comida(); pintar() }
    function tic () {
      var c = s[0], op = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function (d) { return [c[0] + d[0], c[1] + d[1]] })
        .filter(function (p) { return p[0] >= 0 && p[1] >= 0 && p[0] < W && p[1] < H && !en(p[0], p[1]) })
        .sort(function (a, b) { return Math.abs(a[0] - f[0]) + Math.abs(a[1] - f[1]) - Math.abs(b[0] - f[0]) - Math.abs(b[1] - f[1]) })
      if (!op.length || s.length > 40) { nuevo(); return }
      s.unshift(op[0])
      if (op[0][0] === f[0] && op[0][1] === f[1]) comida(); else s.pop()
      pintar()
    }
    nuevo()
    return { iniciar: function () { if (!reloj && !quieto) reloj = setInterval(tic, 130) }, parar: function () { clearInterval(reloj); reloj = null } }
  }
  // Máquina de escribir: <pre data-teclea> (código) o <pre data-teclea="terminal">.
  // En la terminal se teclean las líneas con "$ " y el resto aparece línea por línea.
  function teclear (el) {
    var nodos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), reloj
    while (w.nextNode()) nodos.push({ n: w.currentNode, t: w.currentNode.data })
    var todo = nodos.map(function (x) { return x.t }).join(''), cortes = [], pos = 0
    todo.split('\n').forEach(function (l) {
      var fin = pos + l.length + 1
      if (el.dataset.teclea === 'terminal' && l[0] !== '$') cortes.push([fin, l ? 260 : 60])
      else for (var i = pos + 1; i <= fin; i++) cortes.push([i, 45])
      pos = fin
    })
    function ver (n) { nodos.forEach(function (x) { x.n.data = x.t.slice(0, Math.max(0, n)); n -= x.t.length }) }
    function fin () { clearTimeout(reloj); ver(todo.length); el.classList.remove('escribe'); el.closest('.step').classList.remove('animando') }
    return {
      iniciar: function () {
        el.style.height = el.offsetHeight + 'px'; el.classList.add('escribe'); el.closest('.step').classList.add('animando'); ver(0)
        var i = 0
        reloj = setTimeout(function sig () { if (i >= cortes.length) { fin(); return } ver(cortes[i][0]); reloj = setTimeout(sig, cortes[i++][1]) }, 700)
      },
      parar: fin
    }
  }

  // Pantalla que se pinta píxel por píxel: <canvas data-pixeles width="220" height="400">
  function pixeles (c) {
    var g = c.getContext('2d'), L = 10, W = c.width / L, H = c.height / L, reloj, P = []
    function color (x, y) {
      if (y < 7) return y === 4 && x > 1 && x < 12 ? '#ffffff' : '#144d9c'
      if (Math.hypot(x - 18, y - 36) < 2.6) return '#1eb4c2'
      var f = (y - 9) % 8
      if (y > 8 && y < 33 && f < 6 && x > 0 && x < W - 1) {
        if (Math.hypot(x - 4, f - 2.5) < 2) return ['#1eb4c2', '#144d9c', '#f5a623'][Math.floor((y - 9) / 8)]
        if (f === 1 && x > 7 && x < 16) return '#1d2b3f'
        if (f === 3 && x > 7 && x < 19) return '#9fb2c4'
        return '#e6f6f8'
      }
      return '#ffffff'
    }
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) P.push([x, y])
    function punto (p) { g.fillStyle = color(p[0], p[1]); g.fillRect(p[0] * L, p[1] * L, L, L) }
    function fin () { clearInterval(reloj); P.forEach(punto); c.closest('.step').classList.remove('animando') }
    fin()
    return {
      iniciar: function () {
        g.clearRect(0, 0, c.width, c.height); c.closest('.step').classList.add('animando')
        for (var k = P.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), q = P[k]; P[k] = P[j]; P[j] = q }
        var i = 0
        reloj = setInterval(function () { for (var n = 0; n < 8; n++) if (i < P.length) punto(P[i++]); if (i >= P.length) fin() }, 30)
      },
      parar: fin
    }
  }

  // Hot reload en bucle: cambia el código, pulsa Ctrl+S y el teléfono se actualiza
  function recargar (caja) {
    var q = function (s) { return caja.querySelector(s) }, reloj, i = 0
    var casos = [['Hola Ecotec', 'blue', '#144d9c'], ['Hola Flutter', 'teal', '#0b6470'], ['Mi primera app', 'indigo', '#3f51b5']]
    var titulo = q('[data-titulo]'), color = q('[data-color]'), tel = q('.tel'), teclas = caja.querySelectorAll('kbd')
    function poner (c) { tel.querySelector('header').textContent = c[0]; tel.querySelector('header').style.background = c[2] }
    function teclas_ (si) { [].forEach.call(teclas, function (k) { k.classList.toggle('pulsada', si) }) }
    function ciclo () {
      var c = casos[++i % casos.length], n = 0
      tel.classList.remove('destello')
      ;(function letra () {
        titulo.textContent = c[0].slice(0, ++n)
        if (n < c[0].length) { reloj = setTimeout(letra, 80); return }
        color.textContent = c[1]
        reloj = setTimeout(function () {
          teclas_(true)
          reloj = setTimeout(function () { teclas_(false); poner(c); tel.classList.add('destello'); reloj = setTimeout(ciclo, 2200) }, 250)
        }, 500)
      })()
    }
    return {
      iniciar: function () { reloj = setTimeout(ciclo, 1800) },
      parar: function () { clearTimeout(reloj); i = 0; teclas_(false); titulo.textContent = casos[0][0]; color.textContent = casos[0][1]; poner(casos[0]) }
    }
  }

  // Cuenta regresiva: <button data-cronometro="600">. Clic para iniciar o pausar.
  ;[].forEach.call(document.querySelectorAll('[data-cronometro]'), function (b) {
    var total = +b.dataset.cronometro, queda = total, fin, reloj = null, cifra = b.querySelector('span'), ayuda = b.querySelector('small')
    function ver () { cifra.textContent = Math.floor(queda / 60) + ':' + ('0' + queda % 60).slice(-2) }
    function parar (msg) { clearInterval(reloj); reloj = null; b.classList.remove('corre'); ayuda.textContent = msg }
    b.addEventListener('click', function (e) {
      e.stopPropagation(); b.blur()
      if (reloj) { parar('Continuar'); return }
      if (queda <= 0) queda = total
      ver(); fin = Date.now() + queda * 1000; b.classList.add('corre'); ayuda.textContent = 'Pausar'
      reloj = setInterval(function () { queda = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); ver(); if (!queda) parar('¡Tiempo! Reiniciar') }, 250)
    })
    ver()
  })

  // Parte un <pre> en líneas (después del resaltado)
  function lineas (pre, etiqueta) {
    pre.innerHTML = pre.innerHTML.split('\n').map(function (l) { return '<' + etiqueta + ' class="ln">' + l + '</' + etiqueta + '>' }).join('')
    return [].slice.call(pre.children)
  }

  // Recorrido guiado: [data-tour] con zonas data-z="0…" y una lista .guia en el mismo orden
  function tour (caja) {
    var zonas = caja.querySelectorAll('[data-z]'), items = caja.querySelectorAll('.guia li'), i = 0, reloj
    function ver (n) {
      i = n % items.length
      ;[].forEach.call(zonas, function (z) { z.classList.toggle('foco', +z.dataset.z === i) })
      ;[].forEach.call(items, function (l, k) { l.classList.toggle('foco', k === i) })
    }
    [].forEach.call(items, function (l, k) {
      l.firstElementChild.addEventListener('click', function (e) { e.stopPropagation(); clearInterval(reloj); ver(k); this.blur() })
    })
    ver(0)
    return { iniciar: function () { ver(0); reloj = setInterval(function () { ver(i + 1) }, 3500) }, parar: function () { clearInterval(reloj) } }
  }

  // Ejecución paso a paso: data-pasos='[[línea, {variables}, "salida"], …]'
  function ejecutar (caja) {
    var P = JSON.parse(caja.dataset.pasos), L = lineas(caja.querySelector('pre'), 'span'), i = 0, reloj
    var mem = caja.querySelector('.memoria'), boton = caja.querySelector('.accion')
    function ver (n) {
      i = n
      var p = P[i], previo = i ? P[i - 1][1] : {}
      L.forEach(function (l, k) { l.classList.toggle('aqui', k === p[0]) })
      mem.querySelectorAll('[data-v]').forEach(function (li) {
        var v = p[1][li.dataset.v]
        li.lastElementChild.textContent = v === undefined ? '–' : v
        li.classList.toggle('cambia', v !== undefined && v !== previo[li.dataset.v])
      })
      mem.querySelector('.salida span').textContent = p[2] || ''
      boton.textContent = i === P.length - 1 ? 'Empezar de nuevo' : 'Siguiente paso'
    }
    boton.addEventListener('click', function (e) { e.stopPropagation(); clearInterval(reloj); ver((i + 1) % P.length); this.blur() })
    ver(0)
    return {
      iniciar: function () { ver(0); reloj = setInterval(function () { if (i < P.length - 1) ver(i + 1); else clearInterval(reloj) }, 1800) },
      parar: function () { clearInterval(reloj) }
    }
  }

  // Caza del error: <pre class="dart" data-caza="2"> (línea correcta, desde 0)
  ;[].forEach.call(document.querySelectorAll('[data-caza]'), function (pre) {
    lineas(pre, 'button').forEach(function (b, k) {
      b.type = 'button'
      b.addEventListener('click', function (e) {
        e.stopPropagation(); this.blur()
        var bien = k === +pre.dataset.caza
        b.classList.add(bien ? 'bien' : 'mal')
        if (bien) pre.closest('.step').classList.add('resuelto')
      })
    })
  })

  var EFECTOS = [['[data-tour]', tour], ['[data-pasos]', ejecutar], ['[data-teclea]', teclear], ['[data-pixeles]', pixeles], ['[data-recarga]', recargar]]
  function efectos (paso, accion) {
    EFECTOS.forEach(function (f) {
      ;[].forEach.call(paso.querySelectorAll(f[0]), function (el) { el._efecto = el._efecto || f[1](el); if (accion === 'parar' || !quieto) el._efecto[accion]() })
    })
  }
  raiz.addEventListener('impress:stepenter', function (e) { efectos(e.target, 'iniciar') })
  raiz.addEventListener('impress:stepleave', function (e) { efectos(e.target, 'parar') })

  raiz.addEventListener('impress:stepenter', function (e) {
    ;[].forEach.call(e.target.querySelectorAll('[data-cuenta]'), contar)
    ;[].forEach.call(e.target.querySelectorAll('[data-snake]'), function (c) { (c._juego = c._juego || snake(c)).iniciar() })
  })
  raiz.addEventListener('impress:stepleave', function (e) {
    ;[].forEach.call(e.target.querySelectorAll('[data-snake]'), function (c) { if (c._juego) c._juego.parar() })
  })

  // Volver al índice de sesiones: botón o tecla I (no en la vista previa del presentador)
  if (window.self === window.top) {
    var indice = document.createElement('a')
    indice.className = 'ir-indice'; indice.href = '../index.html'; indice.textContent = 'Índice'; indice.title = 'Todas las sesiones (tecla I)'
    document.body.appendChild(indice)
    document.addEventListener('keydown', function (e) {
      if (e.key.toLowerCase() === 'i' && !e.metaKey && !e.ctrlKey && !e.altKey) location.href = indice.href
    })
  }

  if (quieto) raiz.dataset.transitionDuration = '0'
  impress().init()
})()
