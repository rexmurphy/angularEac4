# Sistema de Rutas en Angular — Referencia rápida

---

## 1. Cómo funciona el sistema de rutas

El router de Angular **sustituye** el contenido del `<router-outlet>` según la URL del navegador.

```
URL /home  →  router busca en app.routes.ts  →  renderiza HomeComponent
```

**Tres piezas clave:**

| Pieza | Dónde | Para qué |
|---|---|---|
| `app.routes.ts` | Define las rutas | Mapa URL → Componente |
| `app.config.ts` | Registra el router | `provideRouter(routes)` |
| `<router-outlet>` | En la plantilla | Marca dónde se renderiza |

---

## 2. app.routes.ts — Anatomía de una ruta

```typescript
export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },  // redirige raíz
  { path: 'home', component: HomeComponent },             // ruta simple
  { path: 'item/:id', component: DetailComponent },       // con parámetro
  { path: 'preferits', component: PreferitsComponent, canActivate: [authGuard] }, // con guard
  { path: 'login', component: LoginComponent },
  { path: '404', component: NotFoundComponent },
  { path: '**', redirectTo: '/404' }                      // wildcard — SIEMPRE al final
];
```

**Reglas importantes:**
- `pathMatch: 'full'` solo en `path: ''` (ruta vacía), para que no se aplique a todo.
- El `path: '**'` debe ser **el último** — el router recorre las rutas en orden.

---

## 3. app.config.ts — Registrar el router

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),   // ← esto activa el sistema de rutas
    provideClientHydration()
  ]
};
```

Sin `provideRouter(routes)` no hay navegación.

---

## 4. En las plantillas — RouterLink y RouterOutlet

```html
<!-- En app.component.html — donde se renderiza la página activa -->
<router-outlet></router-outlet>

<!-- En el header — enlaces de navegación -->
<a routerLink="/home">Inici</a>
<a routerLink="/search" routerLinkActive="active">Cerca</a>

<!-- routerLinkActive añade la clase CSS cuando la ruta está activa -->
<!-- [routerLinkActiveOptions]="{exact: true}"  solo en rutas exactas (ej: /home) -->
```

**Imports necesarios en el componente:**
```typescript
imports: [RouterLink, RouterLinkActive]  // en el header
imports: [RouterOutlet]                  // en app.component
```

---

## 5. Parámetros de ruta — leer :id

Ruta definida como `{ path: 'item/:id', component: DetailComponent }`.

```typescript
import { ActivatedRoute } from '@angular/router';
import { inject } from '@angular/core';

export class DetailComponent {
  private route = inject(ActivatedRoute);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');  // lectura única
    // o con observable (si el parámetro puede cambiar sin recargar):
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
    });
  }
}
```

---

## 6. Navegación programática — Router.navigate

Cuando necesitas navegar desde código (ej: después de un login):

```typescript
import { Router } from '@angular/router';
import { inject } from '@angular/core';

export class LoginComponent {
  private router = inject(Router);

  alEnviarFormulari() {
    const ok = this.authService.login(email, password);
    if (ok) {
      this.router.navigate(['/preferits']);       // navega a /preferits
      // o con queryParams:
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/preferits' } });
    }
  }
}
```

---

## 7. Guards — Proteger rutas

Una **guard funcional** (`CanActivateFn`) decide si se puede acceder a la ruta:

```typescript
// src/app/guards/auth.guard.ts
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../serveis/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaAutenticat()) {
    return true;                                    // acceso permitido
  }
  return router.createUrlTree(['/login'], {         // redirige a login
    queryParams: { returnUrl: state.url }           // guarda la URL de origen
  });
};
```

Se aplica en la ruta con `canActivate`:
```typescript
{ path: 'preferits', component: PreferitsComponent, canActivate: [authGuard] }
```

**Flujo:** usuario accede a `/preferits` → guard ejecuta → si no autenticado → redirige a `/login?returnUrl=/preferits`.

---

## 8. BehaviorSubject en el AuthService

```typescript
// Estado reactivo del usuario
private usuariActual$ = new BehaviorSubject<Usuari | null>(null);

// Leer el valor actual (síncrono) — usado en la guard
this.usuariActual$.value

// Leer como Observable (asíncrono) — usado en la plantilla con async pipe
this.usuariActual$.asObservable()

// Cambiar el valor
this.usuariActual$.next({ id: 1, nom: 'Admin', email });  // login
this.usuariActual$.next(null);                             // logout
```

---

## 9. Async pipe en la plantilla

En lugar de suscribirse manualmente, usa `| async` en el HTML:

```html
<!-- header.component.html -->
@if (usuari$ | async; as usuari) {
  <span>{{ usuari.nom }}</span>
  <button (click)="logout()">Tancar sessió</button>
} @else {
  <a routerLink="/login">Iniciar sessió</a>
}
```

```typescript
// header.component.ts
export class HeaderComponent {
  private authService = inject(AuthService);
  usuari$ = this.authService.obtenirUsuari();  // Observable<Usuari | null>

  logout() {
    this.authService.logout();
  }
}
```

**Import necesario:** `AsyncPipe` en el array `imports` del componente.

---

## 10. Checklist — Qué necesitas para que todo funcione

- [ ] `app.routes.ts` — ruta `/preferits` con `canActivate: [authGuard]`
- [ ] `app.routes.ts` — ruta `/login` apuntando a `LoginComponent`
- [ ] `app.config.ts` — `provideRouter(routes)` presente
- [ ] `auth.service.ts` — BehaviorSubject + login/logout/estaAutenticat
- [ ] `auth.guard.ts` — función `authGuard: CanActivateFn`
- [ ] `login.component` — formulario + llamada a `authService.login()` + `router.navigate`
- [ ] `header.component` — async pipe mostrando usuario o enlace de login
- [ ] `<router-outlet>` en `app.component.html`
