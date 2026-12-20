---
name: nexus-ds
description: Design system guidelines and tokens for Nexus Life UI overhaul based on web landing page (Option C).
---

# Nexus Life Design System (NexusDS)

Use `core/theme/nexusDesignSystem.ts` as the single source of truth for all UI styling across screens.

## Core Principles
1. **Neutral & Elegant**: Inspired by the Next.js landing page (`C:\Users\USER\Desktop\Nexus`).
2. **Semantic Tokens**: Always use `ink`, `muted`, `surface`, `border`, and `brand-*` instead of raw Tailwind slate/gray colors.
3. **Generous Radios**: Containers and inputs use `rounded-3xl` (24px) or `rounded-4xl` (32px), with `rounded-2xl` (16px) for inner fields/buttons.
4. **Mobile Typography & Spacing**: Single-column layouts with 24px side padding (`px-6`), 52px+ touch targets for inputs, 13-14px labels with tracking.

## Quick Reference
- **Background**: `bg-surface dark:bg-dark-surface`
- **Text Primary**: `text-ink dark:text-dark-ink`
- **Text Secondary / Muted**: `text-muted dark:text-dark-muted`
- **Brand Accent**: `text-brand-600 dark:text-brand-400`
- **Cards & Surfaces**: `bg-white dark:bg-dark-surface-soft border border-border dark:border-dark-border rounded-3xl`
