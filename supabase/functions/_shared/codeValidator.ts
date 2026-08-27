/**
 * Code validation and iteration engine for SUMMON
 * Validates generated code and provides feedback for automatic fixing
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  suggestions?: string[];
}

export interface MultiFileProject {
  [path: string]: string;
}

/**
 * Validate single-file HTML output
 */
export function validateHTML(code: string): ValidationResult {
  const errors: string[] = [];
  const suggestions: string[] = [];

  // Check for basic HTML structure
  if (!code.includes('<!DOCTYPE')) {
    errors.push('Missing DOCTYPE declaration');
  }

  if (!code.includes('<html')) {
    errors.push('Missing <html> tag');
  }

  if (!code.includes('<head>') && !code.includes('<head ')) {
    errors.push('Missing <head> section');
  }

  if (!code.includes('<body>') && !code.includes('<body ')) {
    errors.push('Missing <body> section');
  }

  if (!code.includes('</html>')) {
    errors.push('Missing closing </html> tag');
  }

  // Check for common JavaScript syntax errors
  const jsErrors = validateJavaScript(code);
  errors.push(...jsErrors);

  // Check for common CSS issues
  const cssErrors = validateCSS(code);
  errors.push(...cssErrors);

  // Performance suggestions
  if (code.includes('setInterval') && !code.includes('clearInterval')) {
    suggestions.push('Consider using clearInterval to prevent memory leaks');
  }

  if (code.includes('addEventListener') && !code.includes('removeEventListener')) {
    suggestions.push('Consider cleaning up event listeners for better performance');
  }

  return {
    isValid: errors.length === 0,
    errors,
    suggestions: suggestions.length > 0 ? suggestions : undefined
  };
}

/**
 * Validate multi-file React project
 */
export function validateMultiFileProject(files: MultiFileProject): ValidationResult {
  const errors: string[] = [];
  const suggestions: string[] = [];
  const filePaths = Object.keys(files);

  // Check for essential files
  if (!filePaths.some(p => p.includes('package.json'))) {
    errors.push('Missing package.json file');
  }

  if (!filePaths.some(p => p.includes('index.html'))) {
    errors.push('Missing index.html file');
  }

  if (!filePaths.some(p => p.includes('main.tsx') || p.includes('main.ts') || p.includes('index.tsx'))) {
    errors.push('Missing main entry point (main.tsx/main.ts/index.tsx)');
  }

  if (!filePaths.some(p => p.includes('App.tsx') || p.includes('App.ts'))) {
    errors.push('Missing App component file');
  }

  // Validate import/export relationships
  const importErrors = validateImports(files);
  errors.push(...importErrors);

  // Check for TypeScript issues
  const tsErrors = validateTypeScript(files);
  errors.push(...tsErrors);

  // Validate package.json if it exists
  const packageJsonPath = filePaths.find(p => p.includes('package.json'));
  if (packageJsonPath) {
    const packageErrors = validatePackageJson(files[packageJsonPath]);
    errors.push(...packageErrors);
  }

  return {
    isValid: errors.length === 0,
    errors,
    suggestions: suggestions.length > 0 ? suggestions : undefined
  };
}

/**
 * Basic JavaScript syntax validation using regex patterns
 */
function validateJavaScript(code: string): string[] {
  const errors: string[] = [];

  // Extract JavaScript content from script tags
  const scriptMatches = code.match(/<script[^>]*>([\s\S]*?)<\/script>/gi);
  if (!scriptMatches) return errors;

  const jsCode = scriptMatches.join('\n');

  // Check for common syntax errors
  if (/[^\\]['"][^'"]*$/.test(jsCode)) {
    errors.push('Potential unclosed string literal');
  }

  // Check for unmatched brackets/braces/parentheses
  let openBraces = 0;
  let openBrackets = 0;
  let openParens = 0;
  let inString = false;
  let stringChar = '';
  let escaped = false;

  for (let i = 0; i < jsCode.length; i++) {
    const char = jsCode[i];
    
    if (escaped) {
      escaped = false;
      continue;
    }
    
    if (char === '\\' && inString) {
      escaped = true;
      continue;
    }
    
    if ((char === '"' || char === "'") && !inString) {
      inString = true;
      stringChar = char;
      continue;
    }
    
    if (char === stringChar && inString) {
      inString = false;
      stringChar = '';
      continue;
    }
    
    if (inString) continue;
    
    switch (char) {
      case '{': openBraces++; break;
      case '}': openBraces--; break;
      case '[': openBrackets++; break;
      case ']': openBrackets--; break;
      case '(': openParens++; break;
      case ')': openParens--; break;
    }
  }

  if (openBraces !== 0) {
    errors.push('Unmatched curly braces in JavaScript');
  }
  if (openBrackets !== 0) {
    errors.push('Unmatched square brackets in JavaScript');
  }
  if (openParens !== 0) {
    errors.push('Unmatched parentheses in JavaScript');
  }

  // Check for common missing semicolons (simplified)
  const lines = jsCode.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line && 
        !line.endsWith(';') && 
        !line.endsWith('{') && 
        !line.endsWith('}') && 
        !line.includes('//') &&
        !line.startsWith('if') &&
        !line.startsWith('for') &&
        !line.startsWith('while') &&
        !line.startsWith('function') &&
        !line.startsWith('class') &&
        !line.startsWith('const') &&
        !line.startsWith('let') &&
        !line.startsWith('var') &&
        !line.includes('return')) {
      // This is a very basic check - could have false positives
      continue;
    }
  }

  return errors;
}

/**
 * Basic CSS validation
 */
