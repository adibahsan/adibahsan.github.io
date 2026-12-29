import type { ComponentType } from 'react'

import type { capabilities } from '../../../content/identity'
import { Agents } from './Agents'
import { Evals } from './Evals'
import { Leadership } from './Leadership'
import { Product } from './Product'
import { Retrieval } from './Retrieval'
import type { ToyProps } from './toy'

type Check = (typeof capabilities.items)[number]['check']

/** The toy each capability loads. Each acts out what its copy says, and claims no more. */
export const toys: Record<Check, ComponentType<ToyProps>> = {
  retrieval: Retrieval,
  agents: Agents,
  evals: Evals,
  product: Product,
  leadership: Leadership,
}
