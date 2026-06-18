# TemperPisci — Documento Técnico

> App PWA para registro diario de temperaturas de acuarios. Sustituye papel y boli.
> Velocidad máxima: <3 segundos por acuario. Funciona offline.

---

## Qué es

Una Progressive Web App instalable en móvil que digitaliza las rondas diarias de control de temperatura y lecturas de contadores (agua, luz, CO₂...). El operario abre la app, pulsa "Iniciar ronda", toca cada elemento (acuario o contador) y registra el valor. Si la temperatura está fuera de rango, vibra y muestra alerta roja.

El panel de administración permite gestionar acuarios, contadores, zonas y operadores, y ver estadísticas con rangos de fechas configurables.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Vite 8 |
| Estilos | Tailwind CSS v4 (CSS-first, sin `tailwind.config.js`) |
| Estado | Zustand v5 |
| Formularios | React Hook Form v7 |
| Backend/DB | Supabase (PostgreSQL + Auth + Realtime + RLS) |
| PWA | vite-plugin-pwa + manifest.json |
| Offline | IndexedDB via `idb` |
| Gráficas | Recharts (panel admin y estadísticas) |
| Iconos | Lucide React |
| Notificaciones | react-hot-toast |

---

## Estructura de archivos clave

```
TemperPisci/
├── public/
│   ├── manifest.json          # PWA manifest
│   └── icons/                 # Iconos PWA (192 y 512px)
├── scripts/
│   └── gen-icons.js           # Genera los iconos (node scripts/gen-icons.js)
├── src/
│   ├── lib/
│   │   ├── supabase.js        # Cliente Supabase (singleton)
│   │   └── offline.js         # Cola IndexedDB para lecturas sin conexión
│   ├── store/
│   │   ├── authStore.js       # Zustand: usuario, rol, login/logout
│   │   └── roundStore.js      # Zustand: estado de la ronda activa (items unificados)
│   ├── hooks/
│   │   ├── useAuth.js         # Inicializa sesión Supabase
│   │   ├── useRound.js        # startRound, saveReading (acuarios+contadores), finishRound
│   │   ├── useAquariums.js    # Fetch acuarios+contadores + Realtime, exporta flatItems/grouped
│   │   ├── useAlerts.js       # Detección de temperatura fuera de rango
│   │   └── useOnlineStatus.js # Online/offline + sync automático
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── RoundPage.jsx      # Flujo principal: TempInput o CounterInput según _type
│   │   ├── HistoryPage.jsx    # Rondas + borrado admin + lecturas de contadores
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       ├── AquariumsManager.jsx
│   │       ├── ZonesManager.jsx
│   │       ├── OperatorsManager.jsx
│   │       ├── CountersManager.jsx   # NUEVO: gestión de contadores
│   │       └── StatsPage.jsx         # NUEVO: métricas extendidas
│   ├── components/
│   │   └── features/
│   │       ├── admin/
│   │       │   ├── TempChart.jsx       # Gráfico temperatura individual (con rango fechas)
│   │       │   └── CounterForm.jsx     # NUEVO: formulario CRUD contador
│   │       ├── aquariums/
│   │       │   └── AquariumForm.jsx    # Aviso orden duplicado inline
│   │       └── rounds/
│   │           ├── TempInput.jsx       # Input temperatura (inputMode=numeric)
│   │           ├── CounterInput.jsx    # NUEVO: input contador (números grandes, sin decimales)
│   │           ├── AquariumListItem.jsx # Soporta acuarios y contadores (_type)
│   │           └── ManualReadingModal.jsx
│   └── index.css              # Tailwind v4: @import + @theme con colores/fuentes
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql   # Schema base — ejecutar en Supabase Dashboard
│   │   ├── 002_add_manual_name.sql  # Columna manual_name en readings
│   │   └── 003_counters_and_policies.sql  # NUEVO: tablas counters + counter_readings + RLS
│   └── functions/
│       └── create-operator/
│           └── index.ts             # Edge Function (crea operadores)
├── .env.example               # Variables necesarias
└── TECNICO.md                 # Este archivo
```

---

## Setup inicial (primera vez)

### 1. Instalar dependencias

```powershell
cd "C:\Users\druiz\Documents\TemperPisci"
npm install
```

### 2. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) → New project
2. Guarda la **URL del proyecto** y la **anon key** (en Settings → API)

### 3. Aplicar las migraciones de base de datos

1. Supabase Dashboard → SQL Editor
2. Ejecuta en orden:
   - `supabase/migrations/001_initial_schema.sql` → 5 tablas, índices, RLS, trigger, 3 zonas de ejemplo
   - `supabase/migrations/002_add_manual_name.sql` → columna `manual_name` en `readings`
   - `supabase/migrations/003_counters_and_policies.sql` → tablas `counters` y `counter_readings`, política de borrado admin

### 4. Crear el primer usuario admin

**Paso A** — Crear el usuario en Supabase Auth:
1. Supabase Dashboard → Authentication → Users → Add user
2. Rellena email y contraseña

**Paso B** — Darle rol admin en la tabla `operators`:
```sql
INSERT INTO operators (id, name, role)
VALUES ('<UUID del usuario creado>', 'Tu Nombre', 'admin');
```
El UUID lo ves en Authentication → Users.

### 5. Configurar variables de entorno

```powershell
copy .env.example .env.local
```

Edita `.env.local`:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 6. Arrancar en local

```powershell
npm run dev
```

Abre `http://localhost:5173`. Deberías ver la pantalla de login.

---

## Deploy en producción

### Frontend (Vercel — recomendado)

