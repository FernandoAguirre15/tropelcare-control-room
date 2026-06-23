# TropelCare Control Room

## Integrantes
<!-- Agrega nombre y código de cada integrante aquí -->
- Integrante A — código
- Integrante B — código
- Integrante C — código

## Stack
React 18 · TypeScript estricto · Vite · React Router · Tailwind CSS · Axios

## Instalación

```bash
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz (no lo subas al repo):

```env
VITE_API_BASE_URL=https://<backend-url>/api/v1
```

## Comandos

```bash
npm run dev        # Servidor de desarrollo
npm run build      # Build de producción
npm run preview    # Preview del build
npm run typecheck  # Verifica tipos sin compilar
```

## Deploy

<!-- Agrega el link del deploy aquí -->
[Ver deploy →](https://...)

## Decisiones técnicas

- **AbortController en cada request de Tropeles**: cancela la request anterior cuando cambian filtros rápidamente, evitando race conditions donde una respuesta antigua sobreescribe una nueva.
- **Infinite scroll con IntersectionObserver**: un sentinel `<div>` al final del feed activa la carga automática sin librerías externas.
- **Deduplicación por ID en el feed**: un `Set` de IDs vistos evita que items repetidos aparezcan si el cursor devuelve overlaps.
- **Estado en URL (useSearchParams)**: todos los filtros y página se persisten en la URL. Recargar o compartir la URL restaura exactamente el mismo estado.
- **Scrollytelling con IntersectionObserver + CSS Scroll-driven Animations**: la lógica base usa IntersectionObserver (soporte universal); si el navegador soporta `animation-timeline: scroll()` se activan animaciones CSS nativas como mejora progresiva.
- **`prefers-reduced-motion`**: todas las animaciones se desactivan vía CSS global cuando el usuario lo solicita.
- **Navegación por teclado en Story**: cada etapa es `focusable` con `tabIndex` y el progreso se anuncia via `aria-live`.
