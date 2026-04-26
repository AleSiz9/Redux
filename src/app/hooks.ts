// This file serves as a central hub for re-exporting pre-typed Redux hooks.
// These imports are restricted elsewhere to ensure consistent
// usage of typed hooks throughout the application.
// We disable the ESLint rule here because this is the designated place
// for importing and re-exporting the typed versions of hooks.
/* eslint-disable no-restricted-imports */

// Проще говоря на TS c Redux могут возникать путаницы с обычными хуками useDispatch и useSelector
// из react-redux по-этому создается специальный файл hooks.ts в котором: 
// Импортируются обычные хуки из react-redux
// Экспортируются уже под другими именами, но уже с типами.
// Правило eslint-disable no-restricted-imports запрещает импортировать useDispatch и useSelector из react-redux в любом месте.
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "./store"

// Используйте во всем вашем приложении вместо обычных "useDispatch" и "useSelector`
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
