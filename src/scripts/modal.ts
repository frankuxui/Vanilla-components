
type Placement =
  | 'center' | 'center-start' | 'center-end'
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end';

type Size =
  | 'sm' | 'md' | 'lg' | 'xl'
  | '2xl' | '3xl' | '4xl' | '5xl'
  | '6xl' | '7xl' | 'full';

/**
 * Utilidad para combinar clases condicionalmente
 */
function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Clases configurables del modal
 */
type ClassNames = {
  /** Clases aplicadas al contenedor raíz del modal */
  root?: string;
  /** Clases aplicadas al overlay (fondo del modal) */
  overlay?: string;
  /** Clases aplicadas al contenido del modal */
  content?: string;
};

/**
 * Componente Modal accesible, reutilizable y animado
 * 
 * @description
 * Permite crear un modal con fondo semitransparente, animación de escala,
 * y soporte para backdrop estático o dinámico. Gestiona su renderizado
 * mediante un portal para mantener una jerarquía DOM limpia.
 */
export class Modal {
  // --- Referencias DOM ---
  private root: HTMLElement;
  private content: HTMLElement | null;
  private overlay: HTMLElement | null = null;
  private portal: HTMLElement;
  private body: HTMLElement = document.body;

  // --- Estado ---
  private isOpen = false;

  // --- Configuración ---
  private staticBackdrop: boolean;
  private triggerSelector?: string;
  private classNames: ClassNames;
  private placement: Placement;
  private scrollBehavior: 'inside' | 'outside' = 'outside';

  // --- Callbacks ---
  private onOpen: () => void;
  private onClose: () => void;

  constructor(
    root: HTMLElement,
    options: {
      defaultOpen?: boolean;
      placement?: Placement;
      scrollBehavior?: 'inside' | 'outside';
      size?: Size;
      staticBackdrop?: boolean;
      trigger?: string;
      onOpen?: () => void;
      onClose?: () => void;
      classNames?: ClassNames;
    } = {}
  ) {
    this.root = root;
    this.content = root.querySelector('.modal-content');
    this.staticBackdrop = options.staticBackdrop || false;
    this.triggerSelector = options.trigger;
    this.classNames = options.classNames || {};
    this.onOpen = options.onOpen || (() => { });
    this.onClose = options.onClose || (() => { });
    this.isOpen = options.defaultOpen || false;
    this.placement = options.placement || 'center';
    this.scrollBehavior = options.scrollBehavior || 'outside';

    // --- Crear o reutilizar el portal ---
    this.portal = document.getElementById('portal') ?? document.createElement('div');
    if (!document.getElementById('portal')) {
      this.portal.id = 'portal';
      document.body.appendChild(this.portal);
    }

    this.setupDOM();
    this.init();
  }

  /**
   * Configura la estructura interna del modal (overlay + contenido)
   */
  private setupDOM() {
    // Crear overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.setAttribute('aria-hidden', 'true');
    this.overlay.style.display = 'none';
    this.overlay.setAttribute('tabindex', '-1');
    this.portal.appendChild(this.overlay);

    // Mover contenido dentro del root
    if (this.content) {
      this.root.appendChild(this.content);
    }

    // Clases del overlay (incluimos opacity-0 para poder hacer fade-in)
    this.overlay.className = cn(
      'absolute z-0 top-0 left-0 w-full h-screen pointer-events-auto bg-black/50 transition-opacity duration-300 opacity-0',
      this.classNames.overlay
    );

    // Clases del root
    this.root.className = cn(
      'modal-root fixed inset-0 hidden z-50 flex p-6',
      this.placement === 'center' && 'items-center justify-center',
      this.placement === 'center-start' && 'items-center justify-start',
      this.placement === 'center-end' && 'items-center justify-end',
      this.placement === 'top' && 'items-start justify-center',
      this.placement === 'top-start' && 'items-start justify-start',
      this.placement === 'top-end' && 'items-start justify-end',
      this.placement === 'bottom' && 'items-end justify-center',
      this.placement === 'bottom-start' && 'items-end justify-start',
      this.placement === 'bottom-end' && 'items-end justify-end',
      'p-4',
      this.scrollBehavior === 'inside' && 'overflow-hidden',
      this.scrollBehavior === 'outside' && 'overflow-y-auto',
      this.classNames.root
    );

    // Clases del contenido
    if (this.content) {
      this.content.className = cn(
        'relative z-50 bg-white rounded-lg p-6 shadow-lg w-full max-w-4xl',
        'transform transition-all duration-300 ease-in-out opacity-0 scale-95',
        this.scrollBehavior === 'inside' && 'h-auto overflow-y-auto max-h-[calc(100vh_-_2rem)]',
        this.scrollBehavior === 'outside' && 'h-auto overflow-hidden',
        this.classNames.content
      );
    }
  }

