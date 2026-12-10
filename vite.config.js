import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const LEGACY_STATIC_FILES = [
  'styles.css',
  'app.js',
  'companies.js',
  'data.js',
  'cp_data.js',
  'subject_notes.js',
  'pattern_animator.js',
  'pattern_dryruns_1.js',
  'pattern_dryruns_2.js',
  'pattern_dryruns_3.js',
  'pattern_dryruns_4.js',
  'c_oop_internals_solid_excalidraw_concept_whiteboard.html',
  'chai_aur_computer_network_excalidraw_whiteboard_49_videos.html',
  'complete_dbms_sql_excalidraw_whiteboard_12_modules.html',
  'os_linux_16_interactive_excalidraw_whiteboards (1).html',
  'system_design_hld_studio_12_module_interactive_whiteboard.html',
];

function copyLegacyStaticPlugin() {
  return {
    name: 'copy-legacy-static',
    closeBundle() {
      const outDir = resolve(process.cwd(), 'dist');
      if (!existsSync(outDir)) {
        mkdirSync(outDir, { recursive: true });
      }
      for (const file of LEGACY_STATIC_FILES) {
        const srcPath = resolve(process.cwd(), file);
        if (existsSync(srcPath)) {
          copyFileSync(srcPath, resolve(outDir, file));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [copyLegacyStaticPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
