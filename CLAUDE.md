# Nexus Life Design System (NexusDS)

Este archivo sirve como fuente de verdad para la IA y los desarrolladores sobre el sistema de diseño de Nexus Life.

## Principios
1. **Neutralidad & Elegancia**: Basado en la landing page (`C:\Users\USER\Desktop\Nexus`).
2. **Tokens Semánticos**: Usar `ink`, `muted`, `surface` en lugar de colores planos.
3. **Radios Grandes**: Los contenedores principales usan `rounded-4xl` (32px) o `rounded-3xl` (24px).

## Componentes y Clases (Tokens)
El DS está centralizado en `core/theme/nexusDesignSystem.ts`.

### Tipografía
- `NexusDS.typography.display`: Para títulos inmersivos.
- `NexusDS.typography.label`: Para pequeñas etiquetas con tracking ancho.

### Colores (Tailwind)
- Fondo principal: `bg-surface`
- Texto principal: `text-ink`
- Texto secundario: `text-muted`

## Regla para la IA
Antes de crear cualquier UI, consulta `core/theme/nexusDesignSystem.ts`. Si un diseño no usa estos tokens, debe ser refactorizado.
