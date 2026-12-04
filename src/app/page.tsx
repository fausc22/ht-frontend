import { Palette } from 'lucide-react';
import { VisualLab } from '@/components/visual-lab';
import { BackendStatus } from '@/features/system/components/backend-status';

export default function HomePage() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only rounded-control bg-surface px-3 py-2 text-body font-medium text-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Saltar al contenido
      </a>
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 outline-none md:px-6 md:py-8"
      >
        <header className="flex flex-col gap-1">
          <p className="m-0 flex items-center gap-2 text-caption font-medium uppercase tracking-wide text-fg-secondary">
            <Palette size={16} aria-hidden="true" />
            Fase 0.5.1 — laboratorio visual interno
          </p>
          <h1 className="m-0 text-page font-semibold text-fg">ERP HT Semillas / Mahonega</h1>
          <p className="m-0 max-w-3xl text-body text-fg-secondary">
            Pantalla temporal para revisar los design tokens. No es el panel definitivo y no muestra
            datos de negocio: todos los ejemplos son ficticios.
          </p>
        </header>

        <VisualLab />

        <BackendStatus />
      </main>
    </>
  );
}
