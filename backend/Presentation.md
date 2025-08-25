Was ist das Projekt?
Ein URL-Shortener Service mit Enterprise-Grade Sicherheit

Architektur
┌─────────────────┐
│   API Layer     │ ← Express Routes + Middleware
├─────────────────┤
│  Service Layer  │ ← Business Logic (UrlShortener)
├─────────────────┤
│  Utility Layer  │ ← Sanitization, Security
└─────────────────┘

Architekturprinzipien:
1. Dependency Inversion Principle (DIP) & Inversion of Control (IoC)
Einfachere Testbarkeit
```typescript
class UrlShortener {
    constructor(logger: Logger) { // IoC: Logger wird von außen bereitgestellt
        this.#Logger = logger;
    }
}
```

2. Single Responsibility Principle (SRP)
Jede Datei hat eine klare Aufgabe:
sanitizer.ts -> nur Input-Sanitization
security.ts -> nur Security-Headers
url-shortener.ts -> nur URL-Shortening Business Logic
/config -> nur Konfigurationsfiles, welche so einfacher z.B. 

3. Open/Closed Principle (OCP)
Erweiterbarkeit ohne Modifikation
;

```typescript
export const securityMiddleware: RequestHandler[] = [
    securityHeaders,    // Neue Security-Middleware hinzufügbar
    corsConfig,         // ohne bestehenden Code zu ändern
    requestSizeLimit,
    sanitizeQuery
];
```
