# Kaibot

Asistente de estudio, organización del tiempo y finanzas personales básicas para estudiantes universitarios. La interfaz original está en `index.html` y `styles.css`; el chat funcional usa JavaScript vanilla y un backend Express.

## Ejecutar localmente

Abre una terminal en la carpeta `kaibot/` (donde está `server.js`) y ejecuta:

```bash
npm install
cp .env.example .env
```

En Windows PowerShell, usa `Copy-Item .env.example .env` en lugar de `cp`.

Abre el archivo `.env` en el editor y reemplaza el valor vacío de `OPENROUTER_API_KEY` por tu clave de OpenRouter. No pegues la clave en `README.md`, `index.html` ni `chat.js`, y no la subas a GitHub.

Después, inicia el servidor:

```bash
npm start
```

Abre `http://localhost:3000` en el navegador y envía una pregunta. El archivo `.env` no se incluye en Git ni en el ZIP.

Si aparece el aviso `Falta OPENROUTER_API_KEY`, confirma que el archivo se llama exactamente `.env` y está junto a `server.js`; después detén y vuelve a iniciar `npm start`. Si aparece un error `401`, revisa que la clave de OpenRouter sea válida.

## Funciones y decisiones responsables

- **Uso por varias personas:** cada pestaña mantiene su propio historial en memoria y envía solo los últimos 10 mensajes. No se usa `localStorage` ni se persiste el historial; el servidor no comparte conversaciones entre solicitudes.
- **Aviso de uso de IA:** junto al campo de pregunta se informa que los mensajes se envían a un servicio de IA y se recomienda no compartir datos personales ni bancarios. El aviso legal explica los límites del asistente.
- **Prevención de datos inventados:** el prompt pide no inventar cifras, datos ni enlaces, declarar incertidumbre y recomendar verificar información importante. No se muestran tarjetas de fuentes generadas. Estas instrucciones reducen el riesgo, pero no garantizan que un modelo nunca se equivoque.
- **Apoyo humano:** ante señales de agobio, el prompt orienta a contactar Acompañamiento Estudiantil y a una persona de confianza; el botón de contacto abre el modal de ayuda.
- **Protección de credenciales:** la clave se lee solo en el servidor desde `.env`; nunca se envía al navegador. No publiques ese archivo.

## OpenRouter

El servidor llama a OpenRouter desde `server.js`. El valor configurado por defecto es `OPENROUTER_MODEL=openrouter/free`, la ruta gratuita de OpenRouter. Esa ruta puede seleccionar distintos modelos gratuitos disponibles; por tanto, el modelo subyacente puede variar entre consultas. Para fijar un modelo concreto, configura su identificador en `OPENROUTER_MODEL` y verifica su disponibilidad y condiciones en OpenRouter.

## Estado de publicación y entrega

- **Repositorio público:** https://github.com/jose0507-max/kaibot
- **Aplicación local:** http://localhost:3000 (requiere una instancia del servidor y una clave local).
- **Página de Lovable:** pendiente de añadir el enlace del proyecto Lovable. Este repositorio contiene la implementación HTML/Express y no acredita una página creada en Lovable.
- **Chatbot público desplegado:** pendiente. `localhost` solo funciona en el equipo donde se ejecuta; hace falta desplegar el backend y configurar `OPENROUTER_API_KEY` como secreto del servicio de hosting.

El archivo `entrega-trayecto-2.zip` reúne el código y este resumen para revisión. No contiene `.env`, `node_modules` ni metadatos de Git.
