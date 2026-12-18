# MINIC Journal para Windows x64

Abre **Instalar-MINIC-Journal.exe** y acepta la instalación para tu usuario. Se crean accesos en Inicio y en el escritorio. No requiere cuenta, servidor ni Excel. Solo usa internet si pulsas Buscar actualización. El instalador local no tiene firma de editor.

## Primer día

1. En Cuentas, edita Principal. Ajusta el nombre, el balance antes del primer trade y el riesgo habitual en USD. En Editar → Movimiento puedes agregar depósitos y retiros. Saldo = inicial + P&L histórico + depósitos − retiros. El porcentaje divide el P&L entre el inicial y el acierto excluye cierres en cero. El saldo total suma las cuentas activas con inicial definido y se oculta si falta alguno. Crea cuentas adicionales si replicas. En Backtest se usan sesiones independientes.
2. En Ajustes define modelos, escenarios, confluencias, tema en Apariencia y fondo. Premarket es opcional.
3. Registra el cierre con dinero o R. El riesgo es la pérdida inicial que contemplabas para la posición completa. Puedes pegar capturas con Ctrl + V. Para replicar, selecciona otras cuentas dentro del mismo registro y ajusta sus importes. Una decisión puede tener varias ejecuciones.
4. Pulsa una operación para editarla o calificar su ejecución. En Disciplina revisa la semana, el sistema, la frecuencia y el simulador. Define tu propio límite diario. Las métricas de fondeo dependen de tus reglas y cierres registrados. El drawdown no incluye fluctuaciones intratrade.
5. Para IA: copia el mensaje para que una IA de tu PC gestione trades, capturas, cuentas, movimientos, planes y ajustes leyendo `INSTRUCCIONES-IA.md`, o copia un resumen para analizar en una IA del navegador.
6. En el resumen del día o dentro de un trade, Compartir crea una tarjeta (imagen y texto) y un archivo .minic para importarlo en otro MINIC Journal.

## Novedades 1.2
- Ajustes → Secciones → «El día empieza a las 6:00 pm NY» (prendido de entrada): lo operado desde las 6:00 pm NY cuenta para el día siguiente al registrar o importar. La fecha de cualquier trade se puede cambiar a mano en Editar.
- Ajustes → Resumen ordena bloques y elige tres métricas junto al resultado. Usa «…» para elegir fechas. Pasa el cursor por un día para ver sus trades.
- Cuentas → Evolución muestra el capital por cierre y movimiento. El margen de fondeo es orientativo y usa netos del ciclo sin fluctuaciones intratrade ni ajustes de la firma. Los retiros del ciclo en Fondeo son informativos. Para mover el saldo registra el retiro en Editar.
- Análisis → Ejecución agrupa por hora, orden, resultado anterior, confluencias y calificación. Operaciones busca dentro del periodo.
- Compartir requiere una gráfica para exportar la tarjeta. El fondo es independiente. Las preferencias de Aura, favoritos y borradores de altas se guardan localmente en este equipo, fuera del JSON. Deshacer una edición o eliminación está disponible durante 10 segundos.
- Para IA → Actividad externa registra cambios detectados con la app abierta. Restaurar usa la copia completa anterior mientras siga disponible en Respaldos.

## Operaciones → Importar

- [ATAS](https://journalit.co/docs/broker-guides-atas) · Statistics → carga el periodo → engrane → Export statistics. Elige el XLSX original con hoja Journal.
- [NinjaTrader 8](https://proppreflight.com/guides/ninjatrader-8-export/) · New → Trade Performance → Trades → Currency. Genera el periodo y exporta la tabla a CSV con el menú contextual.
- Una fila por operación cerrada. No uses órdenes individuales, ejecuciones sueltas, resumen, ticks o puntos. Otros CSV pueden servir si contienen activo, dirección, fecha y hora de entrada y resultado en USD. Si faltan encabezados reconocibles, abre Asignar columnas. Máximo de 10 000 filas y 25 MB por archivo.
- Elige la cuenta de origen y el destino. Repite por cuenta. Ajusta la zona horaria del reporte, fecha y separador decimal. El calendario usa el día de entrada de Nueva York. Resta comisión únicamente cuando el resultado es bruto y hay una columna con el costo total.
- Si no hay riesgo, especifica una base para las filas seleccionadas. Si varía, ajusta cada registro antes de interpretar las R. Comprueba neto y cantidad en la vista previa contra la plataforma. Las operaciones entran sin clasificar y pendientes de revisión.
- Se detectan reimportaciones por modo, destino, cuenta de origen, símbolo, lado, fecha, segundo, resultado original y número de repetición. Los registros manuales, reportes corregidos y réplicas entre distintas cuentas no se fusionan solos. Para réplicas importa una sola cuenta y añade las demás en Editar operación.

## Datos y recuperación

El programa vive en %LOCALAPPDATA%\Programs\MINIC Journal. Los datos están en Documentos\MINIC Journal: journal.json, capturas y respaldos. No se cifran. Los cambios crean versiones automáticas en respaldos, hasta 12 recientes y una por día de los últimos 7 días de uso. Las capturas pueden permanecer en disco aunque elimines una operación. Si vienes de la versión 1.0, tus datos se pasaron solos y la carpeta anterior (%APPDATA%\MINIC Journal\Journal) se conservó sin cambios.

En Respaldos descarga un JSON completo en otra unidad. Para recuperarlo, usa Importar JSON y confirma la vista previa. También puedes restaurar una versión interna. Usa solo copias de confianza. Para retirar el programa, ciérralo y elimina su carpeta de programa y los dos accesos. Conserva la carpeta de datos.