function validateCSS(code: string): string[] {
  const errors: string[] = [];
  
  // Extract CSS content from style tags
  const styleMatches = code.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
  if (!styleMatches) return errors;

  const cssCode = styleMatches.join('\n');

  // Check for unmatched braces
  let openBraces = 0;
  for (const char of cssCode) {
    if (char === '{') openBraces++;
    if (char === '}') openBraces--;
  }
  
  if (openBraces !== 0) {
    errors.push('Unmatched curly braces in CSS');
  }

  // Check for common CSS issues
  if (cssCode.includes('color:') && !cssCode.match(/color:\s*[#\w\(\)]+/)) {
    errors.push('Invalid color property syntax');
  }

  return errors;
}

/**
 * Validate import/export relationships in multi-file projects
 */
function validateImports(files: MultiFileProject): string[] {
  const errors: string[] = [];
  const filePaths = new Set(Object.keys(files));

  for (const [filePath, content] of Object.entries(files)) {
    // Find all import statements
    const importMatches = content.match(/import.*from\s+['"]([^'"]+)['"]/g);
    if (!importMatches) continue;

    for (const importStatement of importMatches) {
      const match = importStatement.match(/from\s+['"]([^'"]+)['"]/);
      if (!match) continue;

      const importPath = match[1];
      
      // Skip external packages (don't start with ./ or ../)
      if (!importPath.startsWith('./') && !importPath.startsWith('../')) {
        continue;
      }

      // Resolve relative import path
      const resolvedPath = resolveImportPath(filePath, importPath);
      const possiblePaths = [
        resolvedPath,
        resolvedPath + '.ts',
        resolvedPath + '.tsx',
        resolvedPath + '.js',
        resolvedPath + '.jsx',
        resolvedPath + '/index.ts',
        resolvedPath + '/index.tsx',
      ];

      const pathExists = possiblePaths.some(path => filePaths.has(path));
      if (!pathExists) {
        errors.push(`File "${filePath}" imports "${importPath}" but target file not found`);
      }
    }
  }

  return errors;
}

/**
 * Basic TypeScript validation
 */
function validateTypeScript(files: MultiFileProject): string[] {
  const errors: string[] = [];

  for (const [filePath, content] of Object.entries(files)) {
    if (!filePath.endsWith('.ts') && !filePath.endsWith('.tsx')) {
      continue;
    }

    // Check for basic TypeScript syntax issues
    if (content.includes('interface') && !content.includes('interface ')) {
      continue; // Basic check passed
    }

    // Look for unmatched angle brackets in generics
    let openAngles = 0;
    let inString = false;
    let stringChar = '';

    for (let i = 0; i < content.length; i++) {
      const char = content[i];
      const nextChar = content[i + 1];

      if ((char === '"' || char === "'") && !inString) {
        inString = true;
        stringChar = char;
        continue;
      }

      if (char === stringChar && inString) {
        inString = false;
        stringChar = '';
        continue;
      }

      if (inString) continue;

      // Distinguish between generic brackets and comparison operators
      if (char === '<' && nextChar && /[A-Z]/.test(nextChar)) {
        openAngles++;
      } else if (char === '>' && openAngles > 0) {
        openAngles--;
      }
    }

    if (openAngles !== 0) {
      errors.push(`Unmatched angle brackets in TypeScript generics: ${filePath}`);
    }
  }

  return errors;
}

/**
 * Validate package.json structure
 */
function validatePackageJson(packageJsonContent: string): string[] {
  const errors: string[] = [];

  try {
    const packageJson = JSON.parse(packageJsonContent);

    if (!packageJson.name) {
      errors.push('package.json missing "name" field');
    }

    if (!packageJson.dependencies && !packageJson.devDependencies) {
      errors.push('package.json has no dependencies - this seems unusual');
    }

    if (!packageJson.scripts) {
      errors.push('package.json missing "scripts" field');
    } else {
      if (!packageJson.scripts.dev && !packageJson.scripts.start) {
        errors.push('package.json missing dev/start script');
      }
    }

  } catch (err) {
    errors.push('Invalid JSON in package.json');
  }

  return errors;
}

/**
 * Resolve relative import path to absolute path within project
 */
function resolveImportPath(fromFile: string, importPath: string): string {
  const fromDir = fromFile.substring(0, fromFile.lastIndexOf('/'));
  
  if (importPath.startsWith('./')) {
    return fromDir + '/' + importPath.substring(2);
  } else if (importPath.startsWith('../')) {
    const upLevels = (importPath.match(/\.\.\//g) || []).length;
    let targetDir = fromDir;
    
    for (let i = 0; i < upLevels; i++) {
      const lastSlash = targetDir.lastIndexOf('/');
      if (lastSlash > 0) {
        targetDir = targetDir.substring(0, lastSlash);
      }
    }
    
    const remainingPath = importPath.replace(/^(\.\.\/)+/, '');
    return targetDir + (remainingPath ? '/' + remainingPath : '');
  }
  
  return importPath;
}

/**
 * Generate fix suggestions for validation errors
 */
export function generateFixPrompt(errors: string[], originalPrompt: string, isRetry = false): string {
  if (errors.length === 0) return '';

  const errorList = errors.map(error => `- ${error}`).join('\n');
  
  const retryContext = isRetry ? 'This is a retry attempt. ' : '';
  
  return `${retryContext}Your previous code has these validation errors:

${errorList}

Please fix these issues and output the complete corrected code. Focus on:
1. Fixing the specific errors listed above
2. Maintaining all existing functionality
3. Ensuring the code is production-ready

Original request: ${originalPrompt}`;
}
