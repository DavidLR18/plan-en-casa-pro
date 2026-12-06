# Plan en casa Pro

App web (PWA) de fuerza en casa para hombres de 40 años o más, con mancuernas ajustables, colchoneta y peso corporal. Arma un programa de 4 semanas a la medida y te guía en cada serie con voz, sonido y cargas sugeridas.

## Qué incluye

- **Onboarding en 1 minuto:** objetivo (ganar músculo, definir o fuerza y salud), nivel, equipo (peso máximo y saltos de tus mancuernas), días y minutos, zonas que cuidar (rodillas, espalda baja, hombros) y una confirmación de seguridad.
- **Plan a medida:** 3, 4 o 5 días (cuerpo completo, torso/pierna o empuje/tirón/pierna). Elige ejercicios de una biblioteca de 58 según tu equipo y tu nivel, y evita los que cargan las zonas marcadas. Las sesiones se ajustan a los minutos disponibles.
- **Bloques de 4 semanas:** Base, Construir, Exigir y Descarga. La app avanza sola de semana al completar todos los días.
- **Progresión de cargas:** sugiere el peso de cada ejercicio a partir de tu última sesión (doble progresión) y respeta el máximo de tus mancuernas.
- **Calentamiento explicado:** cada movimiento con su explicación y un botón a videos de YouTube.
- **Estiramientos al final:** 5 estiramientos guiados elegidos según los músculos trabajados, con imagen, temporizador por lado, voz y pausa.
- **Videos de ejemplo:** cada ejercicio tiene un botón que abre una búsqueda en YouTube con su técnica.
- **Modo entrenamiento:** calentamiento guiado, botones grandes de peso y repeticiones, «¿cuántas te quedaban?», descanso automático con anillo, cronómetro, cambio de ejercicio y gesto de deslizar entre ejercicios.
- **Coach por voz y sonidos:** voz en español del propio teléfono para series, descansos y cuenta atrás. Sonidos sintetizados con Web Audio para series, cuenta atrás, fin del descanso, récords y subida de nivel. Todo se puede silenciar.
- **Progreso:** nivel y XP, volumen semanal, fuerza estimada (1RM) por ejercicio, mapa muscular de la semana que se puede tocar, constancia de 12 semanas, peso corporal, récords e insignias.
- **Celebraciones:** confeti y fanfarria al batir un récord o subir de nivel.
- Funciona sin internet una vez instalada. Los datos se guardan solo en el teléfono, con exportación e importación de respaldo.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Página base |
| `css/app.css` | Estilos (dirección «Noche lima») |
| `js/app.js` | Pantallas, navegación e interacción |
| `js/data.js` | Grupos musculares, ejercicios, plantillas, niveles e insignias |
| `js/plan.js` | Generador del plan, prescripción y progresión |
| `js/store.js` | Estado, guardado y estadísticas |
| `js/audio.js` | Sonidos sintetizados y coach por voz |
| `js/fx.js`, `js/charts.js`, `js/body.js`, `js/masks.js` | Efectos, gráficas SVG y mapa muscular |
| `img/anatomia.jpg` | Lámina anatómica (generada con IA en Figma) |
| `img/ex/` | Foto de cada ejercicio: maniquí 3D con los músculos trabajados en lima (generadas con IA en Figma en láminas de 4 y recortadas) |
| `ilustraciones/ejercicios/` | Láminas originales de los ejercicios |
| `docs/design-direction.md` | Dirección visual |
| `ilustraciones/lamina.png` | Lámina original sin recortar |

## Probarla en local

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000. En local no se registra el service worker, así siempre carga la versión más reciente. El modo sin internet se activa al publicarla con HTTPS (por ejemplo en GitHub Pages).

## Publicarla en GitHub Pages

En el repositorio: **Settings → Pages → Deploy from a branch → main / (root)**. Al publicar cambios, sube el número de `CACHE` en `sw.js` para que los teléfonos que ya la instalaron reciban la versión nueva.

## Aviso

Guía general de entrenamiento: no sustituye una valoración médica. Si algo duele de forma aguda, para y cambia el ejercicio.
