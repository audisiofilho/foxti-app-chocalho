// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export const createNotebook = `
  CREATE TABLE settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    content TEXT NOT NULL
  ) STRICT;

  CREATE TABLE animals (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tag TEXT NOT NULL,
    breed TEXT NOT NULL,
    sex TEXT NOT NULL CHECK (sex IN ('female', 'male')),
    born_on TEXT,
    mother_id TEXT,
    photo TEXT
  ) STRICT;

  CREATE TABLE events (
    id TEXT PRIMARY KEY,
    animal_id TEXT NOT NULL REFERENCES animals (id) DEFERRABLE INITIALLY DEFERRED,
    type TEXT NOT NULL,
    date TEXT NOT NULL,
    details TEXT NOT NULL
  ) STRICT;

  CREATE TABLE task_decisions (
    task_id TEXT PRIMARY KEY,
    postponed_to TEXT
  ) STRICT;

  -- Vaca pulada fica sem litros e sem destino.
  CREATE TABLE milking_entries (
    date TEXT NOT NULL,
    turn TEXT NOT NULL CHECK (turn IN ('morning', 'afternoon', 'night')),
    position INTEGER NOT NULL,
    animal_id TEXT NOT NULL REFERENCES animals (id) DEFERRABLE INITIALLY DEFERRED,
    deciliters INTEGER,
    destination TEXT CHECK (destination IN ('tank', 'discard')),
    PRIMARY KEY (date, turn, animal_id),
    CHECK ((deciliters IS NULL) = (destination IS NULL))
  ) STRICT, WITHOUT ROWID;
`;
