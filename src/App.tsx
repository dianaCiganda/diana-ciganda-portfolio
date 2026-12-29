import "./styles/global.css";
import { useState, useEffect } from "react";
import HumoSagrado from "../src/proyects/HumoSagrado";
import AdminLogin from "./admin/AdminLogin";
import AdminPanel from "./admin/AdminPanel";

import {
  Mail,
  Code2,
  Server,
  Monitor,
  Layers,
  ArrowUpRight,
  X,
  AlertCircle,
  Sparkles
} from "lucide-react";

interface Project {
  number: string;
  title: string;
  category: string;
  image: string;
  fallbackImage: string;
  description: string;
  problem: string;
  architecture: string;
  technologies: string;
  url?: string;
}

const projects: Project[] = [
  {
    number: "01",
    title: "Humo Sagrado",
    category: "E-commerce",
    image: "/images/humo.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
    description:
      "Tienda online con catálogo de productos, carrito de compras y administración de pedidos.",
    problem:
      "Los emprendimientos de sahumos y aromaterapia suelen gestionar sus ventas de forma manual mediante mensajes dispersos, lo que dificulta el control del inventario, la actualización de precios y el seguimiento ordenado de cada pedido recibido.",
    architecture:
      "Aplicación Full Stack desacoplada. El frontend está construido con React, TypeScript y CSS3, integrado mediante enrutamiento interno (/humo-sagrado) y una vista protegida (/humo-sagrado/admin) autenticada por token en localStorage. El backend opera sobre Node.js y NestJS bajo una arquitectura modular REST API, conectándose mediante TypeORM a una base de datos relacional MySQL para gestionar catálogo, carritos y pedidos.",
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
    problem:
      "Un investigador especializado en ecología marina y modelado de redes tróficas necesitaba centralizar su producción científica, trayectoria y áreas de estudio en una plataforma digital moderna, accesible y capaz de representar datos geográficos de forma visual e interactiva.",
    architecture:
      "Single Page Application (SPA) desarrollada con React 19, JavaScript y Vite para garantizar tiempos de carga óptimos y navegación fluida mediante React Router DOM. Para la visualización cartográfica y geoespacial se integraron Leaflet y React Leaflet junto con D3-geo y TopoJSON, permitiendo renderizar mapas interactivos ligeros y precisos sobre una interfaz responsiva construida con HTML5 y CSS3.",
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
    problem:
      "Un estudio de maquillaje y peinado profesional carecía de presencia web propia para exhibir su catálogo de servicios, mostrar su portafolio visual y facilitar el contacto directo para reservas desde dispositivos móviles.",
    architecture:
      "Sitio web estático de alto rendimiento desarrollado con HTML5, CSS3 y JavaScript puro, priorizando una arquitectura ligera sin dependencias pesadas. El diseño sigue un enfoque Mobile-First optimizado para la carga rápida de galerías visuales y conversión directa hacia canales de reserva, desplegado en la red edge de Vercel.",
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
    problem:
      "Las redes de ayuda comunitaria y bancos de tiempo enfrentan dificultades para coordinar voluntariado, registrar horas intercambiadas de forma transparente y conectar personas que ofrecen habilidades con quienes necesitan asistencia.",
    architecture:
      "Plataforma web Full Stack desarrollada colaborativamente con control de versiones en Git/GitHub. El cliente está implementado en React y JavaScript, comunicándose con una API REST construida en NestJS, Node.js y TypeScript. La persistencia de datos se resuelve con MySQL y TypeORM, incorporando autenticación y autorización basada en JWT para proteger las cuentas de usuario, los saldos de horas y la gestión de iniciativas.",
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
    problem:
      "Un emprendimiento de accesorios artesanales necesitaba escalar sus ventas permitiendo a los clientes filtrar productos, visualizar promociones y armar pedidos sin fricciones, al mismo tiempo que requería un sistema autogestionable para subir fotos y actualizar stock sin depender de soporte técnico.",
    architecture:
      "Aplicación Full Stack desarrollada sobre Next.js, React y TypeScript con estilos utilitarios en Tailwind CSS, desplegada en Vercel. Utiliza MySQL para el almacenamiento estructurado de productos, categorías y precios promocionales, e integra Cloudinary como servicio CDN en la nube para la subida, optimización y entrega rápida de imágenes desde el panel administrativo. El flujo de compra finaliza generando un resumen estructurado hacia la API de WhatsApp.",
    technologies:
      "Next.js · React · TypeScript · Tailwind CSS · MySQL · Cloudinary · Vercel",
    url: "https://coquitas-accesorios.vercel.app"
  },
  {
    number: "06",
    title: "Tarot Rider-Waite con IA",
    category: "Aplicación web & IA",
    image: "/images/arcanum.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1600429991827-5224817554f8?auto=format&fit=crop&w=900&q=80",
    description:
      "Aplicación web interactiva de lectura de Tarot Rider-Waite (78 cartas completas) asistida por Inteligencia Artificial, con mezclado aleatorio, animaciones 3D e integración directa con WhatsApp para consultas privadas.",
    problem:
      "Las consultas de tarot tradicionales requieren disponibilidad sincrónica o plataformas complejas, mientras que las tiradas automatizadas genéricas suelen carecer de contexto interpretativo personalizado y de una experiencia visual inmersiva en el navegador.",
    architecture:
      "Aplicación web interactiva construida con Next.js, React, TypeScript y Tailwind CSS en Vercel. Implementa algoritmos de barajado aleatorio sobre la baraja completa de 78 cartas Rider-Waite (incluyendo posición derecha e invertida) combinados con animaciones CSS 3D para el volteo de cartas. Las interpretaciones dinámicas se generan conectando con la API de Gemini AI mediante prompts estructurados según la tirada seleccionada, complementado con enlace directo a WhatsApp.",
    technologies:
      "Next.js · React · TypeScript · Tailwind CSS · Gemini AI · Vercel",
    url: "https://tarot.dianaciganda.com.ar"
  }
];

