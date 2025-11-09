# Voice Agent Beta

A custom WeWeb element component.

## Development

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn

### Installation

```bash
npm install
```

### Development Server

Start the development server (default port 8080):

```bash
npm run serve
```

Or specify a custom port:

```bash
npm run serve -- port=4040
```

The component will be served over HTTPS at `https://localhost:8080` (or your custom port).

**Important**: Your browser needs to authorize the self-signed certificate. Click on "Advanced Settings" then "Continue to localhost".

### Building

Build the component for production:

```bash
npm run build
```

## Component Structure

- `src/wwElement.vue` - Main component file
- `ww-config.js` - Component configuration for WeWeb editor
- `package.json` - Project dependencies and scripts

## Usage

This component can be used in the WeWeb editor. Make sure to configure the component properties in `ww-config.js` and implement the functionality in `src/wwElement.vue`.

