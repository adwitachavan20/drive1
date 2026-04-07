# Design Brief: Premium Racing Game

## Tone & Differentiation
High-octane, racing-focused UI. Dark cockpit aesthetic with electric cyan accents. Minimal, sharp — functional and fast. No skeuomorphism. Dashboard-inspired HUD overlays prioritize gameplay clarity over decoration.

## Color Palette

| Token | OKLCH | Purpose |
|-------|-------|---------|
| Primary | 65 0.25 264 | Cyan accent for speed, alerts, active states |
| Secondary | 65 0.23 28 | Warm orange for warnings, damage, fuel low |
| Accent | 65 0.21 264 | High-energy highlights, interactive elements |
| Destructive | 58 0.26 25 | Critical errors, collision damage |
| Background | 8 0 0 | Deep charcoal cockpit base |
| Card | 12 0 0 | Elevated HUD panels, semi-transparent |
| Muted | 20 0 0 | Secondary text, inactive states |
| Foreground | 98 0 0 | High-contrast white for critical numbers |

## Typography
**Display**: General Sans (bold, geometric sans-serif for HUD titles, speed display, mission names)  
**Body**: DM Sans (clean, readable for UI text, stat labels, instructions)  
**Mono**: Geist Mono (dashboard metrics, timer, distance counters)

## Elevation & Depth
**Card**: `bg-card border border-border rounded-sm` — sharp 6px radius, minimal shadow, semi-transparent backdrop  
**HUD Panel**: `bg-card/95 shadow-hud-glow` — elevated with subtle cyan glow, inset shadow for depth  
**Muted Surface**: `bg-muted/20` — subtle background for less critical info

## Structural Zones

| Zone | Treatment | Purpose |
|------|-----------|---------|
| Main Game View | Full-viewport 3D canvas | Racing scene dominates |
| HUD Overlay | Positioned absolute, minimal opacity | Speed, fuel, timer, score without blocking view |
| Main Menu | Full `bg-background`, centered layout | Mission selection, career progress |
| Results Screen | Card-based, `bg-card`, centered modal | Mission results, rating, stats |
| Bottom Controls | Mobile-first touch zones, `bg-muted/30` | On-screen buttons (accelerate, brake, steer) |

## Component Patterns
**Gauge Bar**: `gauge-bar` + `gauge-fill` — thin accent bar with smooth fill animation  
**HUD Stat**: `hud-stat` — mono, bold, all-caps labels + large values in accent color  
**Mission Card**: `mission-card` — sharp border, minimal padding, `bg-card` with `border-border`  
**Button**: Primary (cyan bg, dark text), Secondary (border-only, cyan text)

## Motion & Animation
**Gauge Fill**: `transition-all duration-300` — smooth fuel/health depletion  
**Pulse Glow**: `animate-pulse-glow` — subtle 2s loop for active alerts  
**Shift In**: `animate-shift-in` — quick 0.3s slide-in for HUD updates  
**No bounce, no easing-out**: Snappy, responsive motion matches racing intensity.

## Constraints
- HUD elements max 25% opacity to preserve game view
- Numeric hierarchy: speed (largest, cyan), fuel/timer (secondary size), score (small, muted)
- All interactive zones have 44px+ touch targets on mobile
- High contrast enforced: foreground-to-background ≥ 0.8 lightness difference
- No decorative gradients; cyan/orange used sparingly for state changes only
- Font weights: display (700), body (500), labels (600)

## Signature Detail
**Dashboard Metrics in Monospace**: Speedometer, fuel gauge, and timer rendered in Geist Mono with all-caps labels and right-aligned numeric values. Creates authentic racing dashboard feel without skeuomorphism — functional typography as design.
