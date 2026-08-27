/**
 * Streaming file parser for SUMMON's multi-file AI output.
 * Parses __summon_file and __summon_edit blocks from streaming AI response.
 */

export interface FileStreamCallbacks {
  onFileStart?: (path: string) => void;
  onFileContent?: (path: string, chunk: string) => void;
  onFileComplete?: (path: string, fullContent: string) => void;
  onEditApplied?: (path: string) => void;
  onPlan?: (plan: string) => void;
  onStatus?: (status: string) => void;
  onBuildSummary?: (summary: string) => void;
}

interface ParserState {
  buffer: string;
  currentBlockType: "file" | "edit" | null;
  currentPath: string | null;
  currentContent: string;
  completedFiles: Record<string, string>;
}

export class FileStreamParser {
  private state: ParserState = {
    buffer: "",
    currentBlockType: null,
    currentPath: null,
    currentContent: "",
    completedFiles: {},
  };
  private callbacks: FileStreamCallbacks;
  private existingFiles: Record<string, string>;

  constructor(callbacks: FileStreamCallbacks, existingFiles: Record<string, string> = {}) {
    this.callbacks = callbacks;
    this.existingFiles = { ...existingFiles };
  }

  /**
   * Feed a chunk of streamed text to the parser.
   */
  feed(chunk: string) {
    this.state.buffer += chunk;
    this.processBuffer();
  }

  private processBuffer(): void {
    const { buffer } = this.state;

    // Check for plan comments
    const planMatch = buffer.match(/<!--\s*PLAN:\s*([\s\S]*?)-->/);
    if (planMatch) {
      this.callbacks.onPlan?.(planMatch[1]!.trim());
      this.state.buffer = buffer.replace(planMatch[0], "");
      return this.processBuffer();
    }

    // Check for status comments
    const statusMatch = buffer.match(/<!--\s*STATUS:\s*([\s\S]*?)-->/);
    if (statusMatch) {
      this.callbacks.onStatus?.(statusMatch[1]!.trim());
      this.state.buffer = buffer.replace(statusMatch[0], "");
      return this.processBuffer();
    }

    // Check for build summary
    const summaryMatch = buffer.match(/<!--\s*BUILD_SUMMARY:\s*([\s\S]*?)-->/);
    if (summaryMatch) {
      this.callbacks.onBuildSummary?.(summaryMatch[1]!.trim());
      this.state.buffer = buffer.replace(summaryMatch[0], "");
      return this.processBuffer();
    }

    if (this.state.currentBlockType === null) {
      // Look for block start markers
      const fileStart = buffer.match(/```__summon_file:([^\n]+)\n/);
      const editStart = buffer.match(/```__summon_edit:([^\n]+)\n/);

      const marker = fileStart || editStart;
      if (marker) {
        const path = marker[1]!.trim();
        this.state.currentBlockType = fileStart ? "file" : "edit";
        this.state.currentPath = path;
        this.state.currentContent = "";
        this.state.buffer = buffer.substring(
          (marker.index || 0) + marker[0].length
        );
        this.callbacks.onFileStart?.(path);
        return this.processBuffer();
      }
    } else {
      // Inside a block, look for closing ```
      const closeIdx = buffer.indexOf("\n```");
      if (closeIdx !== -1) {
        // Block complete
        const content = buffer.substring(0, closeIdx);
        this.state.currentContent += content;
        this.state.buffer = buffer.substring(closeIdx + 4); // skip \n```

        const path = this.state.currentPath!;
        if (this.state.currentBlockType === "file") {
          this.state.completedFiles[path] = this.state.currentContent;
          this.callbacks.onFileComplete?.(path, this.state.currentContent);
        } else if (this.state.currentBlockType === "edit") {
          const applied = this.applyEdit(path, this.state.currentContent);
          if (applied !== null) {
            this.state.completedFiles[path] = applied;
            this.callbacks.onEditApplied?.(path);
          }
        }

        this.state.currentBlockType = null;
        this.state.currentPath = null;
        this.state.currentContent = "";
        return this.processBuffer();
      } else {
        // Still accumulating content, emit chunks for streaming display
        // Keep last 10 chars in buffer in case ``` spans chunks
        if (buffer.length > 10) {
          const safe = buffer.substring(0, buffer.length - 10);
          
          // CRITICAL FIX: Check size BEFORE accumulating to prevent memory leak
          if (this.state.currentContent.length + safe.length > 500000) { // 500KB limit per file
            console.warn(`⚠️ File ${this.state.currentPath} exceeded 500KB limit, truncating and finalizing...`);
            this.state.currentContent += '\n\n// ... truncated for memory safety';
            
            // Force finalize this file and reset state
            const path = this.state.currentPath!;
            if (this.state.currentBlockType === "file") {
              this.state.completedFiles[path] = this.state.currentContent;
              this.callbacks.onFileComplete?.(path, this.state.currentContent);
            }
            
            this.state.currentBlockType = null;
            this.state.currentPath = null;
            this.state.currentContent = "";
            this.state.buffer = ""; // Clear buffer to prevent further processing
            return;
          }
          
          this.state.currentContent += safe;
          this.state.buffer = buffer.substring(buffer.length - 10);
          this.callbacks.onFileContent?.(this.state.currentPath!, safe);
        }
      }
    }
  }

  /**
   * Apply a <<<find>>>replace<<< edit to a file.
   */
  private applyEdit(path: string, editBlock: string): string | null {
    let fileContent =
      this.state.completedFiles[path] || this.existingFiles[path];
    if (!fileContent) {
      console.warn(`⚠️ Edit failed: file ${path} not found in completed or existing files`);
      return null;
    }

    let editCount = 0;
    
    // Parse multiple edits in one block
    const editRegex = /<<<\n?([\s\S]*?)>>>\n?([\s\S]*?)<<</g;
    let match;
    while ((match = editRegex.exec(editBlock)) !== null) {
      const find = match[1]!.trimEnd();
      const replace = match[2]!.trimEnd();
      
      if (fileContent.includes(find)) {
        fileContent = fileContent.replace(find, replace);
        editCount++;
      } else {
        console.warn(`⚠️ Edit failed: could not find text to replace in ${path}:`, find.substring(0, 100));
      }
    }

    if (editCount > 0) {
      console.log(`✅ Applied ${editCount} edits to ${path}`);
    }

    // Update existingFiles for chained edits
    this.existingFiles[path] = fileContent;
    return fileContent;
  }

  /**
   * Get all completed files.
   */
  getCompletedFiles(): Record<string, string> {
    return { ...this.state.completedFiles };
  }

  /**
   * Check if we're currently inside a block.
   */
  isStreaming(): boolean {
    return this.state.currentBlockType !== null;
  }

  getCurrentPath(): string | null {
    return this.state.currentPath;
  }
}
