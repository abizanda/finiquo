/* Punto de entrada del motor para la interfaz: busca el módulo del país en el registro y lo ejecuta (ver run.ts).
   Fuera de España el resultado pasa por toGrossOnly (ver grossOnly.ts). */
import type { CalcInput, CountryModule, Result } from './types';
import { getModule } from './countries';
import { GROSS_ONLY, toGrossOnly } from './grossOnly';
import { compareWith, runWith, validateWith, type Comparison, type Validation } from './run';

export { pickParams, pickRules, type Comparison, type Validation } from './run';

/** El mismo módulo con el resultado en modo «solo bruto»: así el neto de cada fila del comparador coincide con `calculate`. */
const grossOnlyModule = (mod: CountryModule): CountryModule => ({ ...mod, calculate: (input, params, rules) => toGrossOnly(mod.calculate(input, params, rules)) });

/** Quita los campos ocultos en modo «solo bruto»: un enlace antiguo con un valor fuera de rango en uno de ellos
    daría un error que el usuario no puede ver ni corregir. */
function visible(input: CalcInput): CalcInput {
  const hidden = GROSS_ONLY[input.country]?.fields;
  if (!hidden?.some((id) => id in input.advanced)) return input;
  return { ...input, advanced: Object.fromEntries(Object.entries(input.advanced).filter(([id]) => !hidden.includes(id))) };
}

export const validate = (input: CalcInput): Validation => validateWith(getModule(input.country), visible(input));
export const calculate = (input: CalcInput): Result => toGrossOnly(runWith(getModule(input.country), visible(input)));
export const compareTypes = (input: CalcInput): Comparison[] => compareWith(grossOnlyModule(getModule(input.country)), visible(input));
