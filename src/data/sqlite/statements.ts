// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Cada gravação manda a lista inteira como JSON em um parâmetro só. Assim o rebanho de exemplo, com
// milhares de ordenhas, entra em poucas chamadas, sem montar SQL com valores no meio.

export const SELECT_SETTINGS = 'SELECT content FROM settings WHERE id = 1';

export const UPSERT_SETTINGS = `
  INSERT INTO settings (id, content) VALUES (1, ?)
  ON CONFLICT (id) DO UPDATE SET content = excluded.content
`;

export const SELECT_ANIMALS = `
  SELECT id, name, tag, breed, sex, born_on AS bornOn, mother_id AS motherId, photo
  FROM animals ORDER BY rowid
`;

export const UPSERT_ANIMALS = `
  INSERT INTO animals (id, name, tag, breed, sex, born_on, mother_id, photo)
  SELECT value ->> 'id', value ->> 'name', value ->> 'tag', value ->> 'breed', value ->> 'sex',
    value ->> 'bornOn', value ->> 'motherId', value ->> 'photo'
  FROM json_each(?) WHERE true
  ON CONFLICT (id) DO UPDATE SET
    name = excluded.name, tag = excluded.tag, breed = excluded.breed, sex = excluded.sex,
    born_on = excluded.born_on, mother_id = excluded.mother_id, photo = excluded.photo
`;

export const DELETE_ANIMALS = 'DELETE FROM animals WHERE id IN (SELECT value FROM json_each(?))';

export const SELECT_EVENTS = `
  SELECT id, animal_id AS animalId, type, date, details FROM events ORDER BY rowid
`;

export const UPSERT_EVENTS = `
  INSERT INTO events (id, animal_id, type, date, details)
  SELECT value ->> 'id', value ->> 'animalId', value ->> 'type', value ->> 'date',
    value ->> 'details'
  FROM json_each(?) WHERE true
  ON CONFLICT (id) DO UPDATE SET
    animal_id = excluded.animal_id, type = excluded.type, date = excluded.date,
    details = excluded.details
`;

export const DELETE_EVENTS = 'DELETE FROM events WHERE id IN (SELECT value FROM json_each(?))';

export const SELECT_DECISIONS = `
  SELECT task_id AS taskId, postponed_to AS postponedTo FROM task_decisions ORDER BY rowid
`;

export const UPSERT_DECISIONS = `
  INSERT INTO task_decisions (task_id, postponed_to)
  SELECT value ->> 'taskId', value ->> 'postponedTo' FROM json_each(?) WHERE true
  ON CONFLICT (task_id) DO UPDATE SET postponed_to = excluded.postponed_to
`;

export const DELETE_DECISIONS =
  'DELETE FROM task_decisions WHERE task_id IN (SELECT value FROM json_each(?))';

export const SELECT_MILKINGS = `
  SELECT date, turn,
    json_group_array(json_array(position, animal_id, deciliters, destination)) AS entries
  FROM milking_entries WHERE date >= ? GROUP BY date, turn ORDER BY date
`;

export const INSERT_MILKING_ENTRIES = `
  INSERT INTO milking_entries (date, turn, position, animal_id, deciliters, destination)
  SELECT value ->> 0, value ->> 1, value ->> 2, value ->> 3, value ->> 4, value ->> 5
  FROM json_each(?)
`;

export const DELETE_MILKING_ENTRIES = 'DELETE FROM milking_entries WHERE date = ? AND turn = ?';

export const ERASE_EVERYTHING = `
  DELETE FROM milking_entries;
  DELETE FROM task_decisions;
  DELETE FROM events;
  DELETE FROM animals;
  DELETE FROM settings;
`;
