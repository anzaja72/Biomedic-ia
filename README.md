# SIGEB · Gestión biomédica

Sistema para inventario, mantenimiento, capacitación y reportes de equipos biomédicos. El uso principal es conversacional: le pides al asistente lo que necesitas y él consulta o actúa sobre el sistema.

## Qué puedes hacer

- Entrar con Google o probar el **modo demostración** con datos de ejemplo.
- Hablar con el asistente: “¿qué mantenimientos están vencidos?”, “registra un monitor…”, “arma un informe de gestión”.
- Usar el menú si prefieres formularios: inventario, órdenes, capacitaciones y reportes PDF.

## Ejecutar en local

**Requisitos:** Node.js 22+

1. Instala dependencias:
   `npm install`
2. Opcional: copia `.env.example` a `.env.local` y coloca tu `GEMINI_API_KEY`.
   Sin esa clave el asistente sigue funcionando en modo local.
3. Arranca la app:
   `npm run dev`
4. Abre [http://localhost:3000](http://localhost:3000)

## Asistente y API

- Estado del asistente: `GET /api/agent/status`
- Chat con herramientas: `POST /api/agent/chat`
- Capacidades: `GET /api/v1/capabilities`
- Esquemas: `GET /api/v1/schema/asset`

Si `GEMINI_API_KEY` está configurada, el servidor usa Gemini con llamadas a herramientas. El navegador ejecuta esas herramientas con la sesión del usuario (Firebase o demostración).

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm start` — servidor
- `npm run lint` — comprobación de TypeScript
