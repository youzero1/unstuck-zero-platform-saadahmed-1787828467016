-- Dev Challenges & Badges System
-- Migration 006

-- Challenges table
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('basic', 'advanced', 'elite')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  starter_code TEXT NOT NULL DEFAULT '',
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  time_limit_seconds INT NOT NULL DEFAULT 180,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Challenge attempts
CREATE TABLE IF NOT EXISTS public.challenge_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  developer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  submitted_code TEXT NOT NULL DEFAULT '',
  passed BOOLEAN NOT NULL DEFAULT false,
  score INT NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  time_taken_seconds INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Developer badges
CREATE TABLE IF NOT EXISTS public.dev_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  developer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('verified', 'expert', 'elite')),
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  challenge_id UUID REFERENCES public.challenges(id) ON DELETE SET NULL,
  UNIQUE(developer_id, skill, tier)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_challenges_skill ON public.challenges(skill);
CREATE INDEX IF NOT EXISTS idx_challenge_attempts_dev ON public.challenge_attempts(developer_id);
CREATE INDEX IF NOT EXISTS idx_challenge_attempts_challenge ON public.challenge_attempts(challenge_id);
CREATE INDEX IF NOT EXISTS idx_dev_badges_dev ON public.dev_badges(developer_id);
CREATE INDEX IF NOT EXISTS idx_dev_badges_skill ON public.dev_badges(skill);

-- RLS
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dev_badges ENABLE ROW LEVEL SECURITY;

-- Challenges: everyone can read
CREATE POLICY "challenges_select" ON public.challenges FOR SELECT USING (true);

-- Attempts: devs can read their own, insert their own
CREATE POLICY "attempts_select_own" ON public.challenge_attempts FOR SELECT USING (auth.uid() = developer_id);
CREATE POLICY "attempts_insert_own" ON public.challenge_attempts FOR INSERT WITH CHECK (auth.uid() = developer_id);

-- Badges: devs read their own, anyone can read any dev's badges (for marketplace)
CREATE POLICY "badges_select_all" ON public.dev_badges FOR SELECT USING (true);

-- Service role can do everything (for grading edge function)
-- Already covered by service_role bypassing RLS

-- Seed challenges
INSERT INTO public.challenges (skill, difficulty, title, description, starter_code, test_cases, time_limit_seconds) VALUES

-- React challenges
('React', 'basic', 'Fix the Broken Counter', 
'This counter component has a bug — clicking the button doesn''t update the count. Fix the state update so the counter increments correctly.',
'import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  const increment = () => {
    // BUG: This doesn''t update the state correctly
    count + 1;
  };

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>Increment</button>
    </div>
  );
}

export default Counter;',
'[{"input":"Click increment once","expected":"setCount is called with count + 1 or setCount(prev => prev + 1)"},{"input":"State update pattern","expected":"Uses setCount function, not direct mutation"}]',
120),

