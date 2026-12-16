<p align="center"><img src="minic.png" width="108" alt="Libreta con velas de trading"></p>

# MINIC Journal

Diario de trading local para Windows x64. Registra una decisión en varias cuentas, revisa el calendario en R o USD y compara tu disciplina con el resultado. Incluye sesiones independientes de backtest e importación de operaciones cerradas de ATAS y NinjaTrader 8.

![Resumen con operaciones de ejemplo](resumen.png)

## Así se usa

| Registrar un trade | Importar de ATAS o NinjaTrader | Revisar tu disciplina |
|---|---|---|
| ![Formulario para registrar un trade](capturas/registrar.jpg) | ![Vista previa de la importación](capturas/importar.jpg) | ![Revisión semanal de disciplina](capturas/disciplina.jpg) |
| Resultado en USD o R, modelo, confluencias, notas y captura con Ctrl + V. | Revisas cada fila, el neto y la zona horaria antes de confirmar. | Semana, sistema, frecuencia y simulador. |

*Datos de ejemplo.*

## Instalar (lo fácil)

En [Releases](https://github.com/maurypoter/minic-journal/releases/latest) descarga **Instalar-MINIC-Journal.exe** y ábrelo. Windows puede mostrar «Windows protegió tu PC» porque el instalador no tiene firma: pulsa **Más información → Ejecutar de todas formas**. Si prefieres no correr un .exe de internet, compílalo tú mismo con los pasos de abajo.

## Instalar desde el código

1. Instala [Node.js LTS](https://nodejs.org/es/download) y [Python 3.12 o posterior](https://www.python.org/downloads/windows/). Activa **Add Python to PATH**.
2. [Descarga el ZIP](https://github.com/maurypoter/minic-journal/archive/refs/heads/main.zip) y extrae la carpeta completa.
3. Haz doble clic en **INSTALAR.cmd**. Espera la descarga de Electron y la compilación. Acepta el instalador para crear los accesos del escritorio y de Inicio.

Necesitas internet para la compilación inicial. Después el journal funciona sin conexión. El instalador se guarda en `release/Instalar-MINIC-Journal.exe` y no lleva firma de editor.

## Primer registro

En **Cuentas** configura el riesgo habitual. Después elige **Registrar trade** o **Operaciones → Importar**. Verifica la zona horaria, el riesgo y el neto antes de confirmar. Consulta la [guía de importación y respaldos](LEEME.md). Los importadores se probaron con datos sintéticos. Compara tu primera carga con el reporte original.

Tus operaciones y capturas se guardan en tu perfil de Windows, fuera del repositorio. Exporta un JSON desde **Respaldos** antes de cambiar de equipo. Los datos locales y las copias no están cifrados.

## Modificar la aplicación

En una terminal dentro de la carpeta extraída, con Node.js 24 y Python en el PATH, ejecuta

```bat
npm ci --include=dev
npm start
```

- `index.html` contiene el diseño, las métricas y los formularios. `import.js` lee Excel y CSV.
- `main.js` y `bridge.js` gestionan la ventana y el almacenamiento local. Usa `npm start -- --qa` para trabajar con un perfil temporal.
- `npm test` ejecuta las pruebas con registros sintéticos en Windows. `npm run build` genera tu instalador con el compilador de .NET Framework de Windows. Cierra la app antes de reinstalar.
- El ícono se edita en `minic.svg`. Con Edge instalado, ejecuta `npm run icon` para regenerar el PNG y el ICO.

## Licencia

[MIT](LICENSE) para el código y el ícono. La tipografía Inter conserva su [licencia OFL](OFL-Inter.txt). El instalador incluye los avisos de Electron y Chromium.
