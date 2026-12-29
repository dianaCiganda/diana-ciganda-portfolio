import "./styles/global.css";
import { useState, useEffect } from "react";
import HumoSagrado from "../src/proyects/HumoSagrado";
import AdminLogin from "./admin/AdminLogin";
import AdminPanel from "./admin/AdminPanel";

import {
  Mail,
  Code2,
  BriefcaseBusiness,
  Monitor,
  Database,
  ArrowUpRight
} from "lucide-react";

const projects = [
  {
    number: "01",
    title: "Humo Sagrado",
    category: "E-commerce",
    image: "/images/humo.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
    description:
      "Tienda online con catálogo de productos, carrito de compras y administración de pedidos.",
    technologies:
      "React · TypeScript · CSS3 · NestJS · Node.js · MySQL · TypeORM"
  },
  {
    number: "02",
    title: "Tomas I Marina",
    category: "Sitio web profesional",
    image: "/images/tomas.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
    description:
      "Desarrollo de sitio web con navegación dinámica, mapas interactivos y funcionalidades de visualización geográfica.",
    technologies:
      "React 19 · JavaScript · Vite · HTML5 · CSS3 · React Router DOM · Leaflet · React Leaflet · D3-geo · TopoJSON · Font Awesome · Git · GitHub",
    url: "https://www.tomasimarina.com/"
  },
  {
    number: "03",
    title: "Nico & Agus",
    category: "Landing page",
    image: "/images/nico.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80",
    description:
      "Diseño y desarrollo de una landing page profesional para presentar servicios, información y contenido visual.",
    technologies: "HTML5 · CSS3 · JavaScript",
    url: "https://nico-agus.vercel.app/"
  },
  {
    number: "04",
    title: "Tiempo Solidario",
    category: "Plataforma de gestión solidaria",
    image: "/images/tiempo.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80",
    description:
      "Aplicación web para organizar iniciativas solidarias, gestionar usuarios y facilitar la participación comunitaria. Proyecto desarrollado en equipo junto a Pamela Tolosa y Julieta Tabuyo.",
    technologies:
      "React · JavaScript · NestJS · TypeScript · Node.js · MySQL · TypeORM · JWT",
    url: "https://tiemposolidario.dianaciganda.com.ar"
  },
  {
    number: "05",
    title: "Coquitas Accesorios",
    category: "Tienda online & Panel Admin",
    image: "/images/coquitas.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80",
    description:
      "Tienda online de accesorios artesanales con catálogo filtrable, precios promocionales, carrito con pedido directo por WhatsApp y panel de administración con subida de imágenes en la nube.",
    technologies:
      "Next.js · React · TypeScript · Tailwind CSS · MySQL · Cloudinary · Vercel",
    url: "https://coquitas-accesorios.vercel.app"
  }, {
    number: "06",
    title: "Tarot Rider-Waite con IA",
    category: "Aplicación web & IA",
    image: "/images/arcanum.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1600429991827-5224817554f8?auto=format&fit=crop&w=900&q=80",
    description:
      "Aplicación web interactiva de lectura de Tarot Rider-Waite (78 cartas completas) asistida por Inteligencia Artificial, con mezclado aleatorio, animaciones 3D e integración directa con WhatsApp para consultas privadas.",
    technologies:
      "Next.js · React · TypeScript · Tailwind CSS · Gemini AI · Vercel",
    url: "https://tarot.dianaciganda.com.ar"
  }
];

