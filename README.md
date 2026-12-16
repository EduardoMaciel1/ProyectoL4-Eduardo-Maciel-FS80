# MateCode

Aplicación web para gestionar tareas personales y realizar seguimiento de su progreso.

Construida con React, TypeScript y Firebase, permite crear una cuenta, iniciar sesión y sincronizar tareas en tiempo real.

**Producción:** [https://proyecto-l4-eduardo-maciel-fs-80.vercel.app/](https://proyecto-l4-eduardo-maciel-fs-80.vercel.app/)

---

## Características

- Registro e inicio de sesión con Firebase Authentication.
- Inicio de sesión mediante correo electrónico y Google.
- Verificación de correo electrónico con Firebase Authentication.
- Rutas públicas y protegidas, con vistas separadas para Dashboard y Mis tareas.
- Creación, edición, eliminación y completado de tareas.
- Sincronización de tareas en tiempo real con Cloud Firestore.
- Filtros por estado y clasificación de tareas.
- Reordenamiento visual mediante arrastrar y soltar.
- Resumen de tareas totales, pendientes y completadas.
- Interfaz adaptable a escritorio y dispositivos móviles.

## Capturas

### Dashboard (resumen y creación de tareas)

![Dashboard con resumen de tareas y formulario](./docs/capturas/dashboard.png)

### Mis tareas (listado, filtros y reordenamiento)

![Vista de Mis tareas con filtros, prioridades y drag and drop](./docs/capturas/mis-tareas.png)

### Resumen enviado por email con AWS SES

![Correo recibido con el resumen de tareas mediante Amazon SES](./docs/capturas/email-resumen.png)

## Tecnologías

| Área | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript y Vite |
| Navegación | React Router |
| Base de datos | Firebase Cloud Firestore |
| Autenticación | Firebase Authentication y Firebase Admin |
| Email serverless | Vercel Functions y AWS SES (`@aws-sdk/client-ses`) |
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

### Decisiones arquitectónicas

- **Arquitectura por capas:** se separaron vistas (`paginas/`), interfaz (`componentes/`), estado compartido (`modulos/` y `hooks/`), acceso a datos externos (`servicios/`), tipos (`tipos/`) y utilidades puras (`utilidades/`) para evitar lógica de Firebase dentro de los componentes de React y facilitar los tests con mocks.
- **Separación de contexto y provider:** `authContext.ts` y `AuthProvider.tsx` se mantienen separados del hook `useAuth.ts` para conservar compatibilidad con Fast Refresh y mantener una única fuente de verdad del estado de sesión (`usuario`, `emailVerificado`, `cargando`).
- **Backend serverless para operaciones sensibles:** el envío con AWS SES y la lectura administrativa se ejecutan en `api/enviar-resumen.ts` (Vercel Function) para que ninguna credencial de AWS ni la cuenta de servicio de Firebase quede expuesta en el bundle del navegador.
- **Sincronización en tiempo real y ordenamiento:** el hook `useTareas` se suscribe con `onSnapshot` filtrando por `usuarioId` y cancela la suscripción al desmontar para evitar *memory leaks*; los distintos criterios de orden se resuelven en memoria para mantener flexibilidad sin depender de múltiples índices compuestos.
- **Navegación SPA y rewrites:** el menú lateral usa `NavLink` para cambiar entre `/dashboard` y `/tareas` sin recargar la aplicación, respaldado por `vercel.json` para resolver rutas directas en producción.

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

## Flujo de envío de emails

1. Desde la vista autenticada, el usuario hace clic en **Enviar resumen por email**.
2. El frontend obtiene el `idToken` actual desde Firebase Authentication y llama a `POST /api/enviar-resumen` mediante `resumenTareasServicio.ts` enviando el encabezado `Authorization: Bearer <idToken>`.
3. La función serverless en `api/enviar-resumen.ts` verifica que existan las variables de servidor (`AWS_*` y `FIREBASE_SERVICE_ACCOUNT_JSON`).
4. Con **Firebase Admin**, valida el `idToken`, extrae el `uid` y `email` del usuario autenticado y consulta en Firestore únicamente los documentos de `tareas` donde `usuarioId == usuario.uid`.
5. Calcula el resumen (total, completadas, pendientes, porcentaje y detalle por tarea) y lo envía usando `@aws-sdk/client-ses` (`SendEmailCommand`) desde `AWS_SES_FROM_EMAIL` hacia `usuario.email`.
6. El frontend muestra el estado de carga (`Enviando resumen...`) y confirma el resultado o informa el error en pantalla.

## Scripts disponibles

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Verifica TypeScript y genera la compilación de producción |
| `npm run preview` | Previsualiza la compilación local |
| `npm run test` | Ejecuta las pruebas una vez |
| `npm run test:watch` | Ejecuta las pruebas en modo observación |
| `npm run lint` | Ejecuta el linter configurado en el proyecto |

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

## Uso de IA en el desarrollo

La IA se utilizó como herramienta de acompañamiento y mentoría técnica durante todo el proyecto, manteniendo siempre la comprensión y validación manual de cada cambio.

![Enfoque de trabajo guiado con IA](./docs/capturas/uso-ia.png)

### Cómo se integró en el proceso de trabajo

- **Planificación por hitos:** al inicio se usó para desglosar la consigna en pasos secuenciales (estructura de carpetas, variables de entorno, autenticación, rutas protegidas, reglas de Firestore, CRUD en tiempo real, función serverless, testing y deploy).
- **Revisión de arquitectura y errores:** se utilizó para revisar la separación de responsabilidades entre `servicios/`, `hooks/`, `modulos/` y `componentes/`, así como para diagnosticar fallos reales en producción mediante lectura de logs.
- **Iteración guiada:** en lugar de generar código sin contexto, se trabajó por partes pequeñas validando cada paso con `tsc`, `vitest` y pruebas manuales en Vercel.

### Prompts representativos utilizados

- *"No me hagas el trabajo, guiame de principio a fin"* — para obtener un mapa por hitos con criterios de verificación claros antes de escribir código.
- *"Arreglame la carpeta `modulos`" / "Cuál es el error en este archivo"* — para detectar problemas de estructura, sintaxis JSON en `package.json`, reglas de Fast Refresh y caché de TypeScript.
- *"Cuando ingreso a Dashboard o Mis tareas la página es la misma, podemos hacer que en Mis tareas muestre solo las tareas?"* — para separar las vistas mediante rutas y `NavLink` sin romper el layout ni las estadísticas.
- *"Por qué AWS no envía el resumen por email? / Me sigue diciendo que no se puede"* — para analizar los logs de Vercel (`Falta configurar FIREBASE_SERVICE_ACCOUNT_JSON`, `InvalidClientTokenId` y restricciones de Sandbox en AWS SES).
- *"Necesito un botón para la verificación del email"* — para diseñar e integrar el flujo de `sendEmailVerification` y recarga de estado (`usuario.reload()`) con sus tests correspondientes.

### En qué situaciones fue más efectiva

- **Depuración de integración entre servicios:** identificar exactamente en qué capa fallaba el envío de emails (variables faltantes en Vercel vs. credenciales IAM vs. modo Sandbox de SES).
- **Diseño de arquitectura limpia:** desacoplar Firebase Auth y Firestore de los componentes de React y detectar oportunidades de mejora como evitar fugas de memoria en `onSnapshot`.
- **Testing con mocks:** estructurar pruebas unitarias y de componentes con Vitest y React Testing Library simulando servicios externos sin depender de llamadas reales a Firebase.

### Decisiones tomadas a partir de sus respuestas

- Separar `authContext.ts` y `AuthProvider.tsx` de `useAuth.ts` para eliminar advertencias de Fast Refresh y mantener un único hook de acceso al contexto.
- Mover las credenciales de AWS y Firebase Admin exclusivamente a variables sin prefijo `VITE_` dentro de Vercel Functions (`api/enviar-resumen.ts`), evitando exponer secretos en el cliente.
- Reemplazar enlaces `<a>` del menú lateral por `NavLink` con rutas diferenciadas (`/dashboard` y `/tareas`) y agregar `/dashboard` en `vercel.json` para evitar errores 404 al recargar.
- Incorporar un banner no bloqueante con botones de **Verificar email** y **Ya verifiqué** en lugar de impedir el acceso completo a la app, priorizando la usabilidad.

### Patrones y buenas prácticas descubiertas

- **Seguridad primero:** verificar `.gitignore` y `.env.example` antes del primer commit, y recordar que `.env` local nunca se sube ni es leído automáticamente por Vercel.
- **Validar con hechos y herramientas:** correr `npm run build` (`tsc && vite build`) y `npm run test` después de cada cambio, y revisar logs reales de ejecución antes de modificar código.
- **Prompts con contexto concreto:** compartir la estructura actual, los archivos involucrados y los mensajes de error exactos produce soluciones mucho más precisas y fáciles de auditar.