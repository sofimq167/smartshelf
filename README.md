# SmartShelf — Intelligent Inventory System

> Demo profesional de los patrones de diseño **Command** y **Template Method** aplicados en un sistema de inventario inteligente con predicción de demanda y resurtido automatizado.

---

## Instalación y ejecución

```bash
npm install
npm run dev
```

Abre `http://localhost:5173` en tu navegador.

---

## Arquitectura del proyecto

```
src/
├── data/
│   └── products.js           # Catálogo inicial de productos con historial de demanda
├── patterns/
│   ├── PredictionTemplate.js # Template Method: clase base + 3 implementaciones concretas
│   └── Command.js            # Command Pattern: base + 2 comandos + OrderInvoker
├── services/
│   └── PredictionService.js  # Fábrica de modelos y cálculo de reorden
├── utils/
│   └── stockUtils.js         # Helpers para estado de stock y UI
└── components/
    ├── Header.jsx             # Barra superior con métricas globales
    ├── InventoryPanel.jsx     # Panel izquierdo: lista de productos
    ├── PredictionPanel.jsx    # Panel central: pipeline de predicción
    └── OrderPanel.jsx         # Panel derecho: cola e historial de órdenes
```

### Decisiones de diseño

- **Sin backend, sin TypeScript**: toda la lógica vive en clases ES6 puras para máxima claridad educativa.
- **Estado React desacoplado de los patrones**: los patrones no dependen de React; son POJO que se inyectan con funciones de actualización.
- **`OrderInvoker` fuera del estado React**: vive en el módulo scope de `App.jsx` para persistir entre renders sin recrearse.

---

## Patrón Template Method

### ¿Qué problema resuelve?

Todos los algoritmos de predicción de demanda comparten el mismo flujo de trabajo:

1. Recopilar datos históricos
2. Preprocesar la serie temporal
3. Ejecutar el modelo matemático
4. Retornar el resultado normalizado

Sin Template Method, cada algoritmo reimplementaría la orquestación completa. Con Template Method, **la estructura del algoritmo se define una sola vez en la clase base** y solo los pasos que varían se delegan a las subclases.

### Clase base: `PredictionTemplate`

```js
class PredictionTemplate {
  // TEMPLATE METHOD — no se sobreescribe
  async predict(product, onStep) {
    const rawData  = this.collectData(product);      // paso fijo
    const prepared = this.preprocessData(rawData);   // HOOK — variable
    const result   = this.runModel(prepared);        // HOOK — variable
    return this.returnResult(result);                // paso fijo
  }

  collectData(product)  { /* siempre igual */ }
  returnResult(pred)    { return Math.max(1, Math.round(pred)); }

  // Cada subclase DEBE sobreescribir estos:
  preprocessData(data)  { throw new Error('not implemented'); }
  runModel(data)        { throw new Error('not implemented'); }
}
```

### Implementaciones concretas

| Clase | `preprocessData()` | `runModel()` |
|-------|-------------------|--------------|
| `ARIMAModel` | Diferenciación de serie (hace la serie estacionaria) | Componentes AR(1) + MA(1) |
| `MovingAverageModel` | Suavizado con ventana deslizante de tamaño `w` | Promedio ponderado (pesos lineales) |
| `NaiveForecastModel` | Cálculo de tasas de cambio período a período | Último valor × tasa de crecimiento promedio |

### Visualización en la UI

El panel central muestra en tiempo real los 4 pasos del pipeline con animación tipo terminal. Independientemente del modelo seleccionado, los pasos 1 y 4 (`collectData` y `returnResult`) son siempre idénticos; los pasos 2 y 3 cambian su etiqueta y lógica según el algoritmo activo.

```
[✓] Recopilando datos históricos...       ← collectData()    [FIJO]
[✓] Diferenciando serie temporal (I=1)... ← preprocessData() [VARIABLE — ARIMA]
[✓] Ejecutando modelo ARIMA(1,1,1)...     ← runModel()       [VARIABLE — ARIMA]
[✓] Resultado: 47 unidades                ← returnResult()   [FIJO]
```

### ¿Por qué Template Method aquí?

- **Extensibilidad**: agregar un nuevo algoritmo (e.g., `LSTMModel`) requiere solo crear una subclase nueva y sobreescribir 2 métodos. La orquestación no se toca.
- **Interoperabilidad**: todos los modelos son intercambiables. El `PredictionService` los trata polimórficamente.
- **Mantenibilidad**: los pasos de recolección y normalización se mantienen en un solo lugar.

---

## Patrón Command

### ¿Qué problema resuelve?

En un sistema de resurtido, las órdenes deben poder:
- **Encolarse** (no ejecutarse de inmediato)
- **Ejecutarse en lote** (múltiples órdenes a la vez)
- **Revertirse** (undo de la última operación)
- **Trazarse** (historial auditado)
- **Distinguirse por origen** (manual vs. IA)

Sin el patrón Command, todas estas funcionalidades requerirían lógica condicional dispersa. Con Command, **cada orden es un objeto autocontenido** que sabe cómo ejecutarse y cómo revertirse.

### Clase base: `Command`

```js
class Command {
  execute() { throw new Error('not implemented'); }
  undo()    { throw new Error('not implemented'); }
}
```

### Comandos concretos

```js
class ManualResupplyCommand extends Command {
  constructor({ product, quantity, updateStock }) {
    this.previousStock = product.stock;  // guardado para undo
    this._updateStock = updateStock;
  }
  execute() { this._updateStock(this.productId, prev => prev + this.quantity); }
  undo()    { this._updateStock(this.productId, () => this.previousStock); }
}

class AIResupplyCommand extends Command {
  // Idéntica interfaz, agrega modelName y confidence
  execute() { /* igual */ }
  undo()    { /* igual */ }
}
```

### El Invoker: `OrderInvoker`

El Invoker **no sabe qué hace cada comando**. Solo administra la cola y el historial:

```js
class OrderInvoker {
  commandQueue     = [];   // pendientes
  executedCommands = [];   // historial (stack para undo)

  enqueue(cmd)   { this.commandQueue.push(cmd); }
  dequeue(id)    { /* filtra por id */ }

  executeAll() {
    this.commandQueue.forEach(cmd => {
      cmd.execute();
      this.executedCommands.push(cmd);
    });
    this.commandQueue = [];
  }

  undoLast() {
    const last = this.executedCommands.pop();
    last.undo();  // el comando sabe cómo deshacerse
    return last;
  }
}
```

### Flujo completo en la UI

```
Usuario crea orden manual       → ManualResupplyCommand → invoker.enqueue()
IA sugiere resurtido            → AIResupplyCommand    → invoker.enqueue()
Panel muestra cola pendiente    → invoker.commandQueue[]
Operador presiona "Ejecutar"    → invoker.executeAll() → stock se actualiza
Operador presiona "Undo"        → invoker.undoLast()   → stock se revierte
Historial muestra órdenes       → invoker.executedCommands[]
```

### ¿Por qué Command aquí?

- **Escalabilidad**: agregar `BulkResupplyCommand`, `EmergencyOrderCommand` o `ScheduledResupplyCommand` no modifica el Invoker ni el resto del sistema.
- **Undo nativo**: cada comando guarda el estado previo en su construcción. El undo es determinístico.
- **Desacoplamiento**: el Invoker no conoce la lógica de ningún comando. Las órdenes manuales y de IA son intercambiables desde su perspectiva.
- **Trazabilidad**: cada comando es un objeto con `id`, `timestamp`, `reason` y `type`. El historial se audita gratis.

---

## Impacto en la experiencia de usuario

| Funcionalidad UX | Patrón responsable |
|---|---|
| Historial auditado de órdenes | Command — `executedCommands` stack |
| Botón "Undo" que revierte el stock | Command — `undo()` |
| Diferencia visual entre órdenes IA y manuales | Command — propiedad `type` |
| Pipeline animado en tiempo real | Template Method — `onStep` callback |
| Intercambio de algoritmos sin recargar | Template Method — polimorfismo |
| Stock crítico resaltado automáticamente | `stockUtils.getStockStatus()` |

---

## Pseudocódigo: cómo interactúan los patrones

```
// Usuario selecciona producto + modelo
selectProduct(SKU-001)
selectModel('ARIMA')

// Template Method ejecuta el pipeline
result = ARIMAModel.predict(product, onStep)
  → collectData()       [base — fijo]
  → preprocessData()    [ARIMA — diferenciación]
  → runModel()          [ARIMA — AR+MA]
  → returnResult()      [base — fijo]

// IA calcula la recomendación
qty = computeReorderQuantity(product, result)

// Command encapsula la orden
cmd = new AIResupplyCommand({ product, qty, model: 'ARIMA' })
invoker.enqueue(cmd)

// Operador revisa la cola y ejecuta
invoker.executeAll()
  → cmd.execute()  →  stock += qty

// Operador se arrepiente
invoker.undoLast()
  → cmd.undo()     →  stock = previousStock
```

---

## Stack tecnológico

- **React 19** + **Vite 8** — interfaz reactiva y build rápido
- **TailwindCSS 3** — diseño dark dashboard sin CSS custom
- **JavaScript ES6** — clases puras para los patrones (sin TypeScript intencional para mayor claridad)
- **Sin dependencias adicionales** — toda la lógica es código propio

---

## Referencias

- [Command Pattern — Refactoring.Guru](https://refactoring.guru/es/design-patterns/command)
- [Template Method Pattern — Refactoring.Guru](https://refactoring.guru/es/design-patterns/template-method)
