CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  skill TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('basic','advanced','elite')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  starter_code TEXT NOT NULL DEFAULT '',
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  time_limit_seconds INTEGER NOT NULL DEFAULT 900,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.challenges TO anon;
GRANT SELECT ON public.challenges TO authenticated;
GRANT ALL ON public.challenges TO service_role;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Challenges are viewable by everyone" ON public.challenges FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.challenge_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  developer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges ON DELETE CASCADE,
  submitted_code TEXT NOT NULL DEFAULT '',
  passed BOOLEAN NOT NULL DEFAULT false,
  score INTEGER NOT NULL DEFAULT 0,
  time_taken_seconds INTEGER,
  paste_count INTEGER NOT NULL DEFAULT 0,
  focus_lost_count INTEGER NOT NULL DEFAULT 0,
  keystroke_metadata JSONB,
  flagged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.challenge_attempts TO authenticated;
GRANT ALL ON public.challenge_attempts TO service_role;
ALTER TABLE public.challenge_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Devs can view their own attempts" ON public.challenge_attempts FOR SELECT TO authenticated USING (auth.uid() = developer_id);
CREATE POLICY "Devs can create their own attempts" ON public.challenge_attempts FOR INSERT TO authenticated WITH CHECK (auth.uid() = developer_id);

CREATE TABLE IF NOT EXISTS public.dev_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  developer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  skill TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('verified','expert','elite')),
  challenge_id UUID REFERENCES public.challenges ON DELETE SET NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (developer_id, skill, tier)
);
GRANT SELECT ON public.dev_badges TO anon;
GRANT SELECT ON public.dev_badges TO authenticated;
GRANT ALL ON public.dev_badges TO service_role;
ALTER TABLE public.dev_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Badges are viewable by everyone" ON public.dev_badges FOR SELECT USING (true);

CREATE INDEX IF NOT EXISTS idx_challenge_attempts_dev ON public.challenge_attempts (developer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dev_badges_dev ON public.dev_badges (developer_id);

INSERT INTO public.challenges (skill, difficulty, title, description, starter_code, test_cases, time_limit_seconds) VALUES
('React','basic','Fix the stale counter','A counter button only increments once because state is read from a stale closure. Fix the update so it works on every click.','function Counter() {\n  const [count, setCount] = React.useState(0);\n  return <button onClick={() => setCount(count + 1)}>{count}</button>;\n}','[{"input":"Uses the functional state updater","expected":"setcount(c => c + 1) or setcount(prev => prev + 1)"},{"input":"Still renders a button with the count","expected":"button onclick"}]'::jsonb,600),
('React','basic','Render a list without key warnings','Map over the items array and render each item in a list with a stable key.','function List({ items }) {\n  return <ul>{/* render items here */}</ul>;\n}','[{"input":"Maps over items","expected":"items.map"},{"input":"Provides a stable key","expected":"key={"}]'::jsonb,600),
('React','advanced','Debounce a search input','Build a search input that only fires onSearch 300ms after the user stops typing, and cleans up its timer.','function Search({ onSearch }) {\n  const [value, setValue] = React.useState("");\n  // debounce onSearch here\n  return <input value={value} onChange={(e) => setValue(e.target.value)} />;\n}','[{"input":"Uses an effect with a timeout","expected":"useeffect settimeout"},{"input":"Clears the timer on cleanup","expected":"cleartimeout"},{"input":"Debounce delay of 300ms","expected":"300"}]'::jsonb,900),
('React','elite','Memoized expensive list','Prevent an expensive child list from re-rendering when unrelated parent state changes.','const Row = ({ item, onSelect }) => <li onClick={() => onSelect(item.id)}>{item.name}</li>;\n\nfunction Table({ items, onSelect }) {\n  return <ul>{items.map((item) => <Row key={item.id} item={item} onSelect={onSelect} />)}</ul>;\n}','[{"input":"Wraps the row in React.memo","expected":"react.memo or memo("},{"input":"Stabilises the callback","expected":"usecallback"},{"input":"Memoizes derived data","expected":"usememo"}]'::jsonb,1200),
('TypeScript','basic','Type a safe getter','Write a generic function that reads a key from an object and returns the correctly typed value.','function get(obj, key) {\n  return obj[key];\n}','[{"input":"Declares a generic with a key constraint","expected":"<t, k extends keyof t>"},{"input":"Returns the indexed type","expected":"t[k]"}]'::jsonb,600),
('TypeScript','advanced','Discriminated union result','Model a Result type that is either a success with data or a failure with an error, and narrow it safely.','type Result = any;\n\nfunction handle(r: Result) {\n  // narrow here\n}','[{"input":"Uses a literal discriminant","expected":"ok: true or status: \"success\""},{"input":"Uses a union type","expected":"|"},{"input":"Narrows before accessing data","expected":"if (r."}]'::jsonb,900),
('Python','basic','Group words by length','Return a dict mapping word length to the list of words with that length.','def group_by_length(words):\n    pass','[{"input":"Builds a dictionary","expected":"dict or {}"},{"input":"Iterates the words","expected":"for word in words"},{"input":"Uses len as the key","expected":"len(word)"}]'::jsonb,600),
('Python','advanced','Retry with backoff','Write a decorator that retries a function up to 3 times with exponential backoff.','def retry(fn):\n    pass','[{"input":"Defines a wrapper function","expected":"def wrapper"},{"input":"Retries in a loop","expected":"for attempt in range"},{"input":"Sleeps with backoff","expected":"time.sleep"}]'::jsonb,900),
('CSS','basic','Center a card both ways','Center the .card element horizontally and vertically inside .wrap using flexbox.','.wrap {\n  height: 100vh;\n}\n.card {\n  width: 320px;\n}','[{"input":"Uses flex layout","expected":"display: flex"},{"input":"Centers on the main axis","expected":"justify-content: center"},{"input":"Centers on the cross axis","expected":"align-items: center"}]'::jsonb,600),
('CSS','advanced','Responsive auto-fit grid','Create a grid that fits as many 240px minimum columns as possible without a media query.','.grid {\n  /* your styles */\n}','[{"input":"Uses grid layout","expected":"display: grid"},{"input":"Uses auto-fit with minmax","expected":"repeat(auto-fit, minmax(240px, 1fr))"},{"input":"Adds a gap","expected":"gap"}]'::jsonb,900),
('Node.js','basic','Read JSON safely','Write an async function that reads a JSON file and returns null if it is missing or invalid.','async function readJson(path) {\n  // implement\n}','[{"input":"Uses fs promises","expected":"fs/promises or fs.promises"},{"input":"Parses the content","expected":"json.parse"},{"input":"Handles failure","expected":"try catch"}]'::jsonb,600),
('Node.js','advanced','Stream a large file response','Serve a large file over HTTP without loading it into memory.','const http = require("http");\n\nconst server = http.createServer((req, res) => {\n  // stream the file\n});','[{"input":"Creates a read stream","expected":"createreadstream"},{"input":"Pipes to the response","expected":".pipe(res)"},{"input":"Handles stream errors","expected":"on(\"error\""}]'::jsonb,900);