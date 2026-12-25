-- Hlášení potíží, která potvrzují ostatní (25. 12. 2026). Jedno klepnutí samo
-- nic neznamená: na mapu a do analýz jde až hlášení potvrzené třemi sítěmi.
-- Žádná IP: `otisk` je solený, u každého hlášení jiný, a do dne se maže.
CREATE TABLE IF NOT EXISTS hlaseni (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kraj TEXT NOT NULL,
  okres TEXT NOT NULL,
  druh TEXT NOT NULL,
  vzniklo TEXT NOT NULL,
  posledni TEXT NOT NULL,
  ano INTEGER NOT NULL DEFAULT 0,
  ne INTEGER NOT NULL DEFAULT 0,
  potvrzeno INTEGER NOT NULL DEFAULT 0,
  uzavreno INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS hlaseni_posledni ON hlaseni (posledni);
CREATE TABLE IF NOT EXISTS hlaseni_hlasy (
  hlaseni INTEGER NOT NULL,
  otisk TEXT NOT NULL,
  odpoved TEXT NOT NULL,
  kdy TEXT NOT NULL,
  PRIMARY KEY (hlaseni, otisk)
);
-- Omylem odeslaná potíž z Moravskoslezského kraje, ještě bez potvrzování.
DELETE FROM soucty WHERE druh = 'stav' AND kraj = 'moravskoslezsky' AND odpoved != 'klid';
