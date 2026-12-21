# Modo invitado: pasar datos a la cuenta

Estado: **hecho** (2026-12-18, PR #72, notes 0.23.0). Fechas y posición exacta no se conservan (las pone la API).

El modo invitado ya está en notes 0.22.0 (PR #66).

## Qué falta

Al iniciar sesión desde modo invitado, ofrecer pasar las notas y etiquetas de invitado (`localStorage`,
clave `notes_guest_data`) a la cuenta. Hoy se quedan en el navegador sin migrar.

## Puntos a decidir

- Preguntar al usuario o migrar siempre; qué hacer si la cuenta ya tiene notas.
- Mapear ids locales de etiquetas a las creadas en el servidor; conservar orden, favoritas y papelera.
- Borrar `notes_guest_data` solo cuando todo se haya subido; reintentos si falla a medias.
- Hacerlo igual en Focus Habit (¿helper común en `@sito/app-core`?).

## Decisiones (2026-12-18)

- Preguntar al iniciar sesión, con "Pasar" por defecto: "¿Pasar N notas y M etiquetas a tu cuenta?" → Pasar / Dejar en este dispositivo. Nada se mueve sin consentimiento.
- Etiquetas: fusionar por nombre (una de invitado con el mismo nombre reutiliza la de la cuenta). Notas: siempre nuevas, sin deduplicar.
- Solo en notes por ahora; extraer helper común a `@sito/app-core` cuando lo necesite Focus Habit.
