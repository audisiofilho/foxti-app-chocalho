// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { TaskDecision } from '../agenda/task';
import type { Milking } from '../milk/milking';
import type { Animal } from './animal';
import type { FarmSettings } from './farm-settings';
import type { HerdEvent } from './herd-event';

/** O caderno: tudo o que o produtor anotou. */
export interface HerdNotebook {
  settings: FarmSettings;
  animals: readonly Animal[];
  events: readonly HerdEvent[];
  decisions: readonly TaskDecision[];
  milkings: readonly Milking[];
}
