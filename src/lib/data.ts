import raw from '../../data.json'
import type { RawData, RoutineData } from '../types.ts'
import { normalize } from './normalize.ts'

/**
 * The single place the app gets its data from. When the backend exists, replace
 * this with a fetch; everything else consumes `RoutineData`.
 */
export const routineData: RoutineData = normalize(raw as RawData)
