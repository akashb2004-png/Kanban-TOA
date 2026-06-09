CREATE TABLE columns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  position integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  column_id uuid REFERENCES columns(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  priority text CHECK (priority IN ('low', 'medium', 'high')),
  assignee text,
  due_date date,
  position integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE columns ENABLE ROW LEVEL SECURITY;

-- Required for Realtime UPDATE events to include old record data
ALTER TABLE cards REPLICA IDENTITY FULL;
ALTER TABLE columns REPLICA IDENTITY FULL;

CREATE POLICY "public read" ON cards FOR SELECT USING (true);
CREATE POLICY "public write" ON cards FOR ALL USING (true);
CREATE POLICY "public read" ON columns FOR SELECT USING (true);
CREATE POLICY "public write" ON columns FOR ALL USING (true);

-- Seed the four columns
INSERT INTO columns (title, position) VALUES
  ('Backlog',     0),
  ('In Progress', 1),
  ('In Review',   2),
  ('Done',        3);