1. `npm run build` — genera la carpeta `dist/`
2. Ve a [vercel.com](https://vercel.com) → New Project → Import Git Repository
3. En Settings → Environment Variables añade:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy → obtienes una URL tipo `temperpisci.vercel.app`

Los operarios abren esa URL en Chrome móvil → Chrome pregunta "¿Añadir a pantalla de inicio?" → queda como app nativa.

### Edge Function (crear operadores desde el panel admin)

```powershell
supabase login
supabase link --project-ref <tu-project-ref>
supabase functions deploy create-operator
```

**Alternativa sin CLI**:
```sql
INSERT INTO operators (id, name, role) VALUES ('<uuid>', 'Nombre', 'operator');
```

---

## Cómo funciona el flujo principal

```
Login → Home → "Iniciar ronda"
  ↓
Lista unificada: acuarios + contadores mezclados por order_index, agrupados por zona
  ↓
Toca un elemento:
  ├─ Acuario → TempInput (input numérico enorme, teclado numérico con signo menos)
  └─ Contador → CounterInput (input entero grande, muestra unidad ej. "m³")
  ↓
Escribe valor → Guardar (o Enter)
  ↓
  ├─ Temperatura OK → flash verde → avance automático al siguiente pendiente
  ├─ Temperatura fuera de rango → rojo + vibración + toast alerta → avanza igualmente
  └─ Contador → siempre flash verde (sin umbral de alerta)
  ↓
Cuando todos registrados → "Finalizar ronda"
```

---

## Roles de usuario

| Rol | Puede |
|-----|-------|
| `operator` | Ver Home, hacer rondas, ver historial propio |
| `admin` | Todo lo anterior + ver historial de todos + panel admin + borrar rondas |

---

## Offline

- Si el móvil pierde conexión durante una ronda, las lecturas de **acuarios** se guardan en IndexedDB
- Las lecturas de **contadores** en modo offline se guardan en el estado local de la ronda (no se sincronizan automáticamente al reconectar — limitación conocida)
- Aparece "N pendientes" en la cabecera
- Al recuperar conexión, las lecturas de acuarios se sincronizan automáticamente con Supabase
- Las rondas **no se pueden iniciar** completamente offline (la creación de la ronda requiere conexión)

---

## Base de datos — tablas

| Tabla | Descripción |
|-------|-------------|
| `zones` | Zonas del recinto (Zona A, Zona B...) |
| `aquariums` | Acuarios con min/max temperatura, order_index |
| `counters` | Contadores/medidores (agua, luz, CO₂...) con unidad y order_index |
| `operators` | Extiende `auth.users`, añade name y role |
| `rounds` | Cada ronda de inspección — `total_aquariums` incluye acuarios + contadores |
| `readings` | Lecturas individuales de temperatura (acuarios y manuales) |
| `counter_readings` | Lecturas de contadores (`value numeric(12,0)`) — CASCADE desde `rounds` |

El campo `sensor_id` en `aquariums` y el campo `source` en `readings` están preparados para integrar termómetros automáticos en el futuro.

### RLS destacada

- `rounds_admin_delete`: admin puede borrar rondas; las `readings` y `counter_readings` asociadas se borran en cascada.
- `counter_readings_own`: operador solo ve lecturas de sus propias rondas.

---

## Panel de administración — rutas

| Ruta | Descripción |
|------|-------------|
| `/admin` | Dashboard: stats resumen + gráfico rápido temperaturas 30d |
| `/admin/aquariums` | CRUD acuarios (aviso si order_index duplicado) |
| `/admin/counters` | CRUD contadores (aviso si order_index duplicado, cross-check con acuarios) |
| `/admin/zones` | CRUD zonas |
| `/admin/operators` | Gestión operadores (crear via Edge Function) |
| `/admin/stats` | Estadísticas extendidas: temp media/min/max por zona, historial acuario individual, historial contador |

---

## Estadísticas extendidas (`/admin/stats`)

- **Temperatura por zona**: selector zona + rango de fechas → temperatura media, mínima, máxima + gráfico de evolución diaria
- **Acuario individual**: selector de todos los acuarios (sin límite) + rango de fechas → gráfico de línea
- **Historial de contadores**: selector contador + rango de fechas → gráfico de evolución del valor registrado

---

## Decisiones de arquitectura importantes

**Tailwind CSS v4**: No hay `tailwind.config.js`. Los colores y fuentes se definen en `src/index.css` dentro de `@theme {}`.

**RLS y admin**: La tabla `operators` tiene una función `is_admin()` con `SECURITY DEFINER` para evitar recursión infinita.

**Lista unificada de items**: La ronda usa `items[]` (mezcla de acuarios y contadores marcados con `_type: 'aquarium'|'counter'`, ordenados por `order_index`). El store `roundStore` ya no distingue entre tipos — `readings` se keya por `item.id` para ambos. El dispatch al tipo correcto de tabla ocurre en `useRound.js`.

**Estado de ronda**: Vive en Zustand (`roundStore`), no en la URL. Si el usuario recarga la página, pierde la ronda en curso.

**Aviso orden duplicado**: `AquariumForm` y `CounterForm` consultan ambas tablas (`aquariums` + `counters`) para detectar `order_index` duplicado, con debounce 400ms via `watch()` de React Hook Form + `useEffect`.

**Edge Function segura**: `create-operator` verifica que el llamante tiene JWT válido de admin.

---

## Comandos útiles

```powershell
npm run dev        # Desarrollo local
npm run build      # Build de producción (genera dist/)
npm run preview    # Preview del build en local
npm run lint       # Linter (debe dar 0 errores en src/)
node scripts/gen-icons.js  # Regenerar iconos PWA
```

---

## Historial de cambios por sesión

### Sesión 2026-06-04 — v1 inicial
- Arquitectura completa: Supabase + React PWA + offline queue

### Sesión 2026-06-10 — Bugs + lectura manual
- Fix loop infinito Zustand v5
- ErrorBoundary global
- Lectura manual durante ronda (modal nombre+zona+temp)
- Migración 002: columna `manual_name` en readings

### Sesión 2026-06-18 — Contadores + métricas + fixes
- **Nuevas tablas**: `counters`, `counter_readings` (migración 003)
- **Contadores en ronda**: items unificados mezclados por order_index; `CounterInput` component
- **Bug lecturas negativas**: `parseFloat()` en `min_temp`/`max_temp`; `inputMode="numeric"` en TempInput
- **Bug stats dropdown**: eliminado `.limit(6)`; TempChart reinicializa `selectedId` correctamente
- **Aviso orden duplicado**: check cross-table en formularios admin
- **Borrado de rondas** (admin): RLS `rounds_admin_delete` + papelera en Historial
- **Métricas extendidas**: `/admin/stats` con temperatura por zona, historial acuario, historial contador
- **Historial ampliado**: lecturas de contadores visibles al expandir una ronda
