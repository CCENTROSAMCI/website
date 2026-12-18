# CCENTROSAMCI · Sitio web oficial

Sitio oficial de **CCENTROSAMCI**, pioneros en extintores y protección contra incendios en Honduras desde 1973.
Dominio: **https://www.centrosamci.com**

- Bilingüe: español en `/` e inglés en `/en/`, con etiquetas `hreflang` para Google.
- Hecho con **Jekyll**, que GitHub Pages compila solo: no hay que instalar nada para publicar.
- Formularios con **FormSubmit**. El de cotización calcula la prioridad del prospecto (ALTA, MEDIA o BAJA).
- Portal de contenidos con **Pages CMS** para publicar blogs, noticias y productos sin tocar código.

---

## 0. Vista previa actual

Mientras el proyecto está en desarrollo, el sitio se ve en **https://ccentrosamci.github.io/website/**.
En este modo, Google no indexa el sitio (`preview: true`).

**Para el lanzamiento en www.centrosamci.com:**
1. En `_config.yml` cambie:
   - `url: "https://www.centrosamci.com"`
   - `baseurl: ""`
   - `preview: false`
2. Cree el archivo `CNAME` con el texto `www.centrosamci.com`.
3. Configure los DNS en GoDaddy (ver sección 1).

## 1. Publicar el sitio en GitHub Pages

1. En GitHub abra **Settings → Pages**.
2. En *Build and deployment* elija **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. Al lanzar: en *Custom domain* escriba `www.centrosamci.com` y guarde (junto con el archivo `CNAME`).
4. Cuando el certificado esté listo, active **Enforce HTTPS**.

### DNS en GoDaddy

| Tipo  | Nombre | Valor                      |
|-------|--------|----------------------------|
| CNAME | www    | `<usuario-de-github>.github.io` |
| A     | @      | 185.199.108.153            |
| A     | @      | 185.199.109.153            |
| A     | @      | 185.199.110.153            |
| A     | @      | 185.199.111.153            |

Con esto, `centrosamci.com` redirige a `www.centrosamci.com`.

## 2. Activar los formularios (una sola vez)

Los formularios envían los datos al correo definido en `_data/company.yml` → `form_email`.

1. Cambie `form_email` por el correo de ventas real.
2. Ya con el sitio publicado, envíe un formulario de prueba.
3. FormSubmit manda un correo de **activación** a esa dirección. Ábralo y confirme.
4. Desde ese momento, cada solicitud llega a la bandeja como una tabla.

**Cómo filtrar prospectos:** el asunto de cada cotización empieza con la prioridad, por ejemplo
`[ALTA] Solicitud de cotización · Banco Demo · 14 u.`
Puede crear una regla en su correo que marque o reenvíe los mensajes que empiezan con `[ALTA]`.

La prioridad suma puntos según:
- el plazo de compra,
- el tipo de cliente,
- si indicó empresa o RTN,
- la cantidad de unidades,
- si tiene una inspección de Bomberos próxima,
- si necesita un sistema contra incendio.

> Consejo: en https://formsubmit.co puede cambiar el correo por un alias aleatorio para que no quede visible en el código del sitio.

## 3. Portal de contenidos: blogs, noticias y productos

1. Entre a **https://app.pagescms.org** (o a `www.centrosamci.com/admin/`).
2. Inicie sesión con GitHub y abra este repositorio.
3. Verá estas secciones:
   - **📰 Blog y noticias (Español / English):** cree una entrada y elija la sección *blog* o *noticias*.
   - **🧯 Productos (Español / English):** agregue o edite productos, fotografías, capacidades y marcas.
   - **🏦 Clientes (logos):** suba los logos de bancos y empresas para la sección «Quienes confían en nosotros».
   - **🏢 Datos de la empresa:** teléfonos, direcciones, horarios, WhatsApp y redes.
4. Al guardar, el cambio se publica solo en 1 o 2 minutos.

**Traducciones:** si una entrada existe en los dos idiomas, escriba la misma *clave de traducción* (`ref`) en ambas. Así el botón «English / Español» lleva de una a otra.

Las imágenes que suba se guardan en `assets/uploads/`.

## 4. Editar textos del sitio

Todos los textos de las secciones (inicio, nosotros, servicios, preguntas frecuentes, formularios…) están en
**`_data/i18n.yml`**, en dos bloques: `es:` (español) y `en:` (inglés).

## 5. Fotografías

Las fotografías de productos están en `assets/img/products/` (formato WebP, sin fondo). Los productos que aún no tienen foto (agente limpio, espuma AFFF y señalización) muestran una ilustración hasta que se les suba una.

| Dónde | Cómo |
|---|---|
| Productos | Campo «Fotografía principal» del producto en el portal; «Más fotografías» crea la galería de la ficha |
| Foto en «Nosotros» | Súbala a `assets/uploads/` y quite el `#` de la línea `photo:` en `nosotros/index.html` y `en/about/index.html` |
| Blog y noticias | Campo «Imagen de portada» en el portal (horizontal, 1200 × 675 px) |

Recomendación: WebP o PNG sin fondo para productos (hasta 300 KB); JPG para portadas del blog.

## 6. Estructura del proyecto

```
_config.yml          Configuración (dominio, idiomas, rutas)
_data/
  i18n.yml           Todos los textos en español e inglés
  company.yml        Teléfonos, sedes, WhatsApp, redes, correo de formularios
  clients.yml        Logos de clientes
_layouts/            Plantillas de cada tipo de página
_includes/           Piezas reutilizables (cabecera, pie, tarjetas, íconos…)
_posts/es, _posts/en Blog y noticias
_products/es, _products/en  Catálogo de productos
assets/css/main.css  Diseño
assets/js/main.js    Menú, animaciones, filtros y lógica del formulario
assets/img/brand/    Logos oficiales (SVG)
.pages.yml           Configuración del portal de contenidos
```

## 7. SEO incluido

- Título y descripción únicos por página, con palabras clave locales (extintores Honduras, Tegucigalpa, San Pedro Sula, NFPA 10).
- `hreflang` español/inglés, URL canónica, Open Graph y Twitter Cards con imagen.
- Datos estructurados (schema.org):
  - `Organization` y `LocalBusiness` para cada sede
  - `Product`, `Service`, `BlogPosting`, `FAQPage` y `BreadcrumbList`
- `sitemap.xml` con versiones alternas por idioma, `robots.txt` y RSS (`/feed.xml`, `/en/feed.xml`).

**Después de publicar:**
1. Registre el sitio en **Google Search Console** y envíe `https://www.centrosamci.com/sitemap.xml`.
2. Cree o reclame el **Perfil de Empresa en Google** (Google Maps) para cada sede, con el mismo nombre, dirección y teléfono que aparecen en el sitio.

## 8. Ver el sitio en su computadora (opcional)

```bash
gem install jekyll -v 3.10.0 && gem install webrick kramdown-parser-gfm
```

```bash
jekyll serve
```

Luego abra http://localhost:4000