  /**
   * Inicializa los eventos, accesibilidad y estado inicial
   */
  private init() {
    // Atributos de accesibilidad
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-hidden', String(!this.isOpen));

    // Eventos principales
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // Backdrop / overlay click
    if (this.overlay) {
      this.overlay.addEventListener('click', (e) => this.handleBackdropClick(e));
    }
    this.root.addEventListener('click', (e) => this.handleBackdropClick(e));

    // Configuración de triggers
    if (this.triggerSelector) {
      const triggers = document.querySelectorAll(this.triggerSelector);
      triggers.forEach((el) => el.addEventListener('click', () => this.open()));
    }

    // Render inicial según defaultOpen
    if (this.isOpen) {
      this.portal.appendChild(this.root);
      this.root.style.display = 'flex';
      this.root.setAttribute('aria-hidden', 'false');
      this.root.setAttribute('aria-expanded', 'true');

      if (this.overlay) {
        this.overlay.style.display = 'block';
        this.overlay.setAttribute('aria-hidden', 'false');
        this.overlay.classList.replace('opacity-0', 'opacity-100');
      }

      if (this.content) {
        this.content.classList.replace('opacity-0', 'opacity-100');
        this.content.classList.replace('scale-95', 'scale-100');
      }

      this.onOpen();
      this.body.classList.add('overflow-hidden');
    } else {
      this.root.style.display = 'none';
    }
  }

  // --- Métodos Públicos ---

  /** Abre el modal con animación */
  public open() {
    if (this.isOpen) return;

    // Mostrar overlay con fade-in
    if (this.overlay) {
      this.overlay.style.display = 'block';
      this.overlay.setAttribute('aria-hidden', 'false');

      requestAnimationFrame(() => {
        this.overlay?.classList.replace('opacity-0', 'opacity-100');
      });
    }

    this.portal.appendChild(this.root);
    this.root.style.display = 'flex';
    this.root.setAttribute('aria-hidden', 'false');
    this.root.setAttribute('aria-expanded', 'true');

    // Animación de entrada del contenido
    requestAnimationFrame(() => {
      if (this.content) {
        this.content.classList.replace('opacity-0', 'opacity-100');
        this.content.classList.replace('scale-95', 'scale-100');
      }
    });

    this.isOpen = true;
    this.onOpen();
    this.body.classList.add('overflow-hidden');
  }

  /** Cierra el modal con animación */
  public close() {
    if (!this.isOpen) return;

    this.root.setAttribute('aria-hidden', 'true');
    this.root.setAttribute('aria-expanded', 'false');

    // Animación de salida del contenido
    if (this.content) {
      this.content.classList.replace('opacity-100', 'opacity-0');
      this.content.classList.replace('scale-100', 'scale-95');
    }

    // Animación de salida del overlay (fade-out)
    if (this.overlay) {
      this.overlay.classList.replace('opacity-100', 'opacity-0');
      this.overlay.setAttribute('aria-hidden', 'true');
    }

    const transitionDuration = 300;
    setTimeout(() => {
      this.root.style.display = 'none';
      if (this.root.parentElement === this.portal) {
        this.portal.removeChild(this.root);
      }

      if (this.overlay) {
        this.overlay.style.display = 'none';
      }

      this.isOpen = false;
      this.onClose();
    }, transitionDuration);

    this.body.classList.remove('overflow-hidden');
  }

  /** Alterna entre abrir y cerrar */
  public toggle() {
    this.isOpen ? this.close() : this.open();
  }

  // --- Eventos Internos ---

  /**
   * Detecta clics fuera del contenido (backdrop)
   * y cierra el modal si no es estático.
   */
  private handleBackdropClick(e: MouseEvent) {
    const target = e.target as HTMLElement;

    // Si el click fue dentro del contenido, no hacer nada
    if (this.content && this.content.contains(target)) {
      return;
    }

    // Solo reaccionar si el click fue en root o overlay (backdrop)
    if (target === this.overlay || target === this.root) {
      if (this.staticBackdrop) {
        // Si es estático, reproducimos una animación de feedback
        const content = this.content;
        if (!content) return;
        content.classList.add('animate-[shake_0.3s_ease-in-out]');
        setTimeout(() => content.classList.remove('animate-[shake_0.3s_ease-in-out]'), 300);
        return;
      }

      // Si no es estático, cerramos el modal
      this.close();
    }
  }

  /** Cierra el modal con tecla Escape */
  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && this.isOpen) this.close();
  }
}