function App() {
  const [visitas, setVisitas] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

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

  // Cerrar el modal con la tecla Escape y bloquear scroll del body
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };

    if (selectedProject) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject]);

  // Contador de visitas del portfolio
  useEffect(() => {
    const yaContado = sessionStorage.getItem("visita_registrada");
    const endpoint = yaContado ? "get" : "hit";

    fetch(
      `https://countapi.mileshilliard.com/api/v1/${endpoint}/dianaciganda-portfolio`
    )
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

    return <AdminPanel token={adminToken} onLogout={handleAdminLogout} />;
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
        <a href="#inicio" className="logo">
          DC.
        </a>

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
          FULL STACK WEB DEVELOPER · FRONTEND & BACKEND
        </span>

        <h1>
          <span className="hero-greeting">Hola, soy </span>
          <span className="hero-name">Diana Ciganda.</span>
        </h1>

        <h2>
          Diseño y desarrollo aplicaciones web modernas, escalables y orientadas a resultados.
        </h2>

        <p>
          Desarrolladora Web Full Stack especializada en interfaces intuitivas,
          arquitecturas backend robustas y soluciones digitales de extremo a extremo.
          Transformo ideas y requerimientos de negocio en productos web funcionales,
          responsivos y listos para producción.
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
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.51-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.8 2.6 3.33 1.98.1-.74.39-1.24.7-1.52-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.11-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.04-1.15 3.04-1.15.61 1.54.23 2.68.12 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.6 5.23-5.09 5.51.4.35.76 1.03.76 2.08v3.07c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </a>

          <a
            href="https://www.linkedin.com/in/dianaciganda/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V8.99h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.54V8.99H7.1v11.46ZM22.22 0H1.77C.8 0 0 .77 0 1.72v20.56C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
            </svg>
          </a>

          <a href="mailto:dianaciganda@gmail.com" aria-label="Email">
            <Mail />
          </a>
        </div>
      </section>

      {/* SOBRE MI */}

      <section id="sobre-mi" className="section">
        <span className="eyebrow">PERFIL PROFESIONAL</span>
        <h2>Sobre mí</h2>

        <p>
          Soy Diana Ciganda, Desarrolladora Web Full Stack con fuerte enfoque en
          Frontend, diseño de interfaces (UI) y arquitectura de aplicaciones web.
          Formada en el Clúster Tecnológico de Tandil y certificada en Scrum
          Fundamentals, desde 2024 desarrollo soluciones digitales a medida que
          combinan código limpio, rendimiento y una experiencia de usuario cuidada.
        </p>

        <p>
          Participo en todo el ciclo de vida del software: desde el diseño visual,
          el modelado de bases de datos relacionales y la construcción de APIs REST,
          hasta la integración con servicios en la nube, inteligencia artificial y
          despliegue continuo en producción. Me adapto con facilidad a equipos
          ágiles y entornos remotos, aportando pensamiento analítico y resolución
          práctica de problemas.
        </p>

        <div className="info-grid">
          <article className="info-card">
            <Code2 />
            <h3>Desarrollo Frontend & UI</h3>
            <p>
              Construcción de interfaces responsivas, dinámicas y accesibles con
              React, Next.js, TypeScript, Tailwind CSS y visualización de datos.
            </p>
          </article>

          <article className="info-card">
            <Server />
            <h3>Backend, APIs & Bases de Datos</h3>
            <p>
              Diseño de servidores modulares con Node.js y NestJS, autenticación
              JWT, ORM con TypeORM y persistencia relacional en MySQL.
            </p>
          </article>
        </div>
      </section>

      {/* TECNOLOGIAS */}

      <section id="tecnologias" className="section">
        <span className="eyebrow">MI STACK</span>
        <h2>Tecnologías y herramientas</h2>

        <p>
          Conjunto de lenguajes, frameworks, librerías y herramientas que utilizo
          para construir aplicaciones web completas, mantenibles y optimizadas.
        </p>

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

        <p>
          Selección de aplicaciones web, plataformas Full Stack y sitios interactivos
          desarrollados para resolver problemáticas reales. Explorá cada caso para
          conocer el problema abordado y su arquitectura técnica.
        </p>

        <div className="projects-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.number}>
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

                <div className="project-actions">
                  <button
                    type="button"
                    className="project-detail-btn"
                    onClick={() => setSelectedProject(project)}
                  >
                    Problema y arquitectura
                  </button>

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
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* MODAL DETALLE DE PROYECTO (PROBLEMA + ARQUITECTURA) */}
      {selectedProject && (
        <div
          className="project-modal-backdrop"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <div
            className="project-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="project-modal-close"
              onClick={() => setSelectedProject(null)}
              aria-label="Cerrar detalle del proyecto"
            >
              <X size={20} />
            </button>

            <span className="eyebrow">
              {selectedProject.number} · {selectedProject.category}
            </span>
            <h3 id="modal-project-title">{selectedProject.title}</h3>

            <div className="project-modal-section">
              <div className="project-modal-heading">
                <AlertCircle size={18} />
                <h4>Descripción del Problema</h4>
              </div>
              <p>{selectedProject.problem}</p>
            </div>

            <div className="project-modal-section">
              <div className="project-modal-heading">
                <Layers size={18} />
                <h4>Arquitectura Técnica</h4>
              </div>
              <p>{selectedProject.architecture}</p>
            </div>

            <div className="project-modal-tech">
              {selectedProject.technologies.split(" · ").map((tech) => (
                <span key={tech} className="skill">
                  {tech}
                </span>
              ))}
            </div>

            <div className="project-modal-footer">
              {selectedProject.title === "Humo Sagrado" ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    window.location.href = "/humo-sagrado";
                  }}
                >
                  Abrir tienda demo <ArrowUpRight size={18} />
                </button>
              ) : (
                <a
                  href={selectedProject.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                >
                  Visitar sitio en vivo <ArrowUpRight size={18} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SERVICIOS Y PRESUPUESTOS */}

      <section id="servicios" className="section services-section">
        <span className="eyebrow">SOLUCIONES A MEDIDA</span>
        <h2>Servicios de desarrollo web</h2>

        <p className="services-description">
          Acompaño a empresas, profesionales y emprendimientos en el diseño,
          desarrollo y puesta en marcha de productos digitales de alto impacto,
          adaptados a los objetivos de cada proyecto.
        </p>

        <div className="info-grid">
          <article className="info-card">
            <Monitor />
            <h3>Sitios Web & E-commerce</h3>
            <p>
              Desarrollo de landing pages de alta conversión, sitios
              institucionales y tiendas online autogestionables con catálogos,
              paneles de administración y pedidos integrados.
            </p>
          </article>

          <article className="info-card">
            <Sparkles />
            <h3>Aplicaciones Web Full Stack</h3>
            <p>
              Creación de plataformas a medida con frontend en React/Next.js,
              APIs REST en NestJS, bases de datos MySQL e integración con
              servicios externos e Inteligencia Artificial.
            </p>
          </article>
        </div>

        {/* PRESUPUESTOS */}

        <div className="budget-container">
          <span className="eyebrow">PROPUESTAS COMERCIALES</span>

          <h2>Planes y presupuestos</h2>

          <p>
            Conocé las opciones de desarrollo web y encontrá la solución técnica
            ideal para escalar tu presencia digital.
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
          Estoy disponible para sumarme a equipos de desarrollo Full Stack o
          Frontend de forma remota, así como para llevar adelante nuevos
          proyectos web a medida.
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
        <p>© 2026 Diana Ciganda · Full Stack Web Developer</p>
        <div className="contador-visitas">
          <span>
            👁️{" "}
            {visitas !== null
              ? `${visitas.toLocaleString("es-AR")} visitas`
              : "Cargando visitas..."}
          </span>
        </div>
      </footer>
    </main>
  );
}

export default App;