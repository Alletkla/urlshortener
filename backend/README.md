# Projekt Setup
## Node 
`nvm use`
Node 22.18 as latest LTS Node Version.

## Dependencies
`npm ci`

# Decisions

## Typescript
could have used node.js [native typescript support](https://nodejs.org/docs/latest-v23.x/api/typescript.html#typescript-features) (since v22.6), but still in active development. -> using tsx & tsc

## Linting & Formatting
- **Biome** - Fast, modern all-in-one tool for linting and formatting
- **Configuration**: `biome.json` with TypeScript support and common rules
- **CLI Commands**:
  - `npm run lint` - Check for linting issues
  - `npm run lint:fix` - Fix linting issues automatically
  - `npm run format` - Check formatting
  - `npm run format:fix` - Fix formatting automatically
  - `npm run check` - Run both linting and formatting checks
  - `npm run check:fix` - Fix both linting and formatting issues

## Web Server
- express as defacto standard on node.js apps 

### OPenAPI Docu
- generate automatically through tested routes with [Optic](https://github.com/opticdev/optic)

## Dependency Injection:
- Kein DI Container für simplen Dependencies

## Storage
- in memory: am schnellsten zu implementieren - gut für demo
- JSON: okay zu implementieren -> aufwand, der nicht skalierbar ist
- mongodb: gut zu intergrieren in js environment, geringere performance als relationale Datenbank

## Security
- Input Validation
    - Zod URL Schema
    - 1 - 2048 Zeichen
    - Protokol Validierung
    - Abwehr von potentiell fragwürden URLS (siehe `config/security.ts`)
    - Request Size Limiting
- Sanitization
    - leading / trailing Whitespace entfernen
    - eliminiert null bytes und KOntollsequenzen
    - entfernt traling slash (außer bei root Route)
    - entfernt default ports (80,443)
- Log Sanitaziations
    - unwahrscheinlich, hier in der Demo, aber wenig Aufwand, und eine Sicherheitsstufe mehr (passwörter, tokens, keys, secrets) (siehe: `utils/sanitizer.ts - sanitizeForLogging`)
- Cors (siehe `config/security.ts`)
- Rate Limiting `src/api/middlware/rate-limit.ts`

## short Code Generation
- Encoding:
    - Why Base62?
    - URL-friendly: benuztt nur alphanumerische Zeichen, keine beonsderen symbole (z.B. =)
    - Kompakt: Mehr Zeichen als base10 (nur zahlen), Base 36 (Zahlen + GroßBuchstaben), (etwas) weniger als base64
- Probleme: Kollisionen, Vorhersagbarkeit
    - für den Anfang: random generation mit Kollisionserkennung
- Problem: Längen Optimierung
    - Base62 Encoding für kürzere Codes
    - Länge: Base62: 62^6 Zeichen: 56.800.235.584 Kombinationen

## Monitoring + Logging
- Winston logger
- status endpoint `/status`
- Daten/Statistik endpoint `/stats`



# Todo:
- [ ] multiple URL conversion
- [ ] Review Security Headers
- [x] rate Limiting
