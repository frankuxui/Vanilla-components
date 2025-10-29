# Vanilla Components

Este proyecto está desarrollado con **Astro**, **JavaScript Vanilla** y **Tailwind CSS**.  
El objetivo es crear **componentes UI reutilizables y personalizables** sin depender de frameworks como React o Vue.

Cada componente se implementará utilizando **clases ES6** en archivos individuales (por ejemplo, `scripts/modal.ts`) y se importará en los archivos `.astro` correspondientes para ser utilizados dentro de las páginas.

Además, cada componente contará con su **propia documentación en formato Markdown**, incluyendo ejemplos de uso, opciones de personalización y una descripción detallada de sus propiedades y métodos.  
También se incluirá una **página principal** que mostrará todos los componentes disponibles junto con sus respectivas documentaciones.

---

## 🧩 Estructura del proyecto

```bash
/src
 ├── /components   → Componentes UI en archivos .astro
 ├── /layouts      → Layouts generales de las páginas
 ├── /pages        → Páginas del sitio web
 ├── /styles       → Estilos globales y configuración de Tailwind CSS
 └── /scripts      → Scripts JavaScript para la lógica de los componentes
```

## ⚙️ Instrucciones

- Desarrolla componentes UI reutilizables utilizando JavaScript Vanilla ( typescript ), Astro y Tailwind CSS.
- Implementa la lógica de los componentes mediante clases ES6 en el directorio /scripts.
- Crea ejemplos de uso y personalización para cada componente en archivos Markdown ubicados junto a su implementación.
- Documenta cada componente utilizando JSDoc, especificando sus props, métodos y eventos disponibles.
- Integra los componentes en los archivos .astro para su uso dentro de las páginas del proyecto.

## Importante

- las extensiones de los archivos de los componentes serán `component.ts`.
- Asegúrate de que los componentes sean **modulares y fáciles de integrar** en diferentes proyectos.
- Prioriza la **accesibilidad y el rendimiento** en el desarrollo de los componentes.
- Utiliza Tailwind CSS para estilos consistentes y personalizables.
- Mantén una **documentación clara y detallada** para facilitar el uso de los componentes por
- cada componente se va a utilizar con html puro y clases de Tailwind CSS. No serán componentes de Astro ni de ningún otro framework.
- proporciona siempre una accesibilidad adecuada (atributos ARIA, navegación por teclado, etc.).
- Realiza pruebas exhaustivas para garantizar la funcionalidad y compatibilidad de los componentes en diferentes navegadores y dispositivos.

## Componente correcto:

```html
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="modal-content">
    <h2 id="modal-title">Título del Modal</h2>
    <p>Contenido del modal...</p>
    <button class="close-button" aria-label="Cerrar modal">Cerrar</button>
  </div>
  </div>
</div>
```

## Componente incorrecto:

```astro
<Modal>
  <h2>Título del Modal</h2>
  <p>Contenido del modal...</p>
  <button>Cerrar</button>
</Modal>
```
