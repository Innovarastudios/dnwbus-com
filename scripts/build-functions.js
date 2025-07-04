#!/usr/bin/env node

const { transformSync } = require('esbuild');
const { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, rmSync } = require('fs');
const { join, basename, relative } = require('path');

const FUNCTIONS_DIR = join(__dirname, '..', 'supabase', 'functions');
const DIST_DIR = join(__dirname, '..', 'dist', 'supabase', 'functions');

// Clean and ensure dist directory exists
if (existsSync(DIST_DIR)) {
  rmSync(DIST_DIR, { recursive: true });
}
mkdirSync(DIST_DIR, { recursive: true });

// Get all function directories
const getFunctionDirs = () => {
  const items = readdirSync(FUNCTIONS_DIR);
  return items.filter(item => {
    const itemPath = join(FUNCTIONS_DIR, item);
    return statSync(itemPath).isDirectory() && !item.startsWith('_');
  });
};

// Get all TypeScript/TSX files in a directory recursively
const getAllTsFiles = (dir, files = []) => {
  const items = readdirSync(dir);
  for (const item of items) {
    const fullPath = join(dir, item);
    if (statSync(fullPath).isDirectory()) {
      getAllTsFiles(fullPath, files);
    } else if (item.endsWith('.ts') || item.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }
  return files;
};

const buildFunction = async (functionName) => {
  const functionDir = join(FUNCTIONS_DIR, functionName);
  const entryPoint = join(functionDir, 'index.ts');
  const outputDir = join(DIST_DIR, functionName);
  
  if (!existsSync(entryPoint)) {
    console.warn(`⚠️  No index.ts found for function: ${functionName}`);
    return;
  }

  mkdirSync(outputDir, { recursive: true });

  try {
    console.log(`📦 Building function: ${functionName}`);
    
    // Get all TypeScript files in the function directory
    const allFiles = getAllTsFiles(functionDir);
    
    // Transform each file individually to maintain structure
    for (const file of allFiles) {
      const relativePath = relative(functionDir, file);
      const outputPath = join(outputDir, relativePath.replace(/\.tsx$/, '.ts')); // Keep .ts extension
      const outputDirPath = join(outputPath, '..');
      
      // Ensure output directory exists
      mkdirSync(outputDirPath, { recursive: true });
      
      console.log(`  📄 Transforming ${relativePath}...`);
      
      // Read the source file
      const source = readFileSync(file, 'utf8');
      
      // Transform the code
      const result = transformSync(source, {
        loader: file.endsWith('.tsx') ? 'tsx' : 'ts',
        jsx: 'transform',
        jsxFactory: 'React.createElement',
        jsxFragment: 'React.Fragment',
        minify: true,
        minifyWhitespace: true,
        minifyIdentifiers: true,
        minifySyntax: true,
        target: 'esnext',
        format: 'esm',
      });
      
      // Write the transformed code
      writeFileSync(outputPath, result.code);
    }
    
    // Fix imports in the transformed files to use .ts extension
    for (const file of allFiles) {
      const relativePath = relative(functionDir, file);
      const outputPath = join(outputDir, relativePath.replace(/\.tsx$/, '.ts'));
      
      if (existsSync(outputPath)) {
        let content = readFileSync(outputPath, 'utf8');
        // Replace .tsx imports with .ts - handle both quoted styles
        content = content.replace(/from"([^"]+?)\.tsx"/g, 'from"$1.ts"');
        content = content.replace(/from'([^']+?)\.tsx'/g, "from'$1.ts'");
        content = content.replace(/from\s+"([^"]+?)\.tsx"/g, 'from "$1.ts"');
        content = content.replace(/from\s+'([^']+?)\.tsx'/g, "from '$1.ts'");
        writeFileSync(outputPath, content);
      }
    }
    
    // Create import_map.json
    const importMapPath = join(outputDir, 'import_map.json');
    writeFileSync(importMapPath, JSON.stringify({
      "imports": {}
    }, null, 2));

    // Create a README for manual deployment
    const readmePath = join(outputDir, 'README.md');
    writeFileSync(readmePath, `# ${functionName} Edge Function

## Files
- \`index.ts\` - Minified TypeScript entry point with JSX transformed
- \`_templates/\` - Transformed email templates (if applicable)
- \`import_map.json\` - Import mappings for Deno

## Manual Deployment

1. Go to your Supabase project dashboard
2. Navigate to Edge Functions
3. Create a new function named "${functionName}"
4. Upload ALL the .ts files from this directory (including subdirectories)
5. Upload the import_map.json file
6. Set the following environment variables:
   - RESEND_API_KEY
   - SEND_EMAIL_HOOK_SECRET (if applicable)
7. Deploy the function

## Important Notes

- All JSX has been transformed to React.createElement calls
- Code has been minified while keeping TypeScript syntax
- All .tsx files have been converted to .ts with JSX transformed
- Import statements have been updated to use .ts extensions

## Testing

You can test the function locally with:
\`\`\`bash
supabase functions serve ${functionName} --no-verify-jwt
\`\`\`
`);

    console.log(`  ✓ Built ${functionName} successfully`);
    console.log(`  ✓ Transformed and minified ${allFiles.length} file(s)`);
  } catch (error) {
    console.error(`  ✗ Failed to build ${functionName}:`, error.message);
    process.exit(1);
  }
};

const main = async () => {
  console.log('🚀 Building and transforming Supabase Edge Functions...\n');
  
  const functions = getFunctionDirs();
  
  if (functions.length === 0) {
    console.log('No functions found to build.');
    return;
  }

  for (const func of functions) {
    await buildFunction(func);
  }

  console.log(`\n✨ Built ${functions.length} function(s) to ${DIST_DIR}`);
  console.log('\n📋 Manual Deployment Instructions:');
  console.log('1. Go to your Supabase dashboard: https://supabase.com/dashboard');
  console.log('2. Select your project');
  console.log('3. Navigate to Edge Functions in the sidebar');
  console.log('4. For each function in the dist folder:');
  console.log('   - Click "Create a new function"');
  console.log('   - Name it exactly as the folder name');
  console.log('   - Upload ALL .ts files from the function directory');
  console.log('   - Upload the import_map.json file');
  console.log('   - Configure environment variables as needed');
  console.log('   - Deploy the function');
  console.log(`\nYour transformed functions are in: ${DIST_DIR}`);
};

main().catch(console.error);