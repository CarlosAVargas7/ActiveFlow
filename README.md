# ActiveFlow - Productivity & Health Extension

A GNOME Shell extension that combines dynamic blue light control with Pomodoro timer for enhanced productivity and health.

## Features

- **Pomodoro Timer**: Focus sessions with configurable work/break cycles
- **Dynamic Night Light**: Automatic blue light filtering based on time of day
- **Quick Notes**: Simple task tracking for current session
- **Multi-language Support**: English, Spanish, French, German, Portuguese, Italian, Catalan

## Requirements

- **GNOME Shell**: 44, 45, 46, 47, or 50
- **Dependencies**: 
  - GJS (GNOME JavaScript)
  - GObject Introspection libraries:
    - `libadwaita`
    - `libgtk4`
    - `glib2`
    - `gio`

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone https://github.com/CarlosAVargas7/ActiveFlow.git
   cd ActiveFlow
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Compile TypeScript:
   ```bash
   pnpm tsc
   ```

4. Compile GSettings schema:
   ```bash
   glib-compile-schemas schemas/
   ```

5. Copy to GNOME extensions directory:
   ```bash
   cp -r dist/* metadata.json schemas/ ~/.local/share/gnome-shell/extensions/snaifer@proton.me/
   ```

6. Restart GNOME Shell or log out/in

### Via Extension Manager

1. Download the extension package
2. Install using GNOME Extensions app or Extension Manager
3. Enable the extension

## Configuration

Access settings through:
- GNOME Extensions app → Click gear icon next to ActiveFlow
- Right-click extension icon in top bar → Preferences

**Settings include:**
- Pomodoro session durations
- Daily productivity goals
- Night light temperature and schedule
- Interface language
- Bar display options

## Development

### Building from TypeScript

```bash
# Install TypeScript
pnpm add typescript

# Compile to JavaScript
pnpm tsc

# Copy files to extension directory
cp dist/*.js ~/.local/share/gnome-shell/extensions/snaifer@proton.me/
```

### File Structure

```
ActiveFlow/
├── extension.ts          # Main extension logic
├── prefs.ts              # Settings window
├── schemas/
│   └── *.gschema.xml     # GSettings schema
├── dist/                 # Compiled JavaScript
└── metadata.json         # Extension metadata
```

## Troubleshooting

### "Key not found in schema" errors
Recompile the GSettings schema:
```bash
glib-compile-schemas schemas/
cp schemas/gschemas.compiled ~/.local/share/gnome-shell/extensions/snaifer@proton.me/schemas/
```

### Extension not appearing
1. Check GNOME Shell compatibility
2. Restart GNOME Shell (Alt+F2, type `r`, press Enter)
3. Check system logs for errors

## License

This project is open source. See LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.



# ActiveFlow - Extensión de Productividad y Salud

Una extensión de GNOME Shell que combina el control dinámico de luz azul con un temporizador Pomodoro para mejorar la productividad y la salud.

## Características

- **Temporizador Pomodoro**: Sesiones de enfoque con ciclos de trabajo/descanso configurables
- **Luz Nocturna Dinámica**: Filtrado automático de luz azul según la hora del día
- **Recordatorios de Salud**: Fomenta el movimiento durante los descansos
- **Notas Rápidas**: Seguimiento simple de tareas para la sesión actual
- **Soporte Multiidioma**: Español, inglés, francés, alemán, portugués, italiano, catalán

## Requisitos

- **GNOME Shell**: 44, 45, 46, 47, o 50
- **Dependencias**: 
  - GJS (GNOME JavaScript)
  - Bibliotecas GObject Introspection:
    - `libadwaita`
    - `libgtk4`
    - `glib2`
    - `gio`

## Instalación

### Desde el Código Fuente

1. Clona este repositorio:
   ```bash
   git clone https://github.com/yourusername/ActiveFlow.git
   cd ActiveFlow
   ```

2. Instala las dependencias:
   ```bash
   pnpm install
   ```

3. Compila TypeScript:
   ```bash
   pnpm tsc
   ```

4. Compila el esquema GSettings:
   ```bash
   glib-compile-schemas schemas/
   ```

5. Copia al directorio de extensiones de GNOME:
   ```bash
   cp -r dist/* metadata.json schemas/ ~/.local/share/gnome-shell/extensions/snaifer@proton.me/
   ```

6. Reinicia GNOME Shell o cierra sesión y vuelve a entrar

### Vía Gestor de Extensiones

1. Descarga el paquete de la extensión
2. Instala usando la aplicación Extensiones de GNOME o Extension Manager
3. Activa la extensión

## Configuración

Accede a la configuración a través de:
- Aplicación Extensiones de GNOME → Haz clic en el ícono de engranaje junto a ActiveFlow
- Clic derecho en el ícono de la extensión en la barra superior → Preferencias

**La configuración incluye:**
- Duraciones de sesiones Pomodoro
- Objetivos diarios de productividad
- Temperatura y horario de luz nocturna
- Idioma de la interfaz
- Opciones de visualización en la barra

## Desarrollo

### Compilar desde TypeScript

```bash
# Instalar TypeScript
pnpm add typescript

# Compilar a JavaScript
pnpm tsc

# Copiar archivos al directorio de la extensión
cp dist/*.js ~/.local/share/gnome-shell/extensions/snaifer@proton.me/
```

### Estructura de Archivos

```
ActiveFlow/
├── extension.ts          # Lógica principal de la extensión
├── prefs.ts              # Ventana de configuración
├── schemas/
│   └── *.gschema.xml     # Esquema GSettings
├── dist/                 # JavaScript compilado
└── metadata.json         # Metadatos de la extensión
```

## Solución de Problemas

### Errores de "clave no encontrada en esquema"
Recompila el esquema GSettings:
```bash
glib-compile-schemas schemas/
cp schemas/gschemas.compiled ~/.local/share/gnome-shell/extensions/snaifer@proton.me/schemas/
```

### La extensión no aparece
1. Verifica la compatibilidad con GNOME Shell
2. Reinicia GNOME Shell (Alt+F2, escribe `r`, presiona Enter)
3. Revisa los registros del sistema en busca de errores

## Licencia

Este proyecto es de código abierto. Consulta el archivo LICENSE para más detalles.

## Contribuciones

¡Las contribuciones son bienvenidas! No dudes en enviar problemas y pull requests.