('React', 'basic', 'Add a Toggle to Show/Hide a List',
'Add a boolean state and a button that toggles visibility of the items list. When hidden, only the button should show.',
'import { useState } from "react";

const items = ["Apple", "Banana", "Cherry"];

function ToggleList() {
  // TODO: Add state for visibility

  return (
    <div>
      {/* TODO: Add a toggle button */}
      <ul>
        {items.map(item => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

export default ToggleList;',
'[{"input":"Toggle state","expected":"useState with boolean for show/hide"},{"input":"Conditional render","expected":"List wrapped in conditional (visible && ...) or ternary"},{"input":"Button","expected":"Button with onClick that toggles state"}]',
120),

('React', 'advanced', 'Build a Debounced Search Input',
'Create a search input that debounces user input by 300ms before updating the displayed search term. Use useEffect and a cleanup function.',
'import { useState, useEffect } from "react";

function DebouncedSearch() {
  const [inputValue, setInputValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");

  // TODO: Implement debounce logic with useEffect

  return (
    <div>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search..."
      />
      <p>Debounced: {debouncedValue}</p>
    </div>
  );
}

export default DebouncedSearch;',
'[{"input":"useEffect with setTimeout","expected":"useEffect that sets a timeout to update debouncedValue"},{"input":"Cleanup function","expected":"Returns clearTimeout in useEffect cleanup"},{"input":"Dependency array","expected":"useEffect depends on [inputValue]"}]',
180),

-- TypeScript challenges
('TypeScript', 'basic', 'Fix the Type Errors',
'This function has type errors. Fix the type annotations so TypeScript is happy and the logic works correctly.',
'function processUser(user: any) {
  // Fix: user should be typed as { name: string; age: number; email?: string }
  const greeting: number = "Hello, " + user.name;
  const isAdult: string = user.age >= 18;
  const email: boolean = user.email || "no-email@example.com";
  
  return { greeting, isAdult, email };
}',
'[{"input":"greeting type","expected":"greeting should be typed as string"},{"input":"isAdult type","expected":"isAdult should be typed as boolean"},{"input":"email type","expected":"email should be typed as string"},{"input":"user parameter","expected":"user parameter should have proper interface/type"}]',
120),

('TypeScript', 'basic', 'Write a Generic Filter Function',
'Write a generic function `filterBy` that takes an array of T and a predicate function, and returns filtered items. It must be properly typed.',
'// TODO: Write a generic filterBy function
// It should accept an array of any type T and a predicate (item: T) => boolean
// Return the filtered array

// Example usage:
// filterBy([1, 2, 3, 4, 5], n => n > 3) // [4, 5]
// filterBy(["hello", "hi", "hey"], s => s.length > 2) // ["hello", "hey"]',
'[{"input":"Generic type parameter","expected":"function filterBy<T>(arr: T[], predicate: (item: T) => boolean): T[]"},{"input":"Implementation","expected":"Uses .filter() with the predicate"},{"input":"Return type","expected":"Returns T[]"}]',
120),

('TypeScript', 'advanced', 'Implement a Type-Safe Event Emitter',
'Create a typed event emitter class. The event map should be defined via generics so listeners receive the correct payload types.',
'// TODO: Implement TypedEventEmitter<EventMap>
// EventMap is a Record of event name -> payload type
//
// Methods:
//   on(event, listener) - register listener
//   off(event, listener) - remove listener  
//   emit(event, payload) - emit event with typed payload
//
// Example usage:
// type Events = { login: { userId: string }; logout: undefined };
// const emitter = new TypedEventEmitter<Events>();
// emitter.on("login", (data) => console.log(data.userId)); // data is { userId: string }
// emitter.emit("login", { userId: "123" });',
'[{"input":"Generic EventMap","expected":"class TypedEventEmitter<T extends Record<string, any>>"},{"input":"on method typed","expected":"on<K extends keyof T>(event: K, listener: (payload: T[K]) => void)"},{"input":"emit method typed","expected":"emit<K extends keyof T>(event: K, payload: T[K])"},{"input":"Storage","expected":"Uses Map or object to store listeners per event"}]',
300),

-- Python challenges  
('Python', 'basic', 'Reverse Words in a String',
'Fix this function — it should reverse the order of words in a string. "hello world" becomes "world hello".',
'def reverse_words(s):
    # BUG: This reverses characters, not words
    return s[::-1]

# Expected:
# reverse_words("hello world") => "world hello"
# reverse_words("the quick brown fox") => "fox brown quick the"',
'[{"input":"reverse_words(\"hello world\")","expected":"world hello"},{"input":"reverse_words(\"the quick brown fox\")","expected":"fox brown quick the"},{"input":"reverse_words(\"single\")","expected":"single"}]',
120),

('Python', 'basic', 'Find Duplicates in a List',
'Write a function that returns a list of duplicate values from the input list. Order doesn''t matter but each duplicate should appear only once.',
'def find_duplicates(lst):
    # TODO: Return list of values that appear more than once
    pass

# Expected:
# find_duplicates([1, 2, 3, 2, 4, 3]) => [2, 3]
# find_duplicates([1, 2, 3]) => []
# find_duplicates(["a", "b", "a", "c", "b"]) => ["a", "b"]',
'[{"input":"find_duplicates([1, 2, 3, 2, 4, 3])","expected":"[2, 3]"},{"input":"find_duplicates([1, 2, 3])","expected":"[]"},{"input":"find_duplicates([\"a\", \"b\", \"a\"])","expected":"[\"a\"]"}]',
120),

('Python', 'advanced', 'Implement a Simple LRU Cache',
'Implement an LRU (Least Recently Used) cache class with get(key) and put(key, value) methods. The cache has a fixed capacity.',
'class LRUCache:
    def __init__(self, capacity: int):
        # TODO: Initialize the cache
        pass

    def get(self, key: int) -> int:
        # Return value if key exists (and mark as recently used), else return -1
        pass

    def put(self, key: int, value: int) -> None:
        # Insert or update. If at capacity, evict least recently used.
        pass

# Expected:
# cache = LRUCache(2)
# cache.put(1, 1)
# cache.put(2, 2)
# cache.get(1)      => 1
# cache.put(3, 3)   => evicts key 2
# cache.get(2)      => -1',
'[{"input":"Basic get/put","expected":"cache.get returns correct values after put"},{"input":"Eviction","expected":"LRU item evicted when capacity exceeded"},{"input":"Access order","expected":"get() updates recency, most recent not evicted"}]',
300),

-- CSS challenges
('CSS', 'basic', 'Fix the Flexbox Layout',
'The items should be centered both horizontally and vertically in the container. Fix the CSS.',
'.container {
  display: flex;
  width: 100%;
  height: 300px;
  background: #1a1a2e;
  /* TODO: Center items horizontally and vertically */
}

.item {
  width: 80px;
  height: 80px;
  background: #F97316;
  border-radius: 8px;
  margin: 8px;
}',
'[{"input":"justify-content","expected":"justify-content: center"},{"input":"align-items","expected":"align-items: center"}]',
90),

('CSS', 'basic', 'Make This Card Responsive',
'Make the card full-width on mobile (<640px) and max 400px wide on desktop, centered. Add proper padding that scales.',
'.card {
  width: 400px;
  padding: 32px;
  background: #16213e;
  border-radius: 12px;
  color: white;
  /* TODO: Make responsive */
}',
'[{"input":"max-width","expected":"max-width: 400px with width: 100%"},{"input":"margin auto","expected":"margin: 0 auto or margin-inline: auto for centering"},{"input":"responsive padding","expected":"Uses clamp() or media query for padding"}]',
120),

('CSS', 'advanced', 'Create a CSS Loading Spinner',
'Create a pure CSS animated loading spinner using keyframes. It should be a circular ring that rotates, with a visible arc.',
'/* TODO: Create .spinner class with animation */
.spinner {
  width: 40px;
  height: 40px;
  /* Your code here */
}

/* TODO: Add @keyframes for rotation */',
'[{"input":"border-radius","expected":"border-radius: 50% (circular)"},{"input":"border technique","expected":"Uses transparent borders with one colored side"},{"input":"animation","expected":"@keyframes with transform: rotate(360deg)"},{"input":"animation property","expected":"animation with infinite and linear timing"}]',
180),

-- Node.js challenges
('Node.js', 'basic', 'Fix the Express Route Handler',
'This Express route handler has a bug — it never sends a response for the error case. Fix it so errors return a 500 status with a JSON error message.',
'const express = require("express");
const app = express();

app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await findUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    // BUG: No response sent on error!
    console.log(error);
  }
});',
'[{"input":"Error response","expected":"res.status(500).json({ error: ... }) in catch block"},{"input":"Status code","expected":"Uses 500 status code for server errors"}]',
90),

