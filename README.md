```sh
npx tiged reduxjs/redux-templates/packages/vite-template-redux my-app
```

## Goals

- Easy migration from Create React App or Vite
- As beginner friendly as Create React App
- Optimized performance compared to Create React App
- Customizable without ejecting

## Scripts
```
- `dev`/`start` - start dev server and open browser
- `build` - build for production
- `preview` - locally preview production build
- `test` - launch test runner
```
Начнем с того что такое Redux и Redux Toolkit

## Redux
Это js-библиотека для управления глобальным state(состоянием) / иными словами глобальным хранилищем. 

Он представляет собой набор функций и правил которые помогают организовать предсказуемое изменение состояния. 
Что это значит? Представьте себе, что все состояние нашего приложения - это один большой объект, хранящийся в одном месте. Этот объект называется store(хранилище).

Store... Что же это такое?

Опишу в общих понятиях за подробностями переходите [сюда](./docs/store.md)
Это объект который управляет состоянием и у него есть методы для взаимодействия с состоянием(состояние это обычный JS-объект который хранит данные).

Он появлется(создается) с помощью специальной функции(из Redux Toolkit) configureStore({}) или(из Redux) createStore({}) *({} - фигурные скобки уже говорят о том что эта функция принимает объект. Но об этом можно почитать тут [configureStore](./docs/reduxToolkit/configureStore.md) и [createStore](./docs/redux/createStore.md))*.

Вот ссылка на исходный код configureStore: https://github.com/reduxjs/redux-toolkit/blob/master/packages/toolkit/src/configureStore.ts

## Redux Toolkit - это набор инструментом(функций) которые сильно упрощают работу с библиотекой Redux. Спросите вы зачем оно надо?
Приведем пример.
```
//Устаревший способ использования Redux

const ADD_TODO = 'ADD_TODO'
const TODO_TOGGLED = 'TODO_TOGGLED'
//это создатель действий
export const addTodo = (text) => ({
  type: ADD_TODO,
  payload: { text, id: nanoid() },
})
//это создатель действий
export const todoToggled = (id) => ({
  type: TODO_TOGGLED,
  payload: { id },
})

export const todosReducer = (state = [], action) => {
  switch (action.type) {
    case ADD_TODO:
      return state.concat({
        id: action.payload.id,
        text: action.payload.text,
        completed: false,
      })
    case TODO_TOGGLED:
      return state.map((todo) => {
        if (todo.id !== action.payload.id) return todo
        return {
          ...todo,
          completed: !todo.completed,
        }
      })
    default:
      return state
  }
}
```
Тот же редьюсер todos с помощью Redux Toolkit может выглядеть так:
```
const todosSlice = createSlice({
  name: 'todos',
  initialState: [],
  reducers: {
    todoAdded(state, action) {
      state.push({
        id: action.payload.id,
        text: action.payload.text,
        completed: false,
      })
    },
    todoToggled(state, action) {
      const todo = state.find((todo) => todo.id === action.payload)
      todo.completed = !todo.completed
    },
  },
})

// экспорт создателей действий(генерируются автоматически)
export const { todoAdded, todoToggled } = todosSlice.actions
export default todosSlice.reducer
```
Поговорим подробнее об этом тут [createSlice](./docs/reduxToolkit/createSlise.md)