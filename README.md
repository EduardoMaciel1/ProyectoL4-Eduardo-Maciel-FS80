# MateCode

Aplicación web para gestionar tareas personales y realizar seguimiento de su progreso.

Construida con React, TypeScript y Firebase, permite crear una cuenta, iniciar sesión y sincronizar tareas en tiempo real.

**Producción:** `https://proyecto-l4-eduardo-maciel-fs-80.vercel.app/`

---

## Características

- Registro e inicio de sesión con Firebase Authentication.
- Inicio de sesión mediante correo electrónico y Google.
- Rutas públicas y protegidas.
- Creación, edición, eliminación y completado de tareas.
- Sincronización de tareas en tiempo real con Cloud Firestore.
- Filtros por estado y clasificación de tareas.
- Reordenamiento visual mediante arrastrar y soltar.
- Resumen de tareas totales, pendientes y completadas.
- Interfaz adaptable a escritorio y dispositivos móviles.

## Tecnologías

| Área | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript y Vite |
| Navegación | React Router |
| Base de datos | Firebase Cloud Firestore |
| Autenticación | Firebase Authentication |
| Arrastrar y soltar | `@dnd-kit` |
| Testing | Vitest y React Testing Library |
| Deploy | Vercel |

## Arquitectura

```text
Navegador
   │
   ├── React + React Router
   │      └── páginas, componentes y rutas
   │
   └── Servicios
          ├── Firebase Authentication
          └── Cloud Firestore
```

## Estructura del proyecto

```text
src/
├── assets/          Recursos estáticos
├── componentes/     Componentes reutilizables
├── hooks/           Hooks de autenticación y tareas
├── modulos/         Módulos de la aplicación
├── paginas/         Pantallas principales
├── rutas/           Rutas públicas y protegidas
├── servicios/       Integraciones con Firebase
├── tipos/           Tipos e interfaces de TypeScript
└── utilidades/      Funciones auxiliares
```

## Requisitos

- Node.js 18 o superior.
- Una cuenta de Firebase.
- Una cuenta de Vercel para el despliegue, opcional para desarrollo local.

## Ejecución local

1. Clona el repositorio:

   ```bash
   git clone <url-del-repositorio>
   cd task-manager
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Crea el archivo de variables de entorno:

   ```bash
   copy .env.example .env.local
   ```

4. Completa las variables descritas a continuación y ejecuta la aplicación:

   ```bash
   npm run dev
   ```

La aplicación estará disponible en la dirección que indique Vite, normalmente `http://localhost:5173`.

## Variables de entorno

Copia `.env.example` como `.env.local` y configura las variables del proyecto de Firebase:

| Variable | Descripción |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | API key del proyecto de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de almacenamiento |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | ID del remitente de mensajería |
| `VITE_FIREBASE_APP_ID` | ID de la aplicación |

Estas variables deben configurarse también en el panel de entorno de Vercel antes de realizar el despliegue.

## Scripts disponibles

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Verifica TypeScript y genera la compilación de producción |
| `npm run preview` | Previsualiza la compilación local |
| `npm run test` | Ejecuta las pruebas una vez |
| `npm run test:watch` | Ejecuta las pruebas en modo observación |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |

## Pruebas

Ejecuta la suite de pruebas con:

```bash
npm run test
```

## Compilación

```bash
npm run build
```

Los archivos listos para publicar se generan en `dist/`.