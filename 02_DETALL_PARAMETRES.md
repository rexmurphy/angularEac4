# Vista de Detall amb Paràmetres — Referència ràpida

---

## 1. Definir la ruta amb paràmetre

```typescript
// app.routes.ts
{ path: 'item/:id', component: DetailComponent }
//              ^^^  el : indica que és un paràmetre dinàmic
```

La URL `/item/42` farà que `params['id']` valgui `'42'` (sempre string).

---

## 2. Llegir el paràmetre — ActivatedRoute

Dues maneres de llegir-lo:

```typescript
import { ActivatedRoute } from '@angular/router';
import { inject } from '@angular/core';

export class DetailComponent implements OnInit {
  private route = inject(ActivatedRoute);

  ngOnInit() {
    // Opció A — snapshot (lectura única, per a IDs que no canvien sense recarregar)
    const id = +this.route.snapshot.paramMap.get('id')!;

    // Opció B — observable (quan el paràmetre pot canviar sense destruir el component)
    this.route.params.subscribe(params => {
      const id = +params['id'];   // + converteix string → number
      this.loadItem(id);
    });
  }
}
```

**Quan usar cada opció:**
- `snapshot` → si navegues sempre a un component nou (el normal en detalls).
- `observable` → si pots anar de `/item/1` a `/item/2` sense que el component es destrueixi (ex: botons Anterior/Següent).

En el teu projecte fas servir **l'observable** perquè tens els botons Anterior/Següent.

---

## 3. Cridar l'API — HttpClient al servei

El servei centralitza les crides HTTP. El component no parla mai directament amb `HttpClient`.

```typescript
// item.service.ts
@Injectable({ providedIn: 'root' })
export class ItemService {
  private http = inject(HttpClient);   // o constructor(private http: HttpClient)
  private apiUrl = 'https://jsonplaceholder.typicode.com/posts';

  getItemById(id: number): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/${id}`);
  }
}
```

```typescript
// detail.component.ts — subscripció amb gestió d'estats
loadItem(id: number): void {
  this.loading = true;
  this.itemService.getItemById(id).subscribe({
    next: (data) => {
      this.item = data;
      this.loading = false;
    },
    error: (err) => {
      this.error = 'Element no trobat';
      this.loading = false;
    }
  });
}
```

---

## 4. Estats de càrrega — loading / error / dades

Patró estàndard per a qualsevol component que consulta una API:

```typescript
item: Item | null = null;
loading = true;    // true mentre espera resposta
error = '';        // missatge si falla
```

A la plantilla, els tres estats s'exclouen mútuament:

```html
@if (loading) {
  <div class="loading">Carregant...</div>
}

@if (error) {
  <div class="error">{{ error }}</div>
}

@if (item && !loading) {
  <div class="detail">{{ item.title }}</div>
}
```

---

## 5. Navegació programàtica — Router

```typescript
private router = inject(Router);

goBack(): void {
  this.router.navigate(['/home']);
}

goToNext(): void {
  this.router.navigate(['/item', this.itemId + 1]);
  //                            ^^^^^^^^^^^^^^^^  Angular construeix /item/43
}
```

`Router.navigate` accepta un array: `['/ruta', parametre1, parametre2, ...]`.

---

## 6. Navegar al detall des del llistat

Al component pare (llistat o card), passa l'ID per `routerLink`:

```html
<!-- Opció A — routerLink a la plantilla -->
<a [routerLink]="['/item', item.id]">Veure detall</a>

<!-- Opció B — botó amb clic -->
<button (click)="veureDetall(item.id)">Detall</button>
```

```typescript
// Opció B al component
veureDetall(id: number): void {
  this.router.navigate(['/item', id]);
}
```

---

## 7. Estructura standalone correcta

```typescript
@Component({
  selector: 'app-detail',
  standalone: true,          // ← obligatori en Angular 17+
  imports: [],               // ← dependències del template (pipes, directives, altres components)
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.css'   // ← singular, no styleUrls
})
export class DetailComponent implements OnInit { ... }
```

**Errors comuns de móduls vs standalone:**

| Mòduls (antic) | Standalone (correcte) |
|---|---|
| Sense `standalone: true` | `standalone: true` |
| `styleUrls: ['...']` | `styleUrl: '...'` |
| `*ngIf` | `@if` |
| `*ngFor` | `@for ... track` |
| Imports al NgModule | Imports al `@Component` |

---

## 8. Control flow modern — @if i @for

```html
<!-- Condicional -->
@if (item) {
  <p>{{ item.title }}</p>
} @else {
  <p>No hi ha dades</p>
}

<!-- Bucle — track és obligatori -->
@for (item of items; track item.id) {
  <app-item-card [item]="item" />
} @empty {
  <p>Llista buida</p>
}
```

`*ngIf` i `*ngFor` encara funcionen si importes `NgIf` / `NgFor`, però **@if / @for és la forma correcta en standalone Angular 17+** i no necessita cap import.

---

## 9. Model de dades — Interface

```typescript
// core/models/item.model.ts
export interface Item {
  id: number;
  title: string;
  body: string;
  userId: number;
}
```

Sempre tipeu les respostes de l'API amb una interfície. El servei usa el tipus genèric de `HttpClient`:

```typescript
this.http.get<Item>(`${this.apiUrl}/${id}`)      // retorna Observable<Item>
this.http.get<Item[]>(this.apiUrl)                // retorna Observable<Item[]>
```

---

## 10. Checklist — Vista de detall

- [ ] Ruta amb paràmetre: `{ path: 'item/:id', component: DetailComponent }`
- [ ] Llegir ID amb `ActivatedRoute` (`snapshot` o `params.subscribe`)
- [ ] Convertir a number amb `+params['id']`
- [ ] Servei amb `getItemById(id)` que retorna `Observable<Item>`
- [ ] Component amb estats `loading`, `error`, `item`
- [ ] Plantilla amb `@if` (no `*ngIf`)
- [ ] `standalone: true` i `styleUrl` (singular) al decorador
- [ ] Navegació des del llistat amb `[routerLink]="['/item', item.id]"`
