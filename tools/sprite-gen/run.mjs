#!/usr/bin/env node
/**
 * Autonomous, resumable Kindrel sprite-sheet generator (GDD v0.80).
 *
 * Reads every `content/families/<id>/brief.ts`, compiles a consistent cel-shaded
 * sprite-sheet prompt anchored to `planning/sprites/anchors/anchor-quadruped.png`,
 * invokes `codex exec` (gpt-6.1-terra, medium reasoning, built-in image_gen),
 * slices each transparent sheet into `public/sprites/<formId>.webp` and
 * `public/sprites/icons/<formId>.webp`, and updates `src/game/art/rasterSprites.generated.ts`.
 *
 * Usage:
 *   node tools/sprite-gen/run.mjs [--limit N] [--concurrency N] [--retry-failed]
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';

const ROOT = process.cwd();
const FAMILIES_DIR = path.join(ROOT, 'content', 'families');
const REGIONS_DIR = path.join(ROOT, 'content', 'regions');
const RAW_DIR = path.join(ROOT, 'planning', 'sprites', 'raw');
const PROMPTS_DIR = path.join(ROOT, 'planning', 'sprites', 'prompts');
const ANCHOR_QUAD = path.join(ROOT, 'planning', 'sprites', 'anchors', 'anchor-quadruped.png');
const ANCHOR_AQUA = path.join(ROOT, 'planning', 'sprites', 'anchors', 'anchor-aquatic.png');
const PROGRESS_FILE = path.join(ROOT, 'planning', 'sprites', 'progress.json');
const SPRITES_DIR = path.join(ROOT, 'public', 'sprites');
const ICONS_DIR = path.join(ROOT, 'public', 'sprites', 'icons');
const SLICE_PY = path.join(ROOT, 'tools', 'sprite-gen', 'slice.py');
const INDEX_JS = path.join(ROOT, 'tools', 'sprite-gen', 'index.mjs');

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(PROMPTS_DIR, { recursive: true });
fs.mkdirSync(SPRITES_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });

// Parse CLI args
const argv = process.argv.slice(2);
const argVal = (flag, fallback) => {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : fallback;
};
const LIMIT = argVal('--limit', Infinity);
const CONCURRENCY = Math.max(1, argVal('--concurrency', 3));
const RETRY_FAILED = argv.includes('--retry-failed');
const MODEL = argv.includes('--sol') ? 'gpt-6.1-sol' : 'gpt-6.1-terra';

// Showcase / battle-fixture forms to prioritize first
const PRIORITY_FORMS = new Set([
  'glasstorm',
  'spirewhal',
  'boilcalf',
  'elmsprig',
  'bullfry',
  'brimbub',
  'kiteray',
  'grovescarab',
  'mangrovern',
  'vaultmanta',
]);

const REGION_ORDER = [
  'tidewater',
  'terrace',
  'starwell',
  'fjord',
  'canopy',
  'sky-shelf',
  'iron-capital',
  'first-wilds',
];

function loadStarterFormIds() {
  const out = new Set();
  if (!fs.existsSync(REGIONS_DIR)) return out;
  for (const reg of fs.readdirSync(REGIONS_DIR)) {
    const p = path.join(REGIONS_DIR, reg, 'starters.ts');
    if (!fs.existsSync(p)) continue;
    const text = fs.readFileSync(p, 'utf8');
    const m = text.match(/choices:\s*\[([^\]]+)\]/);
    if (m) {
      for (const s of m[1].matchAll(/'([^']+)'/g)) out.add(s[1]);
    }
  }
  return out;
}

function loadBrief(familyId) {
  const p = path.join(FAMILIES_DIR, familyId, 'brief.ts');
  const src = fs
    .readFileSync(p, 'utf8')
    .replace(/^import\s+[\s\S]*?;\s*$/gm, '')
    .replace(/export\s+const\s+brief/, 'const brief');
  const code = stripTypeScriptTypes(src);
  const fn = new Function('familyId', 'formId', `${code}\nreturn brief;`);
  return fn(
    (s) => s,
    (s) => s,
  );
}

/** Splits families with >3 stages (e.g. impkin's 7 branches) into <=3-stage sheets. */
function expandJobs(brief) {
  if (brief.stages.length <= 3) {
    return [{ jobId: brief.familyId, brief, stages: brief.stages }];
  }
  const jobs = [];
  for (let i = 0; i < brief.stages.length; i += 3) {
    const part = Math.floor(i / 3) + 1;
    jobs.push({
      jobId: `${brief.familyId}__p${part}`,
      brief,
      stages: brief.stages.slice(i, i + 3),
    });
  }
  return jobs;
}

