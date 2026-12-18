<p align="center"><img src="minic.png" width="108" alt="Libreta con velas de trading"></p>

# MINIC Journal

Diario de trading local para Windows x64. Registra una decisión en varias cuentas, revisa el calendario en R o USD y compara tu disciplina con el resultado. Incluye sesiones independientes de backtest e importación de operaciones cerradas de ATAS y NinjaTrader 8.

![Resumen con operaciones de ejemplo](resumen.png)

## Novedades 1.2

### Compartir trade, renovado
Abre un trade (o el resumen del día) → **Compartir**. Ahora es un estudio para armar tu tarjeta:

- **Elige la imagen**: la de la **entrada**, la del **cierre**, o **otra captura** (elegir archivo o pegar con Ctrl + V).
- **Elige el fondo**: galería de fondos, o **sube el tuyo**. Guarda tus diseños favoritos (☆) para reusarlos.
- **Formato**: compacto, cuadrado, vertical 4:5 o **historia 9:16**. Ajusta altura, zoom, encuadre, oscuridad, tamaño del resultado, esquinas y una firma opcional.
- **Qué mostrar**: confluencias, notas, modelo, escenario, ejecución o dólares. Luego **Copiar imagen**, **Guardar PNG**, Copiar todo o Copiar texto.
- **Enviar a otro journal**: el archivo .minic sigue incluyendo todo el trade.

| Estudio para compartir | Elegir fondo |
|---|---|
| ![Estudio para compartir un trade](capturas/compartir.jpg) | ![Galería de fondos](capturas/fondos.jpg) |

### También nuevo
- **Día de trading como en fondeo** (1.2.1): un trade desde las **6:00 pm NY** (sesión de Asia) se registra e importa como del **día siguiente**, igual que lo cuentan las cuentas de fondeo. Se apaga en Ajustes → Secciones, y la fecha de cualquier trade (nuevo o ya guardado) se puede cambiar a mano.
- **Cuentas con saldo**: balance inicial, depósitos y retiros, saldo total y **evolución del capital**; reglas de fondeo con drawdown estático, por cierres o fin de día.
- **Resumen configurable**: ordena los bloques, elige tres métricas, rango de fechas propio («…») y pasa el cursor por un día para ver sus trades.
- **Análisis → Ejecución**: por hora, orden, resultado anterior, confluencias y calificación. Búsqueda en Operaciones.
- **Secciones opcionales** (Ajustes → Secciones): plan del día con escenarios, sentimientos y datos de pantalla.
- **Apariencia**: temas (clásico, glass, sólido, midnight, graphite, OLED) y fondos.
- **Deshacer** ediciones o borrados durante 10 s, **Actividad externa** para ver y revertir lo que cambió tu IA, y el ícono de MINIC en la barra de Windows.
- Tu IA ahora también puede gestionar cuentas, movimientos, planes y ajustes (ver [INSTRUCCIONES-IA.md](INSTRUCCIONES-IA.md)).

| Cuentas y saldo | Resumen con calendario |
|---|---|
| ![Cuentas con saldo](capturas/cuentas.jpg) | ![Resumen con calendario](capturas/calendario.jpg) |

## Así se usa

| Registrar un trade | Importar de ATAS o NinjaTrader | Revisar tu disciplina |
|---|---|---|
| ![Formulario para registrar un trade](capturas/registrar.jpg) | ![Vista previa de la importación](capturas/importar.jpg) | ![Revisión semanal de disciplina](capturas/disciplina.jpg) |
| Resultado en USD o R, modelo, confluencias, notas y captura con Ctrl + V. | Revisas cada fila, el neto y la zona horaria antes de confirmar. | Semana, sistema, frecuencia y simulador. |

| Compartir un trade | Usar con tu IA | |
|---|---|---|
| ![Tarjeta para compartir un trade](capturas/compartir.jpg) | ![Apartado para conectar tu IA](capturas/ia.jpg) | |
| Elige qué incluir y pégalo en Discord o WhatsApp. | Tu IA registra y completa trades leyendo las instrucciones. | |

*Datos de ejemplo.*

## Instalar

### Modo fácil: instalador

1. Descarga **[Instalar-MINIC-Journal.exe](https://github.com/maurypoter/minic-journal/releases/latest/download/Instalar-MINIC-Journal.exe)** (también está en [Releases](https://github.com/maurypoter/minic-journal/releases/latest)).
2. Ábrelo y acepta. Se crean los accesos en el escritorio y en Inicio.
3. Si Windows dice «Windows protegió tu PC», pulsa **Más información → Ejecutar de todas formas**. Sale porque el instalador no tiene firma de pago, no porque tenga algo raro.

No pide cuenta y tus datos se quedan en tu PC. Solo se conecta a internet cuando tú pulsas **Buscar actualización**.

### ¿Seguro que no tiene nada raro?

Todo el código está aquí, abierto: lo puedes leer tú o pasárselo a una IA para que lo revise. La app bloquea cualquier conexión a internet salvo la búsqueda de actualizaciones que tú pidas (`main.js`) y solo guarda tus datos en `Documentos\MINIC Journal`. Si prefieres no usar el .exe, compílalo tú mismo desde el código:

1. Instala [Node.js LTS](https://nodejs.org/es/download) y [Python 3.12 o posterior](https://www.python.org/downloads/windows/). Activa **Add Python to PATH**.
2. [Descarga el ZIP](https://github.com/maurypoter/minic-journal/archive/refs/heads/main.zip) y extrae la carpeta completa.
3. Haz doble clic en **INSTALAR.cmd**. Espera la descarga de Electron y la compilación, y acepta el instalador.

## Primer registro

En **Cuentas** configura el riesgo habitual. Después elige **Registrar trade** o **Operaciones → Importar**. Verifica la zona horaria, el riesgo y el neto antes de confirmar. Consulta la [guía de importación y respaldos](LEEME.md). Los importadores se probaron con datos sintéticos. Compara tu primera carga con el reporte original.

## Dónde quedan tus datos

Todo está en **`Documentos\MINIC Journal`**: `journal.json` (tus trades, cuentas y catálogos), `capturas\` (imágenes) y `respaldos\` (copias automáticas). Copia esa carpeta para cambiar de equipo. No está cifrada.

## Conectar tu IA

Puedes registrar y completar trades hablando con tu IA, siempre que sea una que corra en tu PC y pueda abrir archivos: Claude, Codex, ChatGPT de escritorio, OpenCode, Cursor, etc.

1. En la app abre **Para IA → Copiar mensaje**.
2. Pégaselo a tu IA. Le dice que lea **`Documentos\MINIC Journal\INSTRUCCIONES-IA.md`**: ahí está dónde vive cada cosa, cómo llenar cada campo y qué preguntarte.
3. Pídele, por ejemplo: «Registra mi trade de hoy, NQ long a las 9:36, +2R, la captura está en el escritorio». Te pregunta lo que falte (cuenta, modelo, confluencias…), lo guarda y la app se actualiza sola.

Cada cambio queda en `respaldos`. Si la IA deja algo mal escrito, la app lo aparta y vuelve a la última versión buena. Puedes leer las mismas instrucciones aquí: [INSTRUCCIONES-IA.md](INSTRUCCIONES-IA.md).

## Compartir un trade

Abre el trade → **Compartir** (detalle arriba, en «Novedades 1.2»). Siempre van la gráfica, el activo, Long/Short, la fecha y el resultado en R; tú eliges imagen, fondo, formato y qué datos añadir.

- **Copiar imagen / Guardar PNG / Copiar todo / Copiar texto**: pégalo con Ctrl + V en Discord, WhatsApp, etc.
- **Enviar a otro journal (.minic)**: archivo con todo el trade. Quien lo reciba lo abre en **Importar → Abrir trade compartido** y elige en qué cuenta guardarlo (mejor una aparte, por ejemplo «Alumnos», para no mezclarlo con sus estadísticas).

## Actualizar

Pulsa **Buscar actualización** abajo en la app: si hay versión nueva, la descarga, comprueba que coincida con la publicada aquí y la instala. Tus datos se conservan. También puedes bajar el instalador de nuevo y abrirlo encima.

## Modificar la aplicación

En una terminal dentro de la carpeta extraída, con Node.js 24 y Python en el PATH, ejecuta

```bat
npm ci --include=dev
npm start
```

- `index.html` contiene el diseño, las métricas y los formularios. `studio.js` y `studio.css` arman la tarjeta de Compartir (fondos en `aura/`). `import.js` lee Excel y CSV.
- `main.js` y `bridge.js` gestionan la ventana y el almacenamiento local. Usa `npm start -- --qa` para trabajar con un perfil temporal.
- `npm test` ejecuta las pruebas con registros sintéticos en Windows. `npm run build` genera tu instalador con el compilador de .NET Framework de Windows. Cierra la app antes de reinstalar.
- El ícono se edita en `minic.svg`. Con Edge instalado, ejecuta `npm run icon` para regenerar el PNG y el ICO.

## Licencia

[MIT](LICENSE) para el código y el ícono. La tipografía Inter conserva su [licencia OFL](OFL-Inter.txt). El instalador incluye los avisos de Electron y Chromium.
