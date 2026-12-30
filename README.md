# HitGame 🎵

Aplicación web de retos musicales en familia, pensada para jugar desde un único móvil junto con cartas musicales físicas.

HitGame gestionará las pruebas, los equipos, los turnos, el temporizador y las puntuaciones. La música se reproduce mediante una aplicación externa.

No incluye canciones, grabaciones, letras ni catálogos musicales.

## Estado del proyecto

En desarrollo. Actualmente incluye la pantalla de configuración y un resumen previo a la partida. El flujo de juego todavía no está implementado.

### Disponible

- Interfaz responsive con fondo oscuro y colores neón.
- Configuración de entre 2 y 6 equipos.
- Nombres y colores personalizados.
- Objetivo de 10, 15, 20, 30 puntos o personalizado.
- Tiempo de 15, 30, 45, 60 segundos o sin límite.
- Selección de las 14 categorías iniciales.
- Configuración para permitir rebotes.
- Validación de nombres, puntuación objetivo y categorías.
- Sorteo del equipo inicial al confirmar la configuración.
- Resumen y regreso al formulario conservando los valores.

Por ahora, recargar o cerrar la página elimina la configuración introducida.

### Próximas funcionalidades

- Ruleta animada de pruebas.
- Gestión de turnos, rondas y resultados.
- Temporizador con pausa y aviso sonoro.
- Marcador, rebotes y deshacer.
- Pantalla de victoria y estadísticas.
- Guardado automático y recuperación de partidas.
- Categorías personalizadas.
- Modalidades de juego y niveles de dificultad.
- Bingo musical.
- Instalación como PWA y funcionamiento sin conexión.

## Categorías

| Prueba | Objetivo |
| --- | --- |
| 🎵 Título | Adivinar el título de la canción. |
| 🎤 Artista | Identificar al cantante o grupo. |
| 📅 Década | Adivinar la década de lanzamiento. |
| 🎯 Año exacto | Acertar el año de publicación. |
| 🎶 Tarareo | Tararear para que el equipo adivine la canción. |
| 🎭 Mímica | Representar el título mediante gestos. |
| 💿 Antes o después | Decidir si es anterior al año 2000 o del 2000 en adelante. |
| 🏆 Triple reto | Adivinar título, artista y década. |
| 🎙️ Karaoke | Continuar cantando cuando se detenga la música. |
| ⚡ Duelo | Competir por acertar primero el título o el artista. |
| 🕰️ Orden cronológico | Colocar la carta respecto a canciones anteriores. |
| 🧠 Doble acierto | Acertar título y artista. |
| 🤏 Aproximación | Adivinar el año con un margen de tres años. |
| 🔄 Reto libre | Otro equipo elige la prueba. |

Los propios jugadores validan las respuestas utilizando las cartas físicas.

## Tecnologías

- React y TypeScript.
- Vite.
- Tailwind CSS.
- ESLint.

## Ejecutar en local

Necesitas Node.js y npm. El proyecto se inició con Node.js 24 y npm 11.

```bash
git clone https://github.com/Kiketto/Hitgame.git
cd Hitgame
npm install
npm run dev
```

Abre la dirección que indique la terminal.

## Comandos

```bash
# Iniciar el servidor de desarrollo
npm run dev

# Revisar el código con ESLint
npm run lint

# Comprobar TypeScript y generar la versión de producción
npm run build

# Servir localmente la compilación de producción
npm run preview
```

La compilación de producción se genera en `dist/`.

## Estructura principal

```text
src/
├── components/
│   └── GameSetup.tsx   # Formulario de configuración
├── game/
│   └── config.ts      # Categorías y tipos de configuración
├── App.tsx            # Pantalla principal y resumen
├── index.css          # Estilos globales y Tailwind
└── main.tsx           # Entrada de React
```

## Uso

Diseñada para compartir un único dispositivo entre los participantes. Las cartas físicas y la reproducción musical externa se gestionan fuera de HitGame.

Proyecto independiente, sin afiliación con las marcas de los juegos o servicios musicales utilizados.