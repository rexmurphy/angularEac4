# Verificació i Build de Producció — Referència ràpida

---

## 1. Executar el build de producció

```bash
ng build
# o explícitament:
ng build --configuration production
```

Angular CLI compila, minifica, i genera els bundles a `dist/<nom-projecte>/`.

---

## 2. Llegir la sortida del build

```
Browser bundles        
Initial chunk files     | Names               |  Raw size | Estimated transfer size
chunk-DYNUA5CF.js       | -                   | 259.86 kB |               70.21 kB   ← framework
main-WUSIHMUR.js        | main                |  67.72 kB |               15.79 kB   ← codi app
polyfills-FFHMD2TL.js   | polyfills           |  34.52 kB |               11.28 kB
                        | Initial total       | 362.92 kB |               98.11 kB

Lazy chunk files        | Names               |  Raw size | Estimated transfer size
chunk-GRHMUNJX.js       | preferits-component |   618 bytes               ← lazy ✅
chunk-EK6CVNZT.js       | preferits-routes    |   155 bytes               ← lazy ✅
```

**Columnes:**
- **Raw size** — mida real del fitxer
- **Estimated transfer size** — mida comprimida amb gzip (la que rep el navegador)
- **Initial chunk files** — es carreguen sempre en iniciar l'app
- **Lazy chunk files** — es carreguen sota demanda quan l'usuari hi navega

**Senyal que el lazy loading funciona:** el component protegit (`preferits-component`) apareix a **Lazy chunk files**, no a Initial.

---

## 3. Optimitzacions que aplica ng build automàticament

| Optimització | Efecte |
|---|---|
| **Tree shaking** | Elimina codi importat però no usat |
| **Minificació** | Elimina espais, escurça noms de variables |
| **Compressió** | Genera fitxers `.br` (Brotli) i `.gz` (gzip) |
| **Hashing** | Afegeix hash al nom (`main-WUSIHMUR.js`) per cache-busting |
| **Differential loading** | Genera bundles per a navegadors moderns i antics |

---

## 4. Analitzar mida dels bundles — source-map-explorer

Per veure **quina biblioteca ocupa més espai** dins cada bundle:

```bash
# Instal·lar
npm install -g source-map-explorer

# Generar build amb source maps
ng build --source-map

# Analitzar
source-map-explorer dist/cataleg-universal/browser/main-*.js
```

Obre una visualització interactiva (treemap) que mostra el pes de cada dependència.

---

## 5. Verificar el build localment

```bash
# Servir el dist com si fos producció
npx http-server dist/cataleg-universal/browser -p 8080

# o amb Angular (inclou SSR)
node dist/cataleg-universal/server/server.mjs
```

**Checklist de verificació manual:**
- [ ] La pàgina d'inici carrega (`/home`)
- [ ] La cerca funciona (`/search`)
- [ ] El detall carrega dades de l'API (`/item/1`)
- [ ] `/preferits` sense login → redirigeix a `/login`
- [ ] Login amb `admin@test.com` / `1234` → redirigeix a `/preferits`
- [ ] Header mostra nom d'usuari quan autenticat
- [ ] Botó "Tancar sessió" funciona
- [ ] URL incorrecta → redirigeix a `/404`
- [ ] El scroll virtual funciona a `/home`

---

## 6. SSR — Server Side Rendering

Aquest projecte inclou **SSR** (`@angular/ssr`). El build genera dos targets:

```
Browser bundles  → s'executen al navegador del client
Server bundles   → s'executen a Node.js per pre-renderitzar HTML
```

**Per què SSR?**
- El servidor envia HTML ja renderitzat → el navegador mostra contingut immediatament
- Millora el SEO (els crawlers veuen contingut real, no una pàgina buida)
- `provideClientHydration()` a `app.config.ts` permet que Angular reutilitzi el DOM renderitzat pel servidor

```
Prerendered 5 static routes.   ← Angular ha pre-renderitzat les rutes estàtiques
```

---

## 7. Flags útils de ng build

```bash
ng build                          # producció (per defecte)
ng build --configuration development  # dev (sense minificació)
ng build --source-map             # inclou source maps per depurar
ng build --stats-json             # genera stats.json per webpack-bundle-analyzer
ng build --base-href /subpath/    # si l'app no és a l'arrel del domini
```

---

## 8. Checklist — Build de producció

- [ ] `ng build` sense errors ni warnings crítics
- [ ] El component lazy (`preferits`) apareix a **Lazy chunk files**
- [ ] El bundle inicial és raonable (<500 kB raw, <150 kB gzip)
- [ ] Tots els fitxers a `dist/` (no cal afegir-los al git)
- [ ] `.gitignore` inclou `dist/`
- [ ] Verificació manual de les rutes principals al build servit
