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
   │
   └── API de Vercel
          ├── verifica la sesión y obtiene las tareas del usuario
          └── AWS SES envía el resumen por correo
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

4. Completa las variables descritas a continuación. Para probar también el endpoint de correo, ejecuta las funciones locales de Vercel:

   ```bash
   npx vercel dev
   ```

Vercel CLI inicia la aplicación y las funciones de `api/`. `npm run dev` inicia solo el frontend de Vite.

## Variables de entorno

Copia `.env.example` como `.env.local`. Configura las variables de Firebase para el frontend y las credenciales de servidor para el envío de correo:

| Variable | Descripción |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | API key del proyecto de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de almacenamiento |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | ID del remitente de mensajería |
| `VITE_FIREBASE_APP_ID` | ID de la aplicación |
| `AWS_REGION` | Región donde está configurado Amazon SES |
| `AWS_ACCESS_KEY_ID` | Access key de un usuario IAM limitado a enviar con SES |
| `AWS_SECRET_ACCESS_KEY` | Secret key de ese usuario IAM |
| `AWS_SES_FROM_EMAIL` | Dirección verificada en Amazon SES |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | JSON de la cuenta de servicio para verificar usuarios y leer sus tareas |

Las variables sin prefijo `VITE_` se usan solo en el backend. Configúralas en las variables de entorno de Vercel y nunca incluyas sus valores en el frontend ni en el repositorio. En SES sandbox, el destinatario también debe estar verificado; para enviar a otros usuarios, solicita acceso de producción en SES.

Para habilitar el envío:

1. En IAM, crea credenciales para un usuario dedicado con permiso únicamente para `ses:SendEmail` sobre la identidad verificada. No uses las credenciales de la cuenta raíz.
2. Usa la región donde verificaste el remitente y configura `AWS_REGION` y `AWS_SES_FROM_EMAIL`.
3. En Firebase Console, genera una clave de cuenta de servicio y guarda el JSON completo en `FIREBASE_SERVICE_ACCOUNT_JSON`, tanto en `.env.local` como en las variables del proyecto en Vercel. Esta credencial es privada; no la subas a GitHub ni la pongas en una variable `VITE_`.
4. Ejecuta `npx vercel dev` para probar localmente. En producción, agrega todas las variables en Vercel y vuelve a desplegar.

El endpoint valida el token de Firebase y consulta solo tareas cuyo `usuarioId` coincide con el usuario autenticado. Si SES está en sandbox, verifica también el correo destinatario en SES antes de probar.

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