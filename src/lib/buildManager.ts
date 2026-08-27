/**
 * BuildManager, persistent AI build process that survives page navigation.
 * 
 * Runs as a global singleton outside React. The Builder component subscribes
 * to updates via listeners. If the user navigates away and comes back,
 * they reconnect to the active build.
 */

export interface BuildEvent {
  type: 'delta' | 'done' | 'error' | 'heartbeat' | 'status' | 'plan' | 'started' | 'idle';
  text?: string;
  message?: string;
  choices?: string[];
  buildReady?: boolean;
  buildSummary?: string;
  fullText?: string;
  rawText?: string;
  code?: string;
  error?: string;
  projectId?: string;
}

type BuildListener = (event: BuildEvent) => void;

interface ActiveBuild {
  projectId: string;
  abortController: AbortController;
  accumulatedText: string;
  events: BuildEvent[]; // buffered events for late subscribers
  startTime: number;
}

class BuildManager {
  private listeners: Set<BuildListener> = new Set();
  private activeBuild: ActiveBuild | null = null;

  subscribe(listener: BuildListener): () => void {
    this.listeners.add(listener);
    
    // If there's an active build, replay buffered events
    if (this.activeBuild) {
      // Send a 'started' event so the UI knows a build is in progress
      listener({ type: 'started', projectId: this.activeBuild.projectId });
      // Replay all buffered events
      for (const event of this.activeBuild.events) {
        listener(event);
      }
    }
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: BuildEvent) {
    if (this.activeBuild) {
      // Buffer non-heartbeat events for late subscribers
      if (event.type !== 'heartbeat') {
        this.activeBuild.events.push(event);
        // Keep buffer manageable, only keep last 200 events
        if (this.activeBuild.events.length > 200) {
          this.activeBuild.events = this.activeBuild.events.slice(-100);
        }
      }
      if (event.type === 'delta') {
        this.activeBuild.accumulatedText += event.text || '';
      }
    }
    for (const listener of this.listeners) {
      try { listener(event); } catch {}
    }
  }

  get isBuilding(): boolean {
    return this.activeBuild !== null;
  }

  get currentProjectId(): string | null {
    return this.activeBuild?.projectId || null;
  }

  get accumulatedText(): string {
    return this.activeBuild?.accumulatedText || '';
  }

  get elapsedMs(): number {
    return this.activeBuild ? Date.now() - this.activeBuild.startTime : 0;
  }

  abort() {
    if (this.activeBuild) {
      this.activeBuild.abortController.abort();
      this.activeBuild = null;
      this.emit({ type: 'idle' });
    }
  }

  async startBuild(params: {
    url: string;
    body: Record<string, unknown>;
    headers: Record<string, string>;
    projectId: string;
    timeoutMs?: number;
  }): Promise<void> {
    // Abort any existing build
    if (this.activeBuild) {
      this.activeBuild.abortController.abort();
    }

    const abortController = new AbortController();
    this.activeBuild = {
      projectId: params.projectId,
      abortController,
      accumulatedText: '',
      events: [],
      startTime: Date.now(),
    };

    this.emit({ type: 'started', projectId: params.projectId });

    const timeoutMs = params.timeoutMs || 90000;
    const overallTimer = setTimeout(() => abortController.abort(), timeoutMs);
    
    // Inactivity detection
    let lastEventTime = Date.now();
    const inactivityCheck = setInterval(() => {
      if (Date.now() - lastEventTime > 30000) {
        abortController.abort();
      }
    }, 5000);

    try {
      const response = await fetch(params.url, {
        method: 'POST',
        headers: params.headers,
        body: JSON.stringify(params.body),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        lastEventTime = Date.now();
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            this.emit(data as BuildEvent);
          } catch {}
        }
      }

      // Process remaining buffer
      if (buffer.trim()) {
        for (const line of buffer.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            this.emit(data as BuildEvent);
          } catch {}
        }
      }

      // If we never got a done event, emit one with accumulated text
      const hasDone = this.activeBuild?.events.some(e => e.type === 'done');
      if (!hasDone && this.activeBuild) {
        this.emit({ 
          type: 'done', 
          fullText: this.activeBuild.accumulatedText,
          rawText: this.activeBuild.accumulatedText,
        });
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        this.emit({ type: 'error', error: 'Connection interrupted, your progress was saved. Tap send to continue.' });
      } else {
        this.emit({ type: 'error', error: err.message });
      }
    } finally {
      clearTimeout(overallTimer);
      clearInterval(inactivityCheck);
      this.activeBuild = null;
      this.emit({ type: 'idle' });
    }
  }
}

// Global singleton
export const buildManager = new BuildManager();