function App() {
  const [visitas, setVisitas] = useState<number | null>(null);

  // Forzar el scroll hacia arriba al cargar o recargar la página
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  // Contador de visitas del portfolio
  useEffect(() => {
    const yaContado = sessionStorage.getItem("visita_registrada");
    const endpoint = yaContado ? "get" : "hit";

    fetch(`https://countapi.mileshilliard.com/api/v1/${endpoint}/dianaciganda-portfolio`)
      .then((res) => res.json())
      .then((data) => {
        const valor = Number(data.value ?? data.count);
        if (!isNaN(valor)) {
          setVisitas(valor);
          sessionStorage.setItem("visita_registrada", "true");
        }
      })
      .catch((err) => {
        console.error("Error cargando visitas:", err);
      });
  }, []);

  // Recuperar la sesión guardada al cargar la aplicación.
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem("humo-sagrado-admin-token");
  });

  // Guardar el token cuando el administrador inicia sesión.
  const handleAdminLogin = (token: string) => {
    localStorage.setItem("humo-sagrado-admin-token", token);
    setAdminToken(token);
  };

  // Eliminar el token cuando el administrador cierra sesión.
  const handleAdminLogout = () => {
    localStorage.removeItem("humo-sagrado-admin-token");
    setAdminToken(null);
  };

  const path = window.location.pathname.replace(/\/+$/, "");

  // ADMINISTRACIÓN DE HUMO SAGRADO
  if (path === "/humo-sagrado/admin") {
    if (!adminToken) {
      return <AdminLogin onLogin={handleAdminLogin} />;
    }

    return (
      <AdminPanel
        token={adminToken}
        onLogout={handleAdminLogout}
      />
    );
  }

  // TIENDA HUMO SAGRADO
  if (path === "/humo-sagrado") {
    return (
      <HumoSagrado
        onBack={() => {
          window.location.href = "/";
        }}
      />
    );
  }

  return (
    <main>
      {/* NAVBAR */}

      <nav className="navbar">
        <a href="#inicio" className="logo">DC.</a>

        <div className="nav-links">
          <a href="#sobre-mi">Sobre mí</a>
          <a href="#tecnologias">Tecnologías</a>
          <a href="#proyectos">Proyectos</a>
          <a href="#servicios">Servicios</a>
          <a href="#contacto">Contacto</a>
        </div>
      </nav>

      {/* HERO */}

      <section id="inicio" className="hero">
        <span className="eyebrow">
          FULL STACK DEVELOPER · REMOTE PROFESSIONAL
        </span>

        <h1>
          <span className="hero-greeting">Hola, soy </span>
          <span className="hero-name">Diana Ciganda.</span>
        </h1>

        <h2>
          Desarrollo soluciones digitales
          que generan resultados.
        </h2>

        <p>
          Desarrolladora Full Stack con conocimientos en
          tecnologías web, desarrollo de aplicaciones y
          gestión de soluciones digitales.
        </p>

        <div className="hero-tech">
          <span>React</span>
          <span>Next.js</span>
          <span>TypeScript</span>
          <span>NestJS</span>
          <span>Node.js</span>
          <span>MySQL</span>
          <span>TypeORM</span>
          <span>JavaScript</span>
        </div>

    <div className="hero-buttons">
          <a href="#proyectos" className="btn-primary">
            Ver proyectos <ArrowUpRight size={18} />
          </a>

          <a href="#contacto" className="btn-secondary">
            Contactarme
          </a>

          <a
            href="/cv/CV-Diana-Ciganda-full-stack.pdf?v=2"
            download="CV-Diana-Ciganda-full-stack.pdf"
            className="btn-secondary"
          >
            Descargar CV ↓
          </a>

          <a
            href="/cv/CV-Diana-Ciganda-full-stack.pdf?v=2"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Ver CV ↗
          </a>
        </div>

        {/* REDES SOCIALES */}

        <div className="social-links">
          <a
            href="https://github.com/dianaCiganda"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="currentColor"
            >
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.51-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.8 2.6 3.33 1.98.1-.74.39-1.24.7-1.52-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.11-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.04-1.15 3.04-1.15.61 1.54.23 2.68.12 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.6 5.23-5.09 5.51.4.35.76 1.03.76 2.08v3.07c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </a>

          <a
            href="https://www.linkedin.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
          >
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="currentColor"
            >
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V8.99h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.54V8.99H7.1v11.46ZM22.22 0H1.77C.8 0 0 .77 0 1.72v20.56C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
            </svg>
          </a>

          <a
            href="mailto:dianaciganda@gmail.com"
            aria-label="Email"
          >
            <Mail />
          </a>
        </div>
      </section>

      {/* SOBRE MI */}

      <section id="sobre-mi" className="section">
        <span className="eyebrow">CONOCEME</span>
        <h2>Sobre mí</h2>

        <p>
          Soy Diana Ciganda, desarrolladora Full Stack.
          Me especializo en crear soluciones digitales,
          aplicaciones web y sistemas orientados a
          resolver necesidades reales.
        </p>

        <p>
          También cuento con habilidades para tareas
          administrativas remotas, organización de
          información y gestión digital.
        </p>

        <div className="info-grid">
          <article className="info-card">
            <Code2 />
            <h3>Desarrollo web</h3>
            <p>Frontend y Backend.</p>
          </article>

          <article className="info-card">
            <BriefcaseBusiness />
            <h3>Gestión administrativa</h3>
            <p>Organización y soporte remoto.</p>
          </article>
        </div>
      </section>

      {/* TECNOLOGIAS */}

      <section id="tecnologias" className="section">
        <span className="eyebrow">MI STACK</span>
        <h2>Tecnologías y herramientas</h2>

        <div className="skills-grid">
          {[
            "HTML5",
            "CSS3",
            "Tailwind CSS",
            "JavaScript",
            "TypeScript",
            "React",
            "Next.js",
            "React Router DOM",
            "Vite",
            "Node.js",
            "NestJS",
            "MySQL",
            "SQL",
            "TypeORM",
            "Git",
            "GitHub",
            "Leaflet",
            "React Leaflet",
            "D3-geo",
            "TopoJSON"
          ].map((skill) => (
            <span className="skill" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* PROYECTOS */}

      <section id="proyectos" className="section">
        <span className="eyebrow">MI TRABAJO</span>
        <h2>Proyectos destacados</h2>

        <div className="projects-grid">
          {projects.map((project) => (
            <article
              className="project-card"
              key={project.number}
            >
              <div className="project-image-wrapper">
                <img
                  src={project.image}
                  alt={`Vista previa de ${project.title}`}
                  className="project-image"
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== project.fallbackImage) {
                      target.src = project.fallbackImage;
                    }
                  }}
                />
                <span className="project-badge">
                  {project.number} · {project.category}
                </span>
              </div>

              <div className="project-content">
                <h3>{project.title}</h3>

                <p>{project.description}</p>

                <small>{project.technologies}</small>

                {project.title === "Humo Sagrado" ? (
                  <button
                    type="button"
                    className="project-link"
                    onClick={() => {
                      window.location.href = "/humo-sagrado";
                    }}
                  >
                    Conocer proyecto →
                  </button>
                ) : (
                  <a
                    href={project.url}
                    className="project-link"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visitar proyecto →
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SERVICIOS Y PRESUPUESTOS */}

      <section id="servicios" className="section services-section">
        <span className="eyebrow">QUÉ PUEDO APORTAR</span>
        <h2>Servicios profesionales</h2>

        <p className="services-description">
          Desarrollo soluciones digitales adaptadas a las
          necesidades de cada proyecto, desde páginas web
          hasta tiendas online y aplicaciones.
        </p>

        <div className="info-grid">
          <article className="info-card">
            <Monitor />
            <h3>Desarrollo web</h3>
            <p>
              Sitios web profesionales, landing pages,
              tiendas online y aplicaciones a medida.
            </p>
          </article>

          <article className="info-card">
            <Database />
            <h3>Asistencia administrativa remota</h3>
            <p>
              Gestión de datos, documentación,
              organización digital y soporte administrativo.
            </p>
          </article>
        </div>

        {/* PRESUPUESTOS */}

        <div className="budget-container">
          <span className="eyebrow">PROPUESTAS COMERCIALES</span>

          <h2>Planes y presupuestos</h2>

          <p>
            Conocé las opciones de desarrollo web
            y encontrá la solución ideal para tu proyecto.
          </p>

          <a
            href="/images/banner2.jpeg"
            target="_blank"
            rel="noopener noreferrer"
            className="budget-image-link"
          >
            <img
              src="/images/banner2.jpeg"
              alt="Presupuesto de servicios web de Diana Ciganda"
              className="budget-image"
            />
          </a>

          <a
            href="https://wa.me/5492983351727?text=Hola%2C%20quiero%20consultar%20por%20un%20presupuesto%20web."
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            Solicitar presupuesto <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      {/* CONTACTO */}

      <section id="contacto" className="section contact">
        <span className="eyebrow">HABLEMOS</span>
        <h2>¿Trabajamos juntos?</h2>

        <p>
          Estoy abierta a nuevas oportunidades laborales
          y proyectos profesionales.
        </p>

        <a
          href="https://wa.me/5492983351727"
          target="_blank"
          rel="noreferrer"
          className="btn-primary"
        >
          Escribirme por WhatsApp <ArrowUpRight size={18} />
        </a>
      </section>

      {/* FOOTER */}

      <footer>
        <p>© 2026 Diana Ciganda · Portfolio profesional</p>
        <div className="contador-visitas">
          <span>
            👁️ {visitas !== null ? `${visitas.toLocaleString("es-AR")} visitas` : "Cargando visitas..."}
          </span>
        </div>
      </footer>
    </main>
  );
}

export default App;