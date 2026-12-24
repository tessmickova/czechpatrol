-- Anonymní součty „Jak je u vás“ a „Vydrží vaše domácnost tři dny“ (24. 12. 2026).
-- Jen počty po krajích. Žádná IP, účet ani přesný čas: `obdobi` je hodina
-- (stav), nebo měsíc (priprava).
CREATE TABLE IF NOT EXISTS soucty (
  druh TEXT NOT NULL,
  obdobi TEXT NOT NULL,
  kraj TEXT NOT NULL,
  odpoved TEXT NOT NULL,
  pocet INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (druh, obdobi, kraj, odpoved)
);
