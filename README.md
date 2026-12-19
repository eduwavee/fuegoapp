# Fuego

Contador de calorías, ayuno intermitente y coach con IA de personalidad marcada. Es una PWA: se instala desde el navegador y funciona sin internet (menos el coach).

## Qué hace
- **Hoy:** reloj de 24 h con tu ventana de comida y tu ayuno en curso, calorías restantes, macros, agua y peso.
- **Comer:** buscador de comidas argentinas (milanesa, empanadas, asado, mate, facturas…); la IA calcula calorías a partir de una descripción o de una foto del plato.
- **Coach:** La Jefa, El Sensei o El Turbo, en castellano rioplatense. Arma menús que cuadran con tus calorías, rutinas, y te da apoyo cuando quieres tirar la toalla.
- **Entreno**, **Progreso** (peso, calorías y ayunos) y **Perfil** (meta calculada con Mifflin-St Jeor, con un piso de seguridad).

## Datos y privacidad
Todo se guarda en el navegador del teléfono (localStorage). Nada se sube a ningún servidor salvo los mensajes al coach, que van directo a la API de Claude o de Gemini con tu propia API key. Descarga un respaldo desde Perfil de vez en cuando.

## Coach con IA
Funciona con **Claude** o con **Gemini**, con tu propia API key. En **Perfil → Coach con IA** eliges cuál usar; si al elegido se le acaban los créditos, la app puede cambiar sola al otro.
- Claude: key en platform.claude.com (modelos Opus 5.5, Sonnet 5.5 o Haiku 5.5).
- Gemini: key en aistudio.google.com (modelos 3.5 Flash-Lite o 3.8 Flash). Ahí también se reclaman los créditos de una suscripción de Google AI.

Las keys se guardan solo en el navegador del teléfono. Ponle un límite de gasto a cada una.

## Correr en local
```
python3 -m http.server 8765
```
y abre http://localhost:8765

`version-claude/` es la versión que corre como artefacto dentro de Claude.

## Novedades

- **SOS antojo:** 10 minutos con respiración guiada, la pregunta HALT y tu porqué. También como atajo del ícono de la app.
- **Check-in diario:** ánimo, sueño, hambre y energía; el coach los usa y Progreso muestra tus patrones.
- **Informe semanal del coach** con un objetivo concreto para la semana siguiente.
- **Peso con tendencia** (media móvil exponencial) y ritmo por semana.
- **Escáner de código de barras** con datos de Open Food Facts (editables antes de agregar).
- **Combos:** guardá comidas que repetís y cargalas con un toque.
- **Voz:** dictale al coach y, si querés, que te lea las respuestas.
- **Medidas y fotos de progreso** (las fotos quedan solo en el teléfono).
- **Plan de entreno semanal** con progresión de carga.
- **Menú de la semana y lista del súper** para compartir.
