MateCode
Aplicación web de gestión de tareas construida con React, TypeScript y Firebase Firestore, pensada para organizar pendientes del día, controlar el avance y mantener un flujo de trabajo claro.
🔗 Producción: `<url-de-produccion-en-vercel>`
Características principales
Autenticación de usuarios: pantallas de inicio de sesión y registro con rutas protegidas y públicas.
Panel de tareas en tiempo real: sincronización con Firestore para crear, editar, completar y eliminar tareas.
Métricas y progreso: resumen de total de tareas, pendientes, completadas, porcentaje de avance y barra de progreso.
Filtros, orden y reordenamiento: filtrado por estado (todas, pendientes, completadas), ordenamiento (más recientes, prioridad, vencimiento o manual) y reordenamiento arrastrando elementos con `@dnd-kit`.
Tema claro y oscuro: selector de tema persistente en `localStorage`.
Notificaciones por email: envío de correos mediante AWS SES desde funciones serverless en Vercel.
Stack tecnológico
Frontend: React, TypeScript, Vite y React Router
Arrastrar y soltar: `@dnd-kit/core`, `@dnd-kit/sortable` y `@dnd-kit/utilities`
Backend y base de datos: Firebase Authentication y Cloud Firestore
Email: AWS SES a través de Vercel Functions
Testing: Vitest y React Testing Library
Estilos: CSS con variables globales
Deploy: Vercel
Arquitectura
```text
Navegador (React + TS)
   │
   ├── Firebase Auth ────────► autenticación de usuarios
   ├── Cloud Firestore ──────► tareas en tiempo real
   └── Vercel Function (/api) ► AWS SES ► email al usuario
```
> Completar con un diagrama o una breve explicación de cómo se comunican las capas (componentes → hooks → servicios → Firebase / API).
Estructura del proyecto
```text
src/
├── assets/        # Recursos estáticos
├── componentes/   # Formulario de tarea, lista ordenable y barra lateral
├── hooks/         # Hooks personalizados (autenticación y gestión de tareas)
├── modulos/       # Módulos del proyecto
├── paginas/       # Vistas principales (Login, Registro, Tareas)
├── rutas/         # Guardas de rutas protegidas y públicas
├── servicios/     # Configuración de Firebase y operaciones de auth/tareas
├── tipos/         # Interfaces y tipos de TypeScript
└── utilidades/    # Funciones auxiliares
```
Puesta en marcha en local
Clonar el repositorio e instalar dependencias:
```bash
   git clone <url-del-repositorio>
   cd <carpeta-del-proyecto>
   npm install
   ```
Configurar las variables de entorno (ver sección siguiente).
Iniciar el servidor de desarrollo:
```bash
   npm run dev
   ```
Ejecutar los tests:
```bash
   npm run test
   ```
Compilar para producción (opcional):
```bash
   npm run build
   ```
Variables de entorno
Crear un archivo `.env.local` en la raíz del proyecto (no se sube al repositorio).
Firebase (cliente):
Variable	Descripción
`VITE_FIREBASE_API_KEY`	API key del proyecto de Firebase
`VITE_FIREBASE_AUTH_DOMAIN`	Dominio de autenticación
`VITE_FIREBASE_PROJECT_ID`	ID del proyecto
`VITE_FIREBASE_STORAGE_BUCKET`	Bucket de almacenamiento
`VITE_FIREBASE_MESSAGING_SENDER_ID`	ID del remitente de mensajería
`VITE_FIREBASE_APP_ID`	ID de la aplicación
AWS SES (solo servidor, configuradas en Vercel):
Variable	Descripción
`AWS_ACCESS_KEY_ID`	Credencial de acceso de AWS
`AWS_SECRET_ACCESS_KEY`	Clave secreta de AWS
`AWS_REGION`	Región donde está configurado SES
`SES_FROM_EMAIL`	Remitente verificado en SES
> Revisar que los nombres coincidan exactamente con los que usa `src/servicios/firebase.ts` y las funciones de `/api`.
Flujo de email
El cliente realiza una petición a la función serverless en Vercel.
La función valida la solicitud y arma el mensaje.
La función envía el correo mediante AWS SES.
Las credenciales de AWS nunca se exponen en el navegador.
> Completar con el evento concreto que dispara el email (por ejemplo, registro, recordatorio de vencimiento, etc.).
Uso de IA
> Documentar en qué partes del proyecto se utilizó IA, con qué herramienta y cómo se revisó o adaptó el resultado.
Nota sobre el navegador
Si utilizás traductores automáticos del navegador en `localhost`, conviene desactivarlos para el sitio o agregar `translate="no"` en el HTML para evitar que se alteren textos de controles o métricas numéricas en pantalla.