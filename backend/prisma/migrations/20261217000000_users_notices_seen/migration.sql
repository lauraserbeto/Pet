-- O que cada conta já viu nos avisos. Coluna opcional: contas existentes ficam com NULL.
ALTER TABLE users ADD COLUMN notices_seen jsonb;
