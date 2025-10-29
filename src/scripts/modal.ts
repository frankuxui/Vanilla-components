type Placement = 'center' | 'center-start' | 'center-end' | 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end'
type Size = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full';

//
// Utilidad para combinar clases condicionalmente
function classNames(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export class Modal {
  private modalElement: HTMLElement;
  private contentElement: HTMLElement | null;
  private isOpen = false;
  private placement: Placement;
  private size: Size;
  private staticBackdrop: boolean;
  private onOpen: () => void;
  private onClose: () => void;
  private portalElement: HTMLElement;
  private triggerSelector?: string;

  constructor(
    modalElement: HTMLElement,
    options: {
      defaultOpen?: boolean;
      placement?: Placement;
      size?: Size;
      staticBackdrop?: boolean;
      trigger?: string;
      onOpen?: () => void;
      onClose?: () => void;
    } = {}
  ) {
    this.modalElement = modalElement;
    this.contentElement = modalElement.querySelector('.modal-content');
    this.placement = options.placement || 'center';
    this.size = options.size || 'md';
    this.staticBackdrop = options.staticBackdrop || false;
    this.triggerSelector = options.trigger;
    this.onOpen = options.onOpen || (() => { });
    this.onClose = options.onClose || (() => { });
    this.isOpen = options.defaultOpen || false;

    // Portal
    this.portalElement = document.getElementById('portal') ?? document.createElement('div');

    if (!document.getElementById('portal')) {
      this.portalElement.id = 'portal';
      document.body.appendChild(this.portalElement);
    }

    this.init();
  }

  private init() {
    // accesibilidad
    this.modalElement.setAttribute('role', 'dialog');
    this.modalElement.setAttribute('aria-modal', 'true');
    this.modalElement.setAttribute('tabindex', '-1');
    this.modalElement.setAttribute('aria-hidden', String(!this.isOpen));

    // estilos base
    this.modalElement.className = classNames(
      'fixed w-full h-full inset-0 bg-black/50 flex z-50 transition-opacity duration-300 ease-in-out',
      this.size !== 'full' ? 'p-10' : ''
    );

    // contenido
    if (this.contentElement) {
      this.contentElement.className = classNames(
        'bg-white rounded-2xl shadow-xl p-6 transform transition-all duration-300 ease-in-out opacity-0 scale-95'
      );
      this.applySize();
    }

    // placement
    this.setPlacement();

    // eventos
    this.modalElement.addEventListener('click', (e) => this.handleBackdropClick(e));
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // triggers
    if (this.triggerSelector) {
      const triggers = document.querySelectorAll(this.triggerSelector);
      triggers.forEach((el) => el.addEventListener('click', () => this.open()));
    }

    // 🟢 FIX: si el modal debe abrirse por defecto
    if (this.isOpen) {
      // Insertar modal en el portal
      this.portalElement.appendChild(this.modalElement);

      // Mostrar inmediatamente, sin esperar animación
      this.modalElement.style.display = 'flex';
      this.modalElement.classList.add('opacity-100');
      this.modalElement.setAttribute('aria-hidden', 'false');
      this.modalElement.setAttribute('aria-expanded', 'true');

      if (this.contentElement) {
        this.contentElement.classList.remove('opacity-0', 'scale-95');
        this.contentElement.classList.add('opacity-100', 'scale-100');
      }

      this.onOpen();
    } else {
      this.modalElement.style.display = 'none';
    }
  }


  private applySize() {
    if (!this.contentElement) return;
    const sizes: Record<Size, string> = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl',
      '3xl': 'max-w-3xl',
      '4xl': 'max-w-4xl',
      '5xl': 'max-w-5xl',
      '6xl': 'max-w-6xl',
      '7xl': 'max-w-7xl',
      full: 'w-full h-full'
    };

    this.contentElement.classList.remove(
      'max-w-sm', 'max-w-md', 'max-w-lg', 'max-w-xl',
      'max-w-2xl', 'max-w-3xl', 'max-w-4xl', 'max-w-5xl',
      'max-w-6xl', 'max-w-7xl', 'w-full', 'h-full'
    );

    this.contentElement.classList.add(...sizes[this.size].split(' '), 'w-full');
  }

  private setPlacement() {
    this.modalElement.classList.remove(
      'items-start', 'items-end',
      'justify-start', 'justify-end',
      'items-center', 'justify-center'
    );


    const placements: Record<Placement, string> = {
      center: 'items-center justify-center',
      top: 'items-start justify-center',
      'top-start': 'items-start justify-start',
      'top-end': 'items-start justify-end',
      bottom: 'items-end justify-center',
      'bottom-start': 'items-end justify-start',
      'bottom-end': 'items-end justify-end',
      'center-start': 'items-center justify-start',
      'center-end': 'items-center justify-end',
    };

    const placementClasses = placements[this.placement].split(' ');
    this.modalElement.classList.add(...placementClasses);


  }

  public open() {
    if (this.isOpen) return;

    this.portalElement.appendChild(this.modalElement);
    this.modalElement.style.display = 'flex';

    requestAnimationFrame(() => {
      this.modalElement.classList.remove('opacity-0', 'pointer-events-none');
      this.modalElement.classList.add('opacity-100');
      this.modalElement.setAttribute('aria-hidden', 'false');
      this.modalElement.setAttribute('aria-expanded', 'true');

      if (this.contentElement) {
        this.contentElement.classList.replace('scale-95', 'scale-100');
        this.contentElement.classList.replace('opacity-0', 'opacity-100');
      }
    });

    this.isOpen = true;
    this.onOpen();
  }

  public close() {
    if (!this.isOpen) return;

    this.modalElement.classList.add('opacity-0', 'pointer-events-none');
    this.modalElement.setAttribute('aria-hidden', 'true');
    this.modalElement.setAttribute('aria-expanded', 'false');

    if (this.contentElement) {
      this.contentElement.classList.replace('scale-100', 'scale-95');
      this.contentElement.classList.replace('opacity-100', 'opacity-0');
    }

    setTimeout(() => {
      this.modalElement.style.display = 'none';
      if (this.modalElement.parentElement === this.portalElement) {
        this.portalElement.removeChild(this.modalElement);
      }
      this.isOpen = false;
      this.onClose();
    }, 300);
  }

  public toggle() {
    this.isOpen ? this.close() : this.open();
  }

  private handleBackdropClick(e: MouseEvent) {
    // Si el backdrop es estático, no cerramos el modal
    if (this.staticBackdrop) {

      if (e.target === this.modalElement) {
        const content = this.contentElement;
        if (!content) return;

        // Usa tu clase de Tailwind (elige una de las dos opciones)
        // Opción A: si definiste la animación en Tailwind 4 como --animate-shake
        // content.classList.add('animate-shake');

        // Opción B: usando la sintaxis arbitraria (la que ya estás usando)
        content.classList.add('animate-[shake_0.3s_ease-in-out]');

        setTimeout(() => {
          // content.classList.remove('animate-shake'); // si usaste A
          content.classList.remove('animate-[shake_0.3s_ease-in-out]'); // si usaste B
        }, 300);
      }

      // No cerrar nunca cuando es estático
      return;
    }

    // Si NO es estático y el click fue en el backdrop, cerramos
    if (e.target === this.modalElement) this.close();
  }



  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && this.isOpen) this.close();
  }
}
