# openGrid Planner

A visual planning tool for [openGrid](https://www.opengrid.world/) cable management systems. Plan your layout, place components, and generate a print list with OpenSCAD parameters.

## Features

### Area Measurement & Grid Recommendation
- Input your available mounting space in millimeters or inches
- Automatically calculates optimal board layouts
- Shows coverage efficiency and waste for each board size option
- Recommends the best-fitting board configuration

### Visual Grid Planner
- Interactive canvas-based grid editor
- Place, move, rotate, and delete components
- Visual representation of the 28mm openGrid system
- Board boundaries clearly shown

### Component Library
- **Channels** - Cable routing channels with configurable width, depth, and separators
- **Grips** - Cable clips with style options (standard, flared, locking)
- **Item Holders** - Device/item holders with ventilation options
- **Vertical Mounts** - Hooks, pegs, shelves, and brackets
- **Cable Routes** - Visual planning aid for cable paths (non-printable)

### Print List Generator
- Generates a complete bill of materials
- Groups identical components with quantities
- Exports OpenSCAD parameters for each component
- Links to MakerWorld customizers
- Export as JSON or text format

## Tech Stack

- React 19 + TypeScript
- Vite for development and building
- Canvas-based grid visualization
- No external UI dependencies

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

1. **Set Dimensions**: Enter your mounting area dimensions
2. **Choose Board Size**: Select from recommended board layouts
3. **Place Components**: Select a tool and click on the grid
4. **Configure**: Click components to edit their parameters
5. **Generate Print List**: Get your OpenSCAD parameters and shopping list

### Keyboard Shortcuts

- `R` - Rotate selected component
- `Delete` / `Backspace` - Delete selected component
- `Escape` - Deselect component

## Compatibility

This planner generates parameters compatible with:
- [openGrid](https://www.opengrid.world/) - 28mm grid system
- [QuackWorks/Underware](https://github.com/AndyLevesque/QuackWorks) - OpenSCAD parametric designs
- [Underware for openGrid](https://makerworld.com/en/models/1329404) - MakerWorld customizer

## Grid System

openGrid uses a **28mm grid** standard, compatible with:
- Gridfinity
- Multiboard
- HSW
- GOEWS
- Standard metric screws

## License

MIT

## Credits

- [openGrid](https://github.com/openGrid-3D) by David D
- [Underware](https://handsonkatie.com/underware/) by Hands on Katie
- [QuackWorks](https://github.com/AndyLevesque/QuackWorks) by Andy Levesque
