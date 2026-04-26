## 1. name (обязательное)
Тип: string
Пример: 'counter'

Что это:
Строка-идентификатор слайса. Она используется в двух целях:
1. Генерация типов действий. Каждый action type формируется по шаблону: имяСлайса / имяРедюсера.
Например, для редюсера increment в слайсе counter получится 'counter/increment'.
2. Имя ключа в глобальном состоянии (если не переопределено через reducerPath)
Когда мы подключаем слайс к стору, его редюсер будет отвечать за поле state.counter.

Важно: имя должно быть уникальным в рамках всего приложения.
## 2. initialState (обязательное)
Тип: любой (State)
Пример: { value: 0 } или [] или null

Что это:
Начальное значение той части состояния, которой управляет слайс.

При первом вызове редюсера, когда state === undefined, будет использован initialState.

В TypeScript тип initialState будет выведен и использован для всех редюсеров.

Внимание: в режиме разработки RTK предупредит, если initialState равен undefined. Допустимо задать null, но лучше явно.

## 3.  reducers (необязательное)
Тип: объект или функция-билдер
По умолчанию: {}

Что это:

Набор case-редюсеров — функций, которые обрабатывают конкретные действия этого слайса. Может быть представлен двумя способами.

3.1. Объектный стиль
Самый распространённый:
```
reducers: {
  increment(state) { state.value += 1 },
  addBy(state, action: PayloadAction<number>) {
    state.value += action.payload
  },
  // можно использовать prepare-функцию для кастомного payload
  addTodo: {
    reducer(state, action: PayloadAction<{ id: string; text: string }>) {
      state.todos.push(action.payload)
    },
    prepare(text: string) {
      return { payload: { id: nanoid(), text } }
    }
  }
}

```
Ключ — имя редюсера (и action creator'а).

Значение — либо функция-обработчик (мутирующая state благодаря Immer), либо объект { reducer, prepare }.

3.2. Функциональный стиль (с билдером)
Позволяет создавать асинхронные thunk'и прямо внутри слайса и использовать строгую типизацию без дополнительных createAsyncThunk.

```
reducers: (builder) => ({
  increment: builder.reducer((state) => { state.value += 1 }),
  fetchTodo: builder.asyncThunk(
    async (id: string, thunkApi) => {
      const res = await fetch(`myApi/todos?id=${id}`)
      return (await res.json()) as Item
    },
    {
      pending: (state) => { state.loading = true },
      fulfilled: (state, action) => {
        state.item = action.payload
        state.loading = false
      },
      rejected: (state) => { state.error = true }
    }
  ),
})
```
builder.reducer() — для обычного case-редюсера.

builder.preparedReducer() — для редюсера с prepare-функцией.

builder.asyncThunk() — ключевое преимущество: создаёт асинхронный thunk прямо внутри слайса. При этом автоматически генерируются action creators для pending, fulfilled, rejected и подставляются в extraReducers без ручного определения.

Зачем это?

Не нужно отдельно экспортировать createAsyncThunk.

Все связанные состояния и действия живут в одном слайсе.

TypeScript лучше выводит типы.

Если reducers не передан, по умолчанию {} — тогда слайс может обрабатывать только внешние действия через extraReducers.

## 4. extraReducers (необязательное)
Тип: объект или функция-билдер

Что это:
Обработчики для чужих действий (из других слайсов или thunk'ов).
Они не генерируют action creators, а только реагируют на уже существующие типы действий.
```
extraReducers: (builder) => {
  builder
    .addCase(someOtherSlice.actions.reset, (state) => { state.value = 0 })
    .addCase(fetchUser.pending, (state) => { state.loading = true })
    .addMatcher(
      (action) => action.type.endsWith('/rejected'),
      (state) => { state.error = true }
    )
}
```
.addCase(typeOrActionCreator, reducer) — реагирует на конкретный тип действия.

.addMatcher(matcherFn, reducer) — реагирует на действия, удовлетворяющие условию (например, все «отклонённые»).

.addDefaultCase(reducer) — обработчик по умолчанию для действий, не попавших ни в case, ни в matcher (редко используется).

Важно: extraReducers не может быть одновременно и объектом, и функцией, если используется функциональная форма reducers (с билдером). Обычно применяют функцию-билдер для единообразия.

## 5. reducerPath (необязательное)
Тип: string
По умолчанию: равен name

Что это:
Строка, которая будет использована как ключ в глобальном состоянии при подключении слайса к стору.
```
const usersSlice = createSlice({
  name: 'users',
  reducerPath: 'entities/users', // можно вложить
  // ...
})
```
Если не указан, то в configureStore слайс будет зарегистрирован под именем name. reducerPath позволяет задать другой путь (например, для вложенных состояний).

Зачем?
В больших приложениях может потребоваться более гибкая структура хранилища. Но в 99% случаев хватает name.

Дополнительные поля (о которых часто забывают)
selectors (начиная с RTK 2.0)
Поле для предопределённых селекторов, которые автоматически привязываются к reducerPath слайса:
```
selectors: {
  selectValue: (state) => state.value,
  selectItems: (state) => state.items
}
// потом: slice.selectValue(store.getState())
```
Это избавляет от написания ручных селекторов, но пока необязательно и редко используется.