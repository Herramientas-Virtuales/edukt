import { APP_HOME_HREF } from '@/lib/brand/routes';
import { DEFAULT_BRAND } from '@/lib/brand/brand-config';
import { LANDING_CONFIG } from '@/lib/brand/landing-config';
import { LandingImage } from './landing-image';
import { RevealRoot } from './reveal';
import { CourseCover, type CourseCoverTheme } from '@/components/course-cover/course-cover';
import './landing.css';

const demoHref = LANDING_CONFIG.contactEmail
  ? `mailto:${LANDING_CONFIG.contactEmail}?subject=${encodeURIComponent('Demo de edukt para mi institución')}`
  : APP_HOME_HREF;

const STEPS = [
  {
    n: '01',
    title: 'Sube tu material.',
    body: 'Un PDF, unos apuntes o el sílabo de la asignatura. edukt entiende el contenido y su estructura.',
  },
  {
    n: '02',
    title: 'edukt diseña la clase.',
    body: 'Diapositivas, explicaciones, pizarra, cuestionarios y simulaciones interactivas, en minutos.',
  },
  {
    n: '03',
    title: 'Aprende conversando.',
    body: 'Un profesor de IA explica en voz alta y compañeros virtuales preguntan, debaten y responden contigo.',
  },
];

/**
 * The platform's features as an irregular (bento) grid. `layout` picks the
 * card's footprint; `tone` the card's ground.
 */
const FEATURES = [
  {
    slot: 'teacher' as const,
    layout: 'lk-bento-hero',
    tone: '',
    eyebrow: 'Profesor IA',
    title: 'Un profesor que nunca se cansa.',
    body: 'Explica con voz natural, dibuja en la pizarra y responde cada pregunta en el momento justo. A las 3 de la tarde o a las 3 de la mañana.',
    alt: 'Tres estudiantes conversan con un tutor de IA que les presenta videos, ejercicios y logros',
  },
  {
    slot: 'projects' as const,
    layout: 'lk-bento-tall',
    tone: 'lk-bento-tint',
    eyebrow: 'Aprendizaje por proyectos',
    title: 'Aprender haciendo.',
    body: 'Proyectos guiados con hitos, retroalimentación y evaluación. Los estudiantes construyen, se equivocan y mejoran, acompañados en cada paso.',
    alt: 'Un equipo de estudiantes planifica un proyecto guiado frente a una pantalla, con apoyo de la IA',
  },
  {
    slot: 'assessment' as const,
    layout: 'lk-bento-half',
    tone: '',
    eyebrow: 'Evaluación',
    title: 'Evaluar para aprender.',
    body: 'Cuestionarios con retroalimentación inmediata: cada error se convierte en una explicación.',
    alt: 'Un estudiante responde un cuestionario y recibe retroalimentación al instante',
  },
  {
    slot: 'pace' as const,
    layout: 'lk-bento-half',
    tone: 'lk-bento-blue',
    eyebrow: 'Personalizado',
    title: 'Cada estudiante, a su ritmo.',
    body: 'Pausa, repite, profundiza o pide otro ejemplo. La clase se adapta a quien la toma.',
    alt: 'Una estudiante sube una escalera de módulos completados hacia su graduación',
  },
  {
    slot: 'educators' as const,
    layout: 'lk-bento-wide',
    tone: '',
    eyebrow: 'Para docentes',
    title: 'Más tiempo para enseñar.',
    body: 'edukt prepara el material y acompaña a los estudiantes fuera del aula. El docente revisa, ajusta y dedica su tiempo a las personas.',
    alt: 'Un profesor presenta un mapa de conceptos a su clase universitaria',
  },
];

const FACTS = [
  { value: 'Minutos', label: 'para convertir un documento en una clase completa.' },
  { value: '2', label: 'idiomas, español e inglés, en toda la plataforma.' },
  { value: '24/7', label: 'un tutor disponible cuando el estudiante lo necesita.' },
];