function loadProgress() {
  if (!fs.existsSync(PROGRESS_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveProgress(prog) {
  const tmp = `${PROGRESS_FILE}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(prog, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, PROGRESS_FILE);
}

function allFormsExist(stages) {
  return stages.every((s) => {
    const sp = path.join(SPRITES_DIR, `${s.formId}.webp`);
    const ic = path.join(ICONS_DIR, `${s.formId}.webp`);
    return fs.existsSync(sp) && fs.statSync(sp).size > 500 && fs.existsSync(ic) && fs.statSync(ic).size > 200;
  });
}

function buildPrompt(job) {
  const { jobId, brief, stages } = job;
  const n = stages.length;
  const size = n === 1 ? '1024x1024 square' : '1536x1024 landscape';
  const countWord = ['', 'ONE', 'TWO', 'THREE'][n] || String(n);
  const posWords = n === 1 ? ['Center'] : n === 2 ? ['Left', 'Right'] : ['Left', 'Middle', 'Right'];

  const pal = Object.entries(brief.palette || {})
    .map(([k, v]) => `${k} ${v}`)
    .join(', ');

  const cues = Object.entries(brief.shapeCues || {})
    .map(([k, v]) => `${k}: ${v}`)
    .join('; ');

  const anchors = (brief.anchors || []).join('; ');
  const avoid = (brief.lookAlikeWatch || []).join(' ');

  const stageLines = stages.map((st, i) => {
    const types = (st.types || []).join('/');
    return `${posWords[i]} creature (${st.name}, size ${st.cls}, stage ${st.stage} ${types} type): ${st.change}`;
  });

  const outRel = `planning/sprites/raw/${jobId}.png`;
  return [
    `Call the built-in image_gen tool directly (do NOT read extra docs or CLAUDE.md) to generate a game sprite sheet PNG (${size}, transparent background) and copy the generated PNG to ${outRel}.`,
    '',
    'Style: match the EXACT modern 2D cel-shaded creature-collector RPG style of the attached reference sheet — clean bold dark navy-ink #1F2D3A outlines, crisp 2-tone cel shading with subtle rim highlights, expressive stylized eyes, vibrant game-ready finish, NOT sketchy or childish.',
    '',
    `Layout: EXACTLY ${countWord} creature${n > 1 ? 's' : ''} arranged in a single horizontal row left-to-right with wide empty transparent space between ${n > 1 ? 'each creature' : 'the creature and edges'} (NO overlap, NO text, NO labels, NO arrows, NO ground shadows, pure transparent background). ${n > 1 ? 'All creatures face' : 'The creature faces'} RIGHT in a lively 3/4 side-view battle pose.`,
    '',
    `Family concept: ${brief.concept}`,
    `Signature hook: ${brief.hook}`,
    `Shared anatomy anchors: ${anchors}`,
    `Eyes: ${brief.eyes}`,
    `Palette: ${pal}`,
    `Type visual cues: ${cues}`,
    '',
    ...stageLines,
    '',
    avoid ? `Avoid: ${avoid}` : '',
    '',
    `After generating, copy the output PNG to ${outRel}, verify with view_image that it has transparent background, ${n > 1 ? `all ${n} creatures cleanly separated left-to-right` : 'the creature cleanly centered'}, facing right, and zero text. If it fails any check, regenerate once. Reply OK.`,
  ]
    .filter(Boolean)
    .join('\n');
}

function chooseAnchor(brief) {
  const aquaticPlans = new Set(['swimmer', 'ray', 'pinniped', 'cephalopod', 'crustacean', 'jelly']);
  if (aquaticPlans.has(brief.plan) && fs.existsSync(ANCHOR_AQUA)) return ANCHOR_AQUA;
  return ANCHOR_QUAD;
}

function runCodex(promptText, anchorPath) {
  return new Promise((resolve) => {
    const args = [
      'exec',
      '-m',
      MODEL,
      '-c',
      'model_reasoning_effort="medium"',
      '--sandbox',
      'danger-full-access',
      '-i',
      anchorPath,
      '-',
    ];
    const child = spawn('codex', args, {
      cwd: ROOT,
      shell: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => {
      out += d.toString();
    });
    child.stderr.on('data', (d) => {
      err += d.toString();
    });
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ ok: false, rateLimited: false, error: `spawn error: ${e.message}` });
    });
    child.stdin.write(promptText);
    child.stdin.end();
    const timer = setTimeout(() => {
      child.kill();
      resolve({ ok: false, rateLimited: false, error: 'timeout (240s)' });
    }, 240_000);
    child.on('close', (code) => {
      clearTimeout(timer);
      const combined = `${out}\n${err}`;
      const rateLimited = /rate.?limit|429|too many requests|usage limit|quota/i.test(combined);
      resolve({ ok: code === 0, rateLimited, error: code === 0 ? null : combined.slice(-600) });
    });
  });
}

function sliceJob(job) {
  const rawPath = path.join(RAW_DIR, `${job.jobId}.png`);
  if (!fs.existsSync(rawPath)) {
    throw new Error(`Missing raw PNG: ${rawPath}`);
  }
  const formsArg = job.stages.map((s) => s.formId).join(',');
  const stdout = execFileSync('python', [SLICE_PY, rawPath, formsArg, SPRITES_DIR, ICONS_DIR], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 60_000,
  });
  return JSON.parse(stdout.trim());
}

function rebuildIndex() {
  execFileSync('node', [INDEX_JS], { cwd: ROOT, stdio: 'inherit' });
}

async function main() {
  const starters = loadStarterFormIds();
  const familyIds = fs
    .readdirSync(FAMILIES_DIR)
    .filter((d) => fs.existsSync(path.join(FAMILIES_DIR, d, 'brief.ts')));

  const briefs = [];
  for (const id of familyIds) {
    try {
      briefs.push(await loadBrief(id));
    } catch (e) {
      console.error(`Failed to load brief for ${id}:`, e.message);
    }
  }

  // Prioritize: battle fixtures & starters -> Tidewater -> other regions
  const priorityOf = (b) => {
    const formIds = b.stages.map((s) => s.formId);
    if (formIds.some((f) => PRIORITY_FORMS.has(f))) return 0;
    if (formIds.some((f) => starters.has(f))) return 1;
    const rIdx = REGION_ORDER.indexOf(b.catalog?.home);
    return 2 + (rIdx >= 0 ? rIdx : 99);
  };
  briefs.sort((a, b) => priorityOf(a) - priorityOf(b) || a.familyId.localeCompare(b.familyId));

  const jobs = briefs.flatMap(expandJobs);
  const progress = loadProgress();

  // First slice any raw sheets already generated on disk
  let preSliced = 0;
  for (const job of jobs) {
    const rawPath = path.join(RAW_DIR, `${job.jobId}.png`);
    if (fs.existsSync(rawPath) && !allFormsExist(job.stages)) {
      try {
        const res = sliceJob(job);
        progress[job.jobId] = { status: 'done', forms: res.forms, updatedAt: new Date().toISOString() };
        preSliced++;
      } catch (e) {
        console.error(`[pre-slice] ${job.jobId} failed:`, e.message);
      }
    } else if (allFormsExist(job.stages) && progress[job.jobId]?.status !== 'done') {
      progress[job.jobId] = { status: 'done', updatedAt: new Date().toISOString() };
    }
  }
  if (preSliced > 0) {
    saveProgress(progress);
    rebuildIndex();
  }

  const todo = jobs
    .filter((job) => {
      const st = progress[job.jobId]?.status;
      if (st === 'done' && allFormsExist(job.stages)) return false;
      if (st === 'failed' && !RETRY_FAILED) return false;
      return true;
    })
    .slice(0, LIMIT);

  console.log(
    `Sprite pipeline: ${briefs.length} families (${jobs.length} sheets), ${Object.values(progress).filter((p) => p.status === 'done').length} done, ${todo.length} queued (model=${MODEL}, concurrency=${CONCURRENCY}).`,
  );
  if (todo.length === 0) {
    rebuildIndex();
    return;
  }

  let idx = 0;
  let doneSinceIndex = 0;
  let rateLimitHits = 0;
  let stopAll = false;

  async function worker(wid) {
    while (!stopAll) {
      const myIdx = idx++;
      if (myIdx >= todo.length) break;
      const job = todo[myIdx];
      const prompt = buildPrompt(job);
      fs.writeFileSync(path.join(PROMPTS_DIR, `${job.jobId}.txt`), prompt, 'utf8');
      const anchor = chooseAnchor(job.brief);
      console.log(
        `[w${wid}] (${myIdx + 1}/${todo.length}) Generating ${job.jobId} (${job.stages.length} stages)...`,
      );

      const res = await runCodex(prompt, anchor);
      const rawPath = path.join(RAW_DIR, `${job.jobId}.png`);

      if (res.rateLimited) {
        rateLimitHits++;
        console.warn(`[w${wid}] Rate limit hit on ${job.jobId} (consecutive=${rateLimitHits}).`);
        if (rateLimitHits >= 8) {
          console.warn('Stopping batch cleanly due to sustained rate limits; progress is saved.');
          stopAll = true;
          break;
        }
        await new Promise((r) => setTimeout(r, 90_000));
        idx--; // retry later
        continue;
      }

      if (fs.existsSync(rawPath)) {
        rateLimitHits = 0;
        try {
          const sliced = sliceJob(job);
          progress[job.jobId] = { status: 'done', forms: sliced.forms, updatedAt: new Date().toISOString() };
          saveProgress(progress);
          doneSinceIndex++;
          console.log(`[w${wid}] OK ${job.jobId} -> ${Object.keys(sliced.forms).join(', ')}`);
          if (doneSinceIndex >= 3) {
            doneSinceIndex = 0;
            rebuildIndex();
          }
        } catch (e) {
          progress[job.jobId] = {
            status: 'failed',
            error: `slice: ${e.message}`,
            updatedAt: new Date().toISOString(),
          };
          saveProgress(progress);
          console.error(`[w${wid}] Slice failed for ${job.jobId}:`, e.message);
        }
      } else {
        progress[job.jobId] = {
          status: 'failed',
          error: res.error || 'no PNG produced',
          updatedAt: new Date().toISOString(),
        };
        saveProgress(progress);
        console.error(`[w${wid}] Failed ${job.jobId}: ${(res.error || 'no PNG').slice(0, 160)}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i + 1)));
  rebuildIndex();
  const totalDone = Object.values(progress).filter((p) => p.status === 'done').length;
  const totalFailed = Object.values(progress).filter((p) => p.status === 'failed').length;
  console.log(`Batch finished: ${totalDone}/${jobs.length} sheets done, ${totalFailed} failed.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
