# Optimitzacions de Rendiment — Referència ràpida

---

## 1. Estratègia de detecció de canvis — OnPush

Per defecte Angular usa `ChangeDetectionStrategy.Default`: revisa **tot l'arbre de components** en cada event (click, timer, resposta HTTP...). Amb llistes grans, això és molt costós.

`OnPush` limita quan Angular revisa el component:

| | Default | OnPush |
|---|---|---|
| Quan es revisa | Sempre | Només quan canvia un `@Input` (per referència), un Observable, o un event del propi component |
| Rendiment | Pitjor | Millor |
| Requisit | Cap | Els `@Input` han de ser **immutables** (nous objectes, no mutació) |

### Aplicar OnPush

```typescript
import { Component, ChangeDetectionStrategy, Input } from '@angular/core';

@Component({
  selector: 'app-item-card',
  standalone: true,
  templateUrl: './item-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush   // ← aquí
})
export class ItemCardComponent {
  @Input() item!: Item;   // OnPush detecta canvis quan item és una nova referència
}
```

### Regla clau amb OnPush

```typescript
// ❌ Mutació — OnPush NO detecta el canvi (mateixa referència d'array)
this.items.push(nouItem);

// ✅ Nova referència — OnPush SÍ detecta el canvi
this.items = [...this.items, nouItem];
```

---

## 2. Virtualització de llistes — Angular CDK

Amb una llista de 100+ elements, el DOM conté 100+ nodes sempre. **Virtual scrolling** renderitza només els elements visibles a la pantalla.

```
Sense virtualització: 100 elements al DOM sempre
Amb virtualització:   ~10 elements al DOM (els visibles) + recicla mentre scrolls
```

### Instal·lació

```bash
npm install @angular/cdk@18 --legacy-peer-deps
```

### Ús al component

```typescript
// home.component.ts
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  standalone: true,
  imports: [ScrollingModule, ItemCardComponent],  // ← ScrollingModule
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent {
  items: Item[] = [];

  trackById(_index: number, item: Item): number {
    return item.id;   // ajuda Angular a identificar elements reutilitzables
  }
}
```

```html
<!-- home.component.html -->
<cdk-virtual-scroll-viewport itemSize="90" class="scroll-viewport">
  <app-item-card
    *cdkVirtualFor="let item of items; trackBy: trackById"
    [item]="item"
  />
</cdk-virtual-scroll-viewport>
```

### CSS obligatori — el viewport necessita alçada fixa

```css
/* home.component.css */
.scroll-viewport {
  height: 600px;    /* alçada fixa — OBLIGATORI, sinó el scroll no funciona */
  width: 100%;
}
```

### Paràmetres de cdk-virtual-scroll-viewport

| Paràmetre | Descripció | Exemple |
|---|---|---|
| `itemSize` | Alçada en px de cada element | `itemSize="90"` |
| `minBufferPx` | Px mínims de buffer fora de la vista | `minBufferPx="200"` |
| `maxBufferPx` | Px màxims de buffer | `maxBufferPx="400"` |

---

## 3. trackBy — evitar re-renderitzar elements

Sense `trackBy`, quan l'array canvia Angular destrueix i recrea tots els elements del DOM. Amb `trackBy`, reutilitza els nodes existents si l'ID no ha canviat.

```typescript
// Al component
trackById(_index: number, item: Item): number {
  return item.id;   // identificador únic i estable
}
```

```html
<!-- A la plantilla — igual amb @for que amb *cdkVirtualFor -->
@for (item of items; track item.id) { ... }

<div *cdkVirtualFor="let item of items; trackBy: trackById"> ... </div>
```

**Nota:** `@for` requereix `track` obligatòriament (Angular 17+). `*cdkVirtualFor` usa `trackBy` com a funció.

---

## 4. *cdkVirtualFor vs @for

| | `@for` | `*cdkVirtualFor` |
|---|---|---|
| Sintaxi | Control flow natiu (Angular 17+) | Directiva del CDK |
| Virtualització | ❌ No | ✅ Sí |
| Necessita import | Res (built-in) | `ScrollingModule` |
| Requereix viewport | No | Sí (`cdk-virtual-scroll-viewport`) |
| Quan usar | Llistes petites (<50 elements) | Llistes grans (100+ elements) |

---

## 5. Combinació òptima

Les tres optimitzacions juntes es complementen:

```
OnPush         → menys cicles de detecció de canvis
Virtual scroll → menys nodes al DOM
trackBy        → menys destruccions/recreacions de components
```

```typescript
@Component({
  imports: [ScrollingModule, ItemCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush   // 1. OnPush al contenidor
})
export class HomeComponent {
  items: Item[] = [];
  trackById(_i: number, item: Item) { return item.id; }  // 3. trackBy
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush   // 1. OnPush també al fill
})
export class ItemCardComponent {
  @Input() item!: Item;
}
```

```html
<cdk-virtual-scroll-viewport itemSize="90">   <!-- 2. Virtual scroll -->
  <app-item-card
    *cdkVirtualFor="let item of items; trackBy: trackById"
    [item]="item"
  />
</cdk-virtual-scroll-viewport>
```

---

## 6. Mesurar l'impacte — DevTools

**Angular DevTools** (extensió de Chrome):
- Pestanya **Profiler** → grava una interacció → veus quins components s'han revisat i quant temps han trigat.
- Amb `Default`: veus tots els components marcats en cada cicle.
- Amb `OnPush`: veus molts menys components marcats.

**Chrome DevTools → Performance:**
1. Obre la pestanya Performance.
2. Grava mentre scrollejes la llista.
3. Compara el temps de "Rendering" amb i sense virtual scroll.

---

## 7. Checklist — Optimitzacions

- [ ] `ChangeDetectionStrategy.OnPush` al component contenidor (HomeComponent)
- [ ] `ChangeDetectionStrategy.OnPush` al component fill (ItemCardComponent)
- [ ] `@Input() item!: Item` al component fill (necessari per a OnPush)
- [ ] `@angular/cdk` instal·lat (`npm install @angular/cdk@18`)
- [ ] `ScrollingModule` importat al component
- [ ] `<cdk-virtual-scroll-viewport itemSize="XX">` al template
- [ ] `*cdkVirtualFor` en lloc de `@for` dins el viewport
- [ ] `trackBy` definit i aplicat
- [ ] Alçada fixa al `.scroll-viewport` al CSS