const INSTITUTION_POINTS = [
  {
    title: 'Tu infraestructura.',
    body: 'Despliega edukt en tus propios servidores o en la nube que elijas.',
  },
  {
    title: 'Tus datos, protegidos.',
    body: 'Los cursos y el progreso de los estudiantes se quedan en tu base de datos.',
  },
  {
    title: 'El modelo de IA que prefieras.',
    body: 'Compatible con los principales proveedores de IA, sin depender de uno solo.',
  },
  {
    title: 'Docentes al mando.',
    body: 'Cada clase se puede revisar, editar y exportar antes de llegar al aula.',
  },
];

const FAQ = [
  {
    q: '¿Qué es edukt?',
    a: 'Una plataforma de educación superior que transforma documentos y temas en clases interactivas, con un profesor de IA, compañeros virtuales, cuestionarios y proyectos prácticos.',
  },
  {
    q: '¿Reemplaza a los docentes?',
    a: 'No. edukt amplía su alcance: prepara material en minutos, acompaña a cada estudiante fuera del horario de clase y deja al docente la última palabra sobre el contenido.',
  },
  {
    q: '¿Qué tipo de material puedo subir?',
    a: 'Documentos PDF, apuntes y descripciones de un tema. edukt extrae los conceptos clave y construye la clase a partir de ellos.',
  },
  {
    q: '¿En qué idiomas funciona?',
    a: 'La interfaz está disponible en español e inglés, y las clases se generan en el idioma de tu solicitud.',
  },
  {
    q: '¿Cómo se implementa en mi institución?',
    a: 'edukt se instala en la infraestructura de tu institución o en la nube que prefieras. Te acompañamos en el despliegue, la configuración y la formación de docentes.',
  },
];

/** Example courses for the library section, one per category. */
const LIBRARY: { title: string; theme: CourseCoverTheme; meta: string; speed: string }[] = [
  { title: 'Suma y resta de fracciones', theme: 'mat', meta: '14 escenas', speed: '0.04' },
  { title: 'GitHub desde cero', theme: 'prog', meta: '12 escenas', speed: '0.12' },
  { title: 'Fotosíntesis paso a paso', theme: 'cie', meta: '9 escenas', speed: '0.06' },
  { title: 'Inglés: present perfect', theme: 'idi', meta: '8 escenas', speed: '0.14' },
];

const SMALL_IMAGE_SIZES = '(max-width: 820px) 100vw, 560px';

function Wordmark({ className = '' }: { className?: string }) {
  return <img src={DEFAULT_BRAND.logoSrc} alt={DEFAULT_BRAND.productName} className={className} />;
}

