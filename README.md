# Aula digital

Presentaciones web de clase con el formato de Ecotec Online, hechas con [impress.js](https://github.com/impress/impress.js) (licencia MIT).

## Ver en local

```sh
python3 -m http.server 8000
```

Abre <http://localhost:8000/programacion-iv/>.

- Flechas o espacio: avanzar y retroceder.
- `I` o el botón **Índice**: volver a la lista de sesiones.
- `P`: consola del presentador, con notas y cronómetro (permite ventanas emergentes).

## Crear otra sesión

1. Copia `programacion-iv/sesion-02-flutter-dart` con otro nombre, como `sesion-03-tema`, y cambia el contenido de `index.html`.
2. Cada diapositiva es un `<section class="step hoja" id="...">`. El orden del HTML es el orden de la clase; las posiciones se calculan solas.
3. No modifiques la primera diapositiva (`portada`) ni la última (`cierre`): son las de la plantilla oficial. La segunda (`titulo`) solo cambia de texto. El contenido libre empieza en la tercera.
4. Agrega el enlace en `programacion-iv/index.html`, terminado en `/index.html` para que también abra con doble clic.

Los colores, fuentes y logos están en `programacion-iv/compartido/`. Las notas (`<div class="notes">`) van en el HTML: si publicas el sitio, cualquiera puede leerlas.

## Al cambiar el tema compartido

Si modificas `tema.css` o `recorrido.js`, sube el número de `?v=4` en todos los `index.html`. Así los navegadores no usan la versión anterior que tienen guardada.