('Node.js', 'basic', 'Write Request Timing Middleware',
'Write Express middleware that logs the HTTP method, URL, and how long each request took in milliseconds.',
'const express = require("express");
const app = express();

// TODO: Write timing middleware
// It should log: "GET /api/users - 42ms"

function timingMiddleware(req, res, next) {
  // Your code here
}

app.use(timingMiddleware);',
'[{"input":"Records start time","expected":"Uses Date.now() or process.hrtime() at start"},{"input":"Hooks into response","expected":"Uses res.on(\"finish\") or overrides res.end"},{"input":"Logs output","expected":"console.log with method, url, and duration in ms"},{"input":"Calls next","expected":"Calls next() to continue middleware chain"}]',
120),

('Node.js', 'advanced', 'Implement Rate Limiting Middleware',
'Create Express middleware that limits each IP to a configurable number of requests per time window. Return 429 when exceeded.',
'// TODO: Implement createRateLimiter(options)
// options: { windowMs: number, maxRequests: number }
// Returns Express middleware
// Should track requests per IP
// Return 429 Too Many Requests when limit exceeded
// Reset counts after windowMs

function createRateLimiter({ windowMs, maxRequests }) {
  // Your code here
}

// Usage:
// app.use(createRateLimiter({ windowMs: 60000, maxRequests: 100 }));',
'[{"input":"IP tracking","expected":"Uses req.ip or req.connection.remoteAddress"},{"input":"Request counting","expected":"Map or object tracking request counts per IP"},{"input":"429 response","expected":"res.status(429) when limit exceeded"},{"input":"Window reset","expected":"Clears/resets counts after windowMs using setInterval or per-request expiry"},{"input":"Returns middleware","expected":"Returns function(req, res, next)"}]',
300);