export function Landing() {
  return (
    <RevealRoot className="lk">
      {/* ── Navigation ── */}
      <header className="lk-nav">
        <nav className="lk-nav-inner" aria-label="Principal">
          <a href="#inicio" className="lk-nav-brand" aria-label="edukt, inicio">
            <Wordmark className="lk-nav-logo" />
          </a>
          <div className="lk-nav-links">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#plataforma">Plataforma</a>
            <a href="#biblioteca">Biblioteca</a>
            <a href="#instituciones">Instituciones</a>
            <a href="#preguntas">Preguntas</a>
          </div>
          <a href={APP_HOME_HREF} className="lk-btn lk-btn-primary lk-btn-sm">
            Entrar
          </a>
        </nav>
      </header>

      <main id="inicio">
        {/* ── Hero: copy beside a layered collage ── */}
        <section className="lk-hero">
          <div className="lk-container-wide lk-hero-grid">
            <div className="lk-hero-copy">
              <p className="lk-eyebrow lk-reveal">Educación superior con IA</p>
              <h1 className="lk-display lk-reveal">
                Aprender,
                <br />
                <span className="lk-gradient-text">reinventado.</span>
              </h1>
              <p className="lk-lead lk-reveal">
                edukt convierte cualquier documento en una clase interactiva, con un profesor de IA
                y compañeros que aprenden contigo.
              </p>
              <div className="lk-actions lk-reveal">
                <a href={APP_HOME_HREF} className="lk-btn lk-btn-primary">
                  Empieza ahora
                </a>
                <a href="#como-funciona" className="lk-link">
                  Descubre cómo funciona <span aria-hidden="true">›</span>
                </a>
              </div>
            </div>
            <div className="lk-hero-stage lk-reveal">
              <div className="lk-hero-photo" data-parallax="0.05">
                <LandingImage
                  slot="hero"
                  alt="Estudiantes y docentes de varias universidades conectados alrededor de una clase de edukt"
                  sizes="(max-width: 820px) 100vw, 600px"
                  priority
                  className="lk-media-lift"
                />
              </div>
              <div className="lk-float lk-float-a" data-parallax="0.16" aria-hidden="true">
                <CourseCover title="Suma y resta de fracciones" theme="mat" meta="14 escenas" />
              </div>
              <div className="lk-float lk-float-b" data-parallax="-0.1" aria-hidden="true">
                <CourseCover title="GitHub desde cero" theme="prog" meta="12 escenas" />
              </div>
            </div>
          </div>
        </section>

        {/* ── How it works: steps beside a smaller image ── */}
        <section id="como-funciona" className="lk-section lk-section-alt">
          <div className="lk-container-wide lk-split">
            <div>
              <p className="lk-eyebrow lk-reveal">Cómo funciona</p>
              <h2 className="lk-headline lk-reveal">De un PDF a una clase. Así de simple.</h2>
              <ol className="lk-steps">
                {STEPS.map((step) => (
                  <li key={step.n} className="lk-step lk-reveal">
                    <span className="lk-step-n">{step.n}</span>
                    <div>
                      <h3 className="lk-title">{step.title}</h3>
                      <p className="lk-body">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="lk-actions lk-actions-start lk-reveal">
                <a href={APP_HOME_HREF} className="lk-btn lk-btn-primary">
                  Crea tu primera clase
                </a>
              </div>
            </div>
            <div className="lk-split-media lk-reveal">
              <div data-parallax="0.08">
                <LandingImage
                  slot="howItWorks"
                  alt="Una docente convierte documentos y apuntes en una clase con ayuda de la IA"
                  sizes={SMALL_IMAGE_SIZES}
                  className="lk-media-lift"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── Platform: irregular bento grid ── */}
        <section id="plataforma" className="lk-section">
          <div className="lk-container-wide">
            <div className="lk-section-head">
              <p className="lk-eyebrow lk-reveal">Plataforma</p>
              <h2 className="lk-headline lk-reveal">Todo lo que necesita una clase.</h2>
            </div>
            <div className="lk-bento">
              {FEATURES.map((f) => (
                <article key={f.slot} className={`lk-bento-card ${f.layout} ${f.tone} lk-reveal`}>
                  <div className="lk-bento-copy">
                    <p className="lk-eyebrow">{f.eyebrow}</p>
                    <h3 className="lk-bento-title">{f.title}</h3>
                    <p className="lk-body">{f.body}</p>
                  </div>
                  <div className="lk-bento-media" data-parallax="0.05">
                    <LandingImage slot={f.slot} alt={f.alt} sizes={SMALL_IMAGE_SIZES} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Course library: staggered covers ── */}
        <section id="biblioteca" className="lk-section lk-section-alt lk-library">
          <div className="lk-container-wide lk-library-grid">
            <div className="lk-library-copy">
              <p className="lk-eyebrow lk-reveal">Biblioteca de cursos</p>
              <h2 className="lk-headline lk-reveal">Toda tu biblioteca, en orden.</h2>
              <p className="lk-lead lk-reveal">
                Cada curso nace con una portada que sigue el estándar de su categoría: el mismo
                color, la misma tipografía y un motivo propio. Se reconoce de un vistazo.
              </p>
              <div className="lk-actions lk-actions-start lk-reveal">
                <a href={APP_HOME_HREF} className="lk-btn lk-btn-primary">
                  Ver mi biblioteca
                </a>
              </div>
            </div>
            <ul className="lk-covers">
              {LIBRARY.map((c) => (
                <li key={c.title} className="lk-reveal">
                  <div className="lk-cover" data-parallax={c.speed}>
                    <CourseCover title={c.title} theme={c.theme} meta={c.meta} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Facts ── */}
        <section className="lk-section lk-section-tight">
          <div className="lk-container lk-facts">
            {FACTS.map((fact) => (
              <div key={fact.value} className="lk-fact lk-reveal">
                <p className="lk-fact-value">{fact.value}</p>
                <p className="lk-body">{fact.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Institutions (navy band) ── */}
        <section id="instituciones" className="lk-section lk-section-navy">
          <div className="lk-container-wide lk-split lk-split-flip">
            <div>
              <p className="lk-eyebrow lk-reveal">Para instituciones</p>
              <h2 className="lk-headline lk-reveal">Hecho para universidades.</h2>
              <p className="lk-lead lk-reveal">
                Una plataforma que tu institución controla de principio a fin, lista para escalar a
                todas tus facultades.
              </p>
              <ul className="lk-points">
                {INSTITUTION_POINTS.map((p) => (
                  <li key={p.title} className="lk-point lk-reveal">
                    <h3 className="lk-title">{p.title}</h3>
                    <p className="lk-body">{p.body}</p>
                  </li>
                ))}
              </ul>
              <div className="lk-actions lk-actions-start lk-reveal">
                <a href={demoHref} className="lk-btn lk-btn-light">
                  Solicitar una demo
                </a>
                <a href={APP_HOME_HREF} className="lk-link lk-link-light">
                  Probar edukt <span aria-hidden="true">›</span>
                </a>
              </div>
            </div>
            <div className="lk-split-media lk-reveal">
              <div data-parallax="0.1">
                <LandingImage
                  slot="institutions"
                  alt="Una directiva académica revisa el panel de analítica institucional de edukt"
                  sizes={SMALL_IMAGE_SIZES}
                  className="lk-media-dark lk-media-lift"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="preguntas" className="lk-section">
          <div className="lk-container lk-narrow">
            <h2 className="lk-headline lk-center lk-reveal">Preguntas frecuentes.</h2>
            <div className="lk-faq">
              {FAQ.map((item) => (
                <details key={item.q} className="lk-faq-item lk-reveal">
                  <summary>
                    <span>{item.q}</span>
                    <span className="lk-faq-icon" aria-hidden="true" />
                  </summary>
                  <p className="lk-body">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Closing CTA ── */}
        <section className="lk-section lk-section-alt lk-closing">
          <div className="lk-container-wide lk-split">
            <div>
              <img
                src="/edukt-logo-eslogan.png"
                alt="edukt, Inteligencia Educativa"
                className="lk-closing-logo lk-reveal"
                loading="lazy"
              />
              <h2 className="lk-display lk-display-sm lk-reveal">
                El aula del futuro
                <br />
                empieza hoy.
              </h2>
              <div className="lk-actions lk-actions-start lk-reveal">
                <a href={APP_HOME_HREF} className="lk-btn lk-btn-primary">
                  Empieza ahora
                </a>
                <a href={demoHref} className="lk-link">
                  Habla con nosotros <span aria-hidden="true">›</span>
                </a>
              </div>
            </div>
            <div className="lk-split-media lk-reveal">
              <div data-parallax="0.08">
                <LandingImage
                  slot="closing"
                  alt="Estudiantes avanzan, paso a paso, desde el aula hasta su vida profesional"
                  sizes={SMALL_IMAGE_SIZES}
                  className="lk-media-lift"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="lk-footer">
        <div className="lk-container lk-footer-inner">
          <Wordmark className="lk-footer-logo" />
          <nav className="lk-footer-links" aria-label="Pie de página">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#plataforma">Plataforma</a>
            <a href="#biblioteca">Biblioteca</a>
            <a href="#instituciones">Instituciones</a>
            <a href="#preguntas">Preguntas</a>
            <a href={APP_HOME_HREF}>Entrar</a>
          </nav>
          <p className="lk-footer-legal">
            © {LANDING_CONFIG.year} edukt. Basado en el proyecto de código abierto OpenMAIC.
          </p>
        </div>
      </footer>
    </RevealRoot>
  );
}
