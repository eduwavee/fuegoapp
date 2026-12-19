# Fuego

Contador de calorías, ayuno intermitente y coach con IA de personalidad marcada. Es una PWA: se instala desde el navegador y funciona sin internet (menos el coach).

## Qué hace
- **Hoy:** reloj de 24 h con tu ventana de comida y tu ayuno en curso, calorías restantes, macros, agua y peso.
- **Comer:** buscador de alimentos comunes en México; la IA calcula calorías a partir de una descripción o de una foto del plato.
- **Coach:** La Jefa, El Sensei o Chuy Turbo. Arma menús que cuadran con tus calorías, rutinas, y te da apoyo cuando quieres tirar la toalla.
- **Entreno**, **Progreso** (peso, calorías y ayunos) y **Perfil** (meta calculada con Mifflin-St Jeor, con un piso de seguridad).

## Datos y privacidad
Todo se guarda en el navegador del teléfono (localStorage). Nada se sube a ningún servidor salvo los mensajes al coach, que van directo a la API de Claude con tu propia API key. Descarga un respaldo desde Perfil de vez en cuando.

## Coach con IA
Crea una API key en platform.claude.com, ponle un límite de gasto y pégala en **Perfil → Coach con IA**.

## Correr en local
```
python3 -m http.server 8765
```
y abre http://localhost:8765

`version-claude/` es la versión que corre como artefacto dentro de Claude.
