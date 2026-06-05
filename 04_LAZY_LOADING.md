# Modularització i Lazy Loading — Referència ràpida

---

## 1. Què és el lazy loading i per què s'usa

Per defecte, Angular empaqueta tots els components en un sol bundle que es carrega a l'inici. Amb lazy loading, els "mòduls" es carreguen **sota demanda**, només quan l'usuari hi navega.

```
Sense lazy loading:
  bundle.js (tot el codi) → es carrega sempre al iniciar

Amb lazy loading:
  main.js (rutes principals) → es carrega sempre
  preferits-chunk.js        → es carrega NOMÉS quan l'usuari va a /preferits
```

**Avantatges:** temps d'inici més ràpid, menys dades descarregades si l'usuari no visita la secció.

---

## 2. Estructura d'un "mòdul" en standalone Angular

En Angular 17+ no hi ha `NgModule`. La modularització s'aconsegueix amb un **fitxer de rutes propi** per cada feature:

```
features/preferits/
  ├── preferits.routes.ts      ← les rutes del mòdul (com un routing module)
  ├── preferits.component.ts   ← component principal
  ├── preferits.component.html
  └── preferits.component.css
```

---

## 3. Fitxer de rutes del mòdul — preferits.routes.ts

```typescript
// features/preferits/preferits.routes.ts
import { Routes } from '@angular/router';

export const PREFERITS_ROUTES: Routes = [
  {
    path: '',                  // path buit = ruta arrel del mòdul (/preferits)
    loadComponent: () =>
      import('./preferits.component').then(m => m.PreferitsComponent)
  }
];
```

Si el mòdul tingués múltiples pàgines:

```typescript
export const PREFERITS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./preferits.component').then(m => m.PreferitsComponent) },
  { path: 'nou', loadComponent: () => import('./nou-preferit.component').then(m => m.NouPreferitComponent) },
  { path: ':id', loadComponent: () => import('./preferit-detall.component').then(m => m.PreferitDetallComponent) }
  // URLs resultants: /preferits, /preferits/nou, /preferits/42
];
```

---

## 4. Connectar el mòdul a app.routes.ts — loadChildren

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: 'home', component: HomeComponent },       // eager — al bundle principal
  { path: 'login', component: LoginComponent },     // eager

  {
    path: 'preferits',
    canActivate: [authGuard],                        // guard a la ruta PARE
    loadChildren: () =>
      import('./features/preferits/preferits.routes')
        .then(m => m.PREFERITS_ROUTES)              // lazy — chunk separat
  },
];
```

**Important:** `PreferitsComponent` **no s'importa** a `app.routes.ts`. Qualsevol import estàtic trencaria el lazy loading perquè inclouria el codi al bundle principal.

---

## 5. loadChildren vs loadComponent

| | `loadChildren` | `loadComponent` |
|---|---|---|
| Carrega | Un fitxer de rutes (Routes[]) | Un component sol |
| Usat a | `app.routes.ts` per apuntar al mòdul | `preferits.routes.ts` per a cada pàgina |
| Quan usar | El mòdul té múltiples pàgines | Ruta simple d'una sola pàgina |

```typescript
// loadChildren → apunta a un fitxer de rutes
loadChildren: () => import('./preferits/preferits.routes').then(m => m.PREFERITS_ROUTES)

// loadComponent → apunta directament a un component
loadComponent: () => import('./preferits/preferits.component').then(m => m.PreferitsComponent)
```

Podries usar `loadComponent` directament a `app.routes.ts` si la secció té una sola pàgina, però `loadChildren` + `preferits.routes.ts` permet escalar i afegir subrutes.

---

## 6. On aplicar la guard

La guard s'aplica a la ruta **pare** a `app.routes.ts`, no a les rutes filles. Aixó protegeix tota la secció d'un sol cop:

```typescript
// ✅ Correcte — guard al pare, protegeix /preferits i totes les seves subrutes
{
  path: 'preferits',
  canActivate: [authGuard],
  loadChildren: () => import('./features/preferits/preferits.routes').then(m => m.PREFERITS_ROUTES)
}

// ❌ Innecessari — no cal repetir la guard a cada ruta filla
// preferits.routes.ts
{ path: '', component: PreferitsComponent, canActivate: [authGuard] }  // redundant
```

---

## 7. Com verificar que el lazy loading funciona

A les DevTools del navegador → pestanya **Network** → filtra per **JS**:

1. Carrega la pàgina (`/home`) → veus `main.js` però **no** cap chunk de preferits.
2. Navega a `/preferits` → apareix un nou fitxer JS (ex: `chunk-ABCD1234.js`).
3. Torna a `/home` i navega de nou a `/preferits` → el chunk **no** es torna a descarregar (ja és a la caché).

---

## 8. Checklist — Lazy loading

- [ ] `features/preferits/preferits.routes.ts` creat amb `PREFERITS_ROUTES`
- [ ] Cada ruta a `preferits.routes.ts` usa `loadComponent` (no `component`)
- [ ] `app.routes.ts` usa `loadChildren` per apuntar a `PREFERITS_ROUTES`
- [ ] `PreferitsComponent` **no** s'importa estàticament a `app.routes.ts`
- [ ] `canActivate: [authGuard]` a la ruta pare, no a les filles
- [ ] `path: ''` a la ruta arrel del mòdul (no `path: 'preferits'`)
