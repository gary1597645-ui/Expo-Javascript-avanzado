import Link from 'next/link';
import './eventpass-theme.css';

export const metadata = {
  title: 'EventPass | Eventos del campus',
  description: 'Consulta pública de eventos universitarios y estado de inscripciones sin iniciar sesión.',
  icons: { icon: '/eventpass-mark.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <nav className="ep-topbar">
          <div className="container ep-topbar-inner">
            <Link className="ep-brand" href="/eventos">
              <img className="ep-brand-mark" src="/eventpass-mark.svg" alt="" aria-hidden="true" />
              <span className="ep-brand-copy">
                <strong>EventPass</strong>
                <small>Eventos del campus</small>
              </span>
            </Link>
            <div className="ep-topnav">
              <Link href="/eventos">Catálogo</Link>
              <Link href="/inscripcion/INS-0001">Consultar inscripción</Link>
            </div>
          </div>
        </nav>
        <main className="container ep-main">{children}</main>
      </body>
    </html>
  );
}