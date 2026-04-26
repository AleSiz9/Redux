# createSlice
Функция, которая автоматически генерирует создателей(action creator) и типы действий, соответствующие редьюсерам и состоянию. возвращает объект с:
1. именем слайса,
2. функцию-редюсер,
3. акшен - объект c ключами(имена редюсеров) и значениями(функции)
4. caseReducers - объект с ключами(имена редюсеров) и значениями(функции-обработчики в том виде, в котором они были переданы в reducers)
Когда мы создаем слайс например:
5. getInitialState - функция возвращающая начальное состояние слайса

**createSlice** на вход она принимает объект со следующими полями:
1. name(обязательно)
2. initialState(обязательно)
3. reducers(объект или функцию, необязательный)
4. extraReducers(необязательный)
5. selectors(необязательный)
6. reducerPath(необязательный)
Как это выглядит.
```
//Мы обычно создаем переменную в которую присваиваем функцию createSlice.
const counterSlice = createSlice({
    name: 'counter',
    initialState: {...},
    reducers: {
        increment: (state) => {state.value += 1}
    }
})
```
Далее происходит следующее:
## 1. Формирование словаря case-редюсеров
Перед тем как создать итоговый редюсер, createSlice не просто запоминает функции, а строит два словаря:
- *sliceCaseReducersByName* — ключ → имя редюсера (например, 'increment'), значение → функция-обработчик.
- *sliceCaseReducersByType* — ключ → action type (например, 'counter/increment'), значение → та же функция-обработчик.
```
//код из исходников
...
    const context: ReducerHandlingContext<State> = {
      sliceCaseReducersByName: {},
      sliceCaseReducersByType: {},
      actionCreators: {},
      sliceMatchers: [],
    }
    exposeCaseReducer(name, reducer) {
        context.sliceCaseReducersByName[name] = reducer
        return contextMethods
    },
...
```
Это нужно, чтобы в итоговом редюсере быстро найти нужный обработчик по action.type без switch (хотя в сгенерированном коде для наглядности часто показывают именно switch).

## 2. Создание action creators через createAction
```
//код из исходников
...
export function createAction(type: string, prepareAction?: Function): any {
    function actionCreator(...args: any[]) {
        if (prepareAction) {
            let prepared = prepareAction(...args)
            if (!prepared) {
                throw new Error('prepareAction did not return an object')
        }
            return {
                type,
                payload: prepared.payload,
                ...('meta' in prepared && { meta: prepared.meta }),
                ...('error' in prepared && { error: prepared.error }),
            }
        }
    return { type, payload: args[0] }
    }
    actionCreator.toString = () => `${type}`
    actionCreator.type = type
    actionCreator.match = (action: unknown): action is PayloadAction =>
    isAction(action) && action.type === type

    return actionCreator
}
...
```
- actionCreator.type — хранит строку типа.
- actionCreator.match — функция для проверки типа действия (используется в extraReducers и RTK Query).
- actionCreator.toString() — возвращает тип.
Это делает action creators более мощными и удобными для TypeScript.

## 3. Построение итогового редюсера через createReducer
Вместо ручного switch Redux Toolkit вызывает внутреннюю функцию createReducer, которая:
Принимает initialState и функцию-строитель.
```
//код из исходников
...
import { createReducer } from './createReducer'
const finalCaseReducers = {
    ...extraReducers,
    ...context.sliceCaseReducersByType,
}

return createReducer(options.initialState, (builder) => {
    for (let key in finalCaseReducers) {
        builder.addCase(key, finalCaseReducers[key] as CaseReducer<any>)
    }
    for (let sM of context.sliceMatchers) {
        builder.addMatcher(sM.matcher, sM.reducer)
    }
    for (let m of actionMatchers) {
        builder.addMatcher(m.matcher, m.reducer)
    }
    if (defaultCaseReducer) {
        builder.addDefaultCase(defaultCaseReducer)
    }
})
...
```
Возвращает готовый редюсер, который:
1. Получает state и action.

2. Сначала проверяются case reducers (точное совпадение action.type).
    Если ни один case не подошёл, по очереди проверяются matchers (функции-предикаты).
    Если ни один matcher не сработал, вызывается default case (если задан).
    Если нет и его — возвращается исходный state.

## 4. Компоновка результата
После обработки всех ключей reducers (и extraReducers) createSlice собирает финальный объект:
Именно этот объект мы и получаем как результат вызова createSlice.
{
  name: 'counter',
  reducer: createReducer(initialState, sliceCaseReducersByType),
  actions: {
    increment: createAction('counter/increment'),
    addBy: createAction('counter/addBy')
  },
  caseReducers: sliceCaseReducersByName,
  getInitialState: () => initialState,
  // ... и дополнительные поля (selectors, injectInto)
}

[Подробное описание каждого поля](./createSlise-descriptonOfParameters.md)