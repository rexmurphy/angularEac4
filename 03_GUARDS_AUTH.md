# Guàrdies i Gestió d'Estat — Referència ràpida

---

## 1. Com funciona el sistema complet

```
Usuari → /preferits → authGuard → estaAutenticat()?
                                      ├─ true  → mostra PreferitsComponent
                                      └─ false → redirigeix a /login?returnUrl=/preferits
                                                      │
                                               login exitós → navega a /preferits
```

---

## 2. BehaviorSubject — l'estat global de l'usuari

```typescript
// auth.service.ts
private usuariActual$ = new BehaviorSubject<Usuari | null>(null);
```

| Operació | Codi | Quan s'usa |
|---|---|---|
| Llegir valor actual (síncron) | `this.usuariActual$.value` | A la guard |
| Llegir com a Observable | `this.usuariActual$.asObservable()` | Al header (async pipe) |
| Canviar l'estat | `this.usuariActual$.next(valor)` | Al login i logout |

```typescript
login(email: string, contrasenya: string): boolean {
  if (email === 'admin@test.com' && contrasenya === '1234') {
    this.usuariActual$.next({ id: 1, nom: 'Admin', email }); // autenticat
    return true;
  }
  return false;
}

logout(): void {
  this.usuariActual$.next(null); // no autenticat
}

estaAutenticat(): boolean {
  return this.usuariActual$.value !== null; // síncron, per a la guard
}
```

**Per què BehaviorSubject?** Guarda l'últim valor emès i el dóna immediatament a qualsevol subscripció nova. Altres components (header) sempre saben l'estat actual sense haver d'esperar un event.

---

## 3. Guard funcional — CanActivateFn

```typescript
// guards/auth.guard.ts
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../serveis/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaAutenticat()) {
    return true;                                   // accés permès
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }          // guarda /preferits per tornar-hi
  });
};
```

**Punts clau:**
- És una **funció**, no una classe (Angular 15+). No necessita `implements CanActivate`.
- Usa `inject()` en lloc de constructor perquè no és una classe instanciada per Angular.
- `state.url` és la URL a la qual intentava accedir l'usuari (ex: `/preferits`).
- `router.createUrlTree` és la forma correcta de redirigir des d'una guard (no `router.navigate`).

---

## 4. Aplicar la guard a la ruta

```typescript
// app.routes.ts
import { authGuard } from './guards/auth.guard';

{ path: 'preferits', component: PreferitsComponent, canActivate: [authGuard] }
```

`canActivate` accepta un array — pots encadenar múltiples guards.

---

## 5. Component de Login

```typescript
// login.component.ts
@Component({
  standalone: true,
  imports: [FormsModule],   // ← necessari per ngModel i ngSubmit
  ...
})
export class LoginComponent {
  email = '';
  contrasenya = '';
  error = '';

  constructor(private authService: AuthService, private router: Router) {}

  enviarFormulari(): void {
    const ok = this.authService.login(this.email, this.contrasenya);
    if (ok) {
      this.router.navigate(['/preferits']);
    } else {
      this.error = 'Credencials incorrectes';
    }
  }
}
```

```html
<!-- login.component.html -->
<form (ngSubmit)="enviarFormulari()" #loginForm="ngForm">

  <input type="email" [(ngModel)]="email" name="email" required />
  <input type="password" [(ngModel)]="contrasenya" name="contrasenya" required />

  @if (error) {
    <div class="error-msg">{{ error }}</div>
  }

  <button type="submit">Entrar</button>
</form>
```

**Tres coses obligatòries a cada `<input>` amb ngModel:**
1. `[(ngModel)]="propietat"` — binding bidireccional
2. `name="nom"` — identificador dins el formulari
3. `required` — validació (opcional però recomanat)

---

## 6. Indicador d'autenticació al header

```typescript
// header.component.ts
@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe],  // ← AsyncPipe obligatori
  ...
})
export class HeaderComponent {
  usuari$ = this.authService.obtenirUsuari();  // Observable<Usuari | null>

  constructor(private authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
```

```html
<!-- header.component.html -->
@if (usuari$ | async; as usuari) {
  <span>{{ usuari.nom }}</span>
  <button (click)="logout()">Tancar sessió</button>
} @else {
  <a routerLink="/login">Iniciar sessió</a>
}
```

**Com funciona `| async; as usuari`:**
- `| async` — es subscriu a l'Observable automàticament (i es dessubscriu quan el component es destrueix).
- `; as usuari` — assigna el valor emès a una variable local del template.
- Quan el BehaviorSubject emet `null` (logout), entra al bloc `@else`.

---

## 7. Diferències clau: inject() vs constructor

Ambdues formes funcionen en components standalone:

```typescript
// Forma A — inject() com a camp de classe (Angular 14+)
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
}

// Forma B — constructor (clàssic, sempre funciona)
export class LoginComponent {
  constructor(private authService: AuthService, private router: Router) {}
}
```

A les **guards funcionals**, `inject()` és l'única opció perquè no hi ha constructor.

**Problema amb `strict: true` (mode estricte de TypeScript):**

Amb `strict: true` al `tsconfig.json`, `inject()` pot retornar `unknown` si TypeScript no pot inferir el tipus automàticament. La solució és anotar el tipus explícitament:

```typescript
// ❌ Pot fallar amb strict: true
private authService = inject(AuthService);
usuari$ = this.authService.obtenirUsuari(); // Error: authService is unknown

// ✅ Solució — tipus explícit
private authService: AuthService = inject(AuthService);
usuari$: Observable<Usuari | null> = this.authService.obtenirUsuari();
```

A més, si uses `usuari$` com a camp de classe inicialitzat amb `this.authService`, cal que `authService` aparegui **abans** a la declaració (l'ordre importa en els camps de classe).

---

## 8. Checklist — Sistema d'autenticació complet

- [ ] `serveis/auth.service.ts` — `BehaviorSubject`, `login()`, `logout()`, `estaAutenticat()`, `obtenirUsuari()`
- [ ] `guards/auth.guard.ts` — `CanActivateFn` amb `inject()`, retorna `true` o `createUrlTree`
- [ ] `app.routes.ts` — ruta `/preferits` amb `canActivate: [authGuard]`
- [ ] `login.component.ts` — importa `FormsModule`, crida `authService.login()`, navega amb `router.navigate`
- [ ] `login.component.html` — `(ngSubmit)`, `[(ngModel)]` + `name` a cada input, `@if (error)`
- [ ] `header.component.ts` — importa `AsyncPipe`, exposa `usuari$`, mètode `logout()`
- [ ] `header.component.html` — `@if (usuari$ | async; as usuari)` amb bloc `@else`
