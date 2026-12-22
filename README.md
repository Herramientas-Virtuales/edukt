<p align="center">
  <img src="public/edukt-logo-eslogan.png" alt="edukt · Inteligencia Educativa" width="360"/>
</p>

<p align="center">
  <b>Plataforma de educación superior con IA.</b><br/>
  Convierte cualquier tema o documento en una clase interactiva, con un profesor de IA y compañeros que aprenden contigo.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licencia-MIT-green.svg?style=flat-square" alt="Licencia: MIT"/></a>
  <a href="https://github.com/THU-MAIC/OpenMAIC"><img src="https://img.shields.io/badge/Basado%20en-OpenMAIC-245fe8?style=flat-square" alt="Basado en OpenMAIC"/></a>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Idiomas-ES%20%C2%B7%20EN-102440?style=flat-square" alt="Español e inglés"/>
</p>

> **edukt está construido sobre [OpenMAIC](https://github.com/THU-MAIC/OpenMAIC)** (Open Multi-Agent Interactive Classroom), el proyecto de código abierto del grupo THU-MAIC de la Universidad de Tsinghua. Todo el motor de generación de clases, el aula multiagente y la persistencia provienen de OpenMAIC; edukt añade una identidad propia y una experiencia pensada para instituciones de educación superior. Ver [Créditos](#-créditos-y-licencia).

---

<p align="center">
  <img src=".github/readme/landing.jpg" alt="Portada pública de edukt" width="860"/>
</p>

## ¿Qué es edukt?

edukt transforma un tema, unos apuntes o un PDF en una clase completa en minutos: diapositivas, explicaciones en voz alta, pizarrón, cuestionarios, simulaciones interactivas y proyectos guiados. Un profesor de IA dirige la clase y compañeros virtuales preguntan, debaten y responden junto al estudiante.

### Funcionalidades

| | |
| --- | --- |
| **Clases generadas con IA** | Describe un tema o sube tu material; edukt propone el esquema y construye cada escena. |
| **Aula multiagente** | Profesor y compañeros de IA que explican, dibujan en el pizarrón y conversan en tiempo real. |
| **Tipos de escena** | Diapositivas, cuestionarios, simulaciones HTML interactivas y aprendizaje basado en proyectos. |
| **Biblioteca de cursos** | Categorías con color e icono propios, búsqueda, orden y portadas con un estándar visual. |
| **Bilingüe** | Interfaz en español e inglés; las clases se generan en el idioma de la solicitud. |
| **Tu infraestructura** | Se despliega en tus servidores, con PostgreSQL y el proveedor de IA que prefieras. |

## Capturas

<p align="center">
  <img src=".github/readme/app-biblioteca.jpg" alt="Biblioteca de cursos en /app" width="860"/>
</p>

<p align="center">
  <img src=".github/readme/app-crear-curso.jpg" alt="Ventana para crear un curso" width="620"/>
  &nbsp;
  <img src=".github/readme/app-movil.jpg" alt="edukt en el teléfono" width="200"/>
</p>

<p align="center">
  <img src=".github/readme/landing-plataforma.jpg" alt="Sección de plataforma de la portada" width="860"/>
</p>

## Lo que edukt añade a OpenMAIC

- **Identidad edukt:** logo, isotipo, paleta (#245fe8 y #102440), favicon e Inter como tipografía de diapositivas y pizarrón.
- **Portada pública en `/`** con diseño editorial, parallax y una sección de biblioteca; la plataforma vive en `/app`.
- **Biblioteca en `/app`:** barra de navegación, ventana "Crear curso" con las especificaciones del curso, categorías con color e icono (tabla `folder_appearance`) y tarjetas con portada.
- **Estándar de portadas de curso** (`components/course-cover/`): 16:9, color y motivo por categoría, título en Inter.
- **Idiomas:** solo español (por defecto) e inglés visibles; el resto de traducciones de OpenMAIC se conservan ocultas.

## Inicio rápido

Requisitos: **Node.js 22.19 o superior**, **pnpm 10** y **PostgreSQL 16**.

```bash
git clone https://github.com/Herramientas-Virtuales/edukt.git
cd edukt
pnpm install

cp .env.example .env.local            # define DATABASE_URL y OPENAI_API_KEY
cp openmaic.example.yml openmaic.yml  # proveedores y modelos de IA

pnpm dev
```

- Portada: <http://localhost:3000>
- Plataforma: <http://localhost:3000/app>

Para la voz del profesor sin costo, declara en `openmaic.yml` un proveedor con `preset: browser-native-tts` y asígnalo al slot `tts`. Antes de exponer el servidor a una red, define `ACCESS_CODE` en `.env.local`.

La guía técnica completa (Docker, despliegue, proveedores, almacenamiento, configuración avanzada) sigue disponible en **[README-OpenMAIC.md](README-OpenMAIC.md)** y en [`packages/docs`](packages/docs/content/docs).

## Dónde está la personalización

| Ruta | Contenido |
| --- | --- |
| `lib/brand/` | Marca, rutas, configuración de la portada y tema de portadas por categoría |
| `components/landing/` | Portada pública en `/` |
| `components/home/` | Biblioteca, navegación y ventana de creación en `/app` |
| `components/course-cover/` | Componente del estándar de portadas |
| `public/` y `herramientas/` | Logos, imágenes de la portada y archivos fuente de la marca |

## Mantenerse al día con OpenMAIC

El remoto `upstream` apunta al repositorio original para incorporar sus mejoras:

```bash
git remote add upstream https://github.com/THU-MAIC/OpenMAIC.git   # una sola vez
git fetch upstream
git merge upstream/main
```

## 🙏 Créditos y licencia

edukt es un proyecto derivado de **[OpenMAIC](https://github.com/THU-MAIC/OpenMAIC)**, desarrollado por el grupo **THU-MAIC** de la Universidad de Tsinghua y su comunidad de colaboradores. Gracias a su equipo por publicar el proyecto como código abierto.

Si usas este trabajo en investigación, cita el artículo de OpenMAIC:

```bibtex
@Article{JCST-2509-16000,
  title = {From MOOC to MAIC: Reimagine Online Teaching and Learning through LLM-driven Agents},
  journal = {Journal of Computer Science and Technology},
  year = {2026},
  issn = {1000-9000(Print) /1860-4749(Online)},
  doi = {10.1007/s11390-025-6000-0},
  url = {https://jcst.ict.ac.cn/en/article/doi/10.1007/s11390-025-6000-0},
  author = {Ji-Fan Yu and Daniel Zhang-Li and Zhe-Yuan Zhang and Yu-Cheng Wang and Hao-Xuan Li and Joy Jia Yin Lim and Zhan-Xin Hao and Shang-Qing Tu and Lu Zhang and Xu-Sheng Dai and Jian-Xiao Jiang and Shen Yang and Fei Qin and Ze-Kun Li and Xin Cong and Bin Xu and Lei Hou and Man-Li Li and Juan-Zi Li and Hui-Qin Liu and Yu Zhang and Zhi-Yuan Liu and Mao-Song Sun}
}
```

Este repositorio se distribuye bajo la **[Licencia MIT](LICENSE)**, que conserva el aviso de copyright original de OpenMAIC. Los paquetes incluidos con licencia propia mantienen sus términos:

- `packages/mathml2omml`: [LGPL-3.0-or-later](packages/mathml2omml/LICENSE)
- `packages/pptxgenjs`: [MIT](packages/pptxgenjs/package.json) (terceros)
