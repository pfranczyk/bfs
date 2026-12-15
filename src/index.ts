// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2025  <Paweł Franczyk>

import { createRequire } from 'node:module';
import path from 'node:path';
import { Command } from 'commander';
import { assertWorkingDirectoryGiven, parseCwdFlag } from './cli/cwd.js';
import { extractLangFlag, reportUnusableStoredLanguage, resolveLanguage } from './cli/lang.js';
import { isPromptCancellation } from './cli/prompt.js';

const _require = createRequire(import.meta.url);
const { version: PKG_VERSION } = _require('../package.json') as { version: string };

// Side-effect imports: register providers in the global registry
import './providers/local-fs.js';
import './providers/ftp.js';
import './providers/ssh.js';
import { registerClear } from './cli/commands/clear.js';
import { registerConfig } from './cli/commands/config.js';
import { registerInit } from './cli/commands/init.js';
import { registerProviderAdd } from './cli/commands/provider-add.js';
import { registerProviderEdit } from './cli/commands/provider-edit.js';
import { registerProviderList } from './cli/commands/provider-list.js';
import { registerProviderRemove } from './cli/commands/provider-remove.js';
import { registerPrune } from './cli/commands/prune.js';
import { registerPull } from './cli/commands/pull.js';
import { registerPush } from './cli/commands/push.js';
import { registerRecovery } from './cli/commands/recovery.js';
import { registerRepair } from './cli/commands/repair.js';
import { registerScheme } from './cli/commands/scheme.js';
import { registerStatus } from './cli/commands/status.js';
import { registerVerify } from './cli/commands/verify.js';
import { registerVersions } from './cli/commands/versions.js';
import { registerCiModeHook } from './cli/interactive-mode.js';
import { buildProviderHelpSection } from './cli/provider-help.js';
import { startRepl } from './cli/repl.js';
import { CommandAbort } from './cli/ui.js';
import { dbg, enableDebug } from './debug.js';
import { readGlobalSettings, writeGlobalSettings } from './global/settings.js';
import { fmt, setLang, t } from './i18n/index.js';
import { providerRegistry } from './providers/provider.js';

/**
 * Applies exitOverride() recursively to a command and all its sub-commands.
 * Commander copies _exitCallback only when sub-commands are created, so calling
 * exitOverride() on the root after registration does not reach sub-commands.
 */
function applyExitOverride(cmd: Command): void {
  cmd.exitOverride();
  for (const sub of cmd.commands) {
    applyExitOverride(sub);
  }
}

/**
 * Filters a token list down to candidate sub-command names - everything that is
 * neither a flag nor the value belonging to `--cwd`.
 */
function nonOptionTokens(tokens: string[]): string[] {
  return tokens.filter((a, i, arr) => {
    if (a === '--cwd') return false;
    if (i > 0 && arr[i - 1] === '--cwd') return false;
    return !a.startsWith('-');
  });
}

/**
 * Tells whether a token list asks for the program version - `--version` standing
 * alone, with no sub-command beside it. The flag cannot be registered on the
 * program itself: `repair` takes `--version <range>` and `pull` takes
 * `--version <n>` as their own arguments, and a program-level long form swallows
 * theirs - `bfs repair --version all ...` would print the version and do nothing.
 * Answering it before Commander keeps both meanings, each where it belongs.
 */
function isBareVersionRequest(tokens: string[]): boolean {
  return tokens.includes('--version') && nonOptionTokens(tokens).length === 0;
}

// Build Commander program
function buildProgram(): Command {
  const program = new Command();
  program
    .name('bfs')
    .version(PKG_VERSION, '-V', t('cmd_version_flag'))
    .helpOption('-h, --help', t('cmd_help_flag'))
    .helpCommand('help [command]', t('cmd_help_cmd'))
    .description(t('cmd_bfs_desc'))
    .allowUnknownOption(false)
    .option('--cwd <dir>', t('cmd_cwd_desc'))
    .optionsGroup(t('global_settings_group'))
    .option('--lang <code>', t('cmd_lang_desc'))
    // Declaring the mode belongs to the program, not to individual commands:
    // every command and every adapter reads it the same way, and no command has
    // to infer it from whichever of its own flags happens to be present. The
    // commands that already carry their own `--ci` keep it, so existing
    // invocations and scripts are unaffected.
    .option('--ci', t('cmd_ci_desc'));

  // The declaration has to be readable from the prompt helper, which sits far
  // below any action handler and has no Command to ask. One hook on the program
  // covers every command and sub-command.
  registerCiModeHook(program);

  // Register all commands
  registerInit(program);
  registerClear(program);
  registerConfig(program);
  registerPush(program);
  registerPull(program);
  registerStatus(program);
  registerVersions(program);
  registerPrune(program);
  registerVerify(program);
  registerRecovery(program);
  registerRepair(program);
  registerScheme(program);

  // Provider sub-commands
  const providerCmd = program.command('provider').description(t('cmd_provider_desc'));
  registerProviderAdd(providerCmd);
  registerProviderList(providerCmd);
  registerProviderEdit(providerCmd);
  registerProviderRemove(providerCmd);
  // Append per-provider help aggregation after Commander's standard preamble.
  // Each registered provider contributes a structured ProviderHelp block.
  providerCmd.addHelpText('after', buildProviderHelpSection);

  return program;
}

async function main(): Promise<void> {
  // Undocumented --debug flag: strip it before Commander sees it, enable debug output.
  const debugIdx = process.argv.indexOf('--debug');
  if (debugIdx !== -1) {
    enableDebug();
    process.argv.splice(debugIdx, 1);
    dbg('debug mode enabled', { node: process.version, argv: process.argv });
  }

  // --lang: pre-scan before Commander to set language before buildProgram().
  // buildProgram() registers .description(t('...')) calls, so language must be
  // active before that. Strip --lang from argv to avoid Commander double-parsing.
  // The line as typed is kept for the --cwd check below: with the language flag
  // taken out, a --cwd left without its value would take the next token instead.
  const typedArgs = process.argv.slice(2);
  const langFlag = extractLangFlag(typedArgs);
  const cliLang = langFlag.value ?? undefined;
  process.argv.splice(2, typedArgs.length, ...langFlag.rest);

  const settings = await readGlobalSettings();
  const activeLang = resolveLanguage(langFlag.given, cliLang, settings.language);
  setLang(activeLang);
  providerRegistry.setLang(activeLang);
  reportUnusableStoredLanguage(cliLang, settings.language);

  if (cliLang !== undefined) {
    if (cliLang !== settings.language) {
      await writeGlobalSettings({ ...settings, language: cliLang });
    }
    console.log(fmt('lang_set', cliLang));
  }

  // If --lang was the only argument (nothing left after stripping), exit now.
  if (cliLang !== undefined && process.argv.slice(2).length === 0) {
    return;
  }

  // If no sub-command given -> start interactive REPL.
  // Filter out --cwd and its value before checking for subcommand tokens.
  // Also treat --help/-h and -V as "has subcommand" so Commander handles them.
  // --version is answered below instead, before Commander ever sees it.
  const argv = process.argv.slice(2);

  assertWorkingDirectoryGiven(typedArgs);

  const hasGlobalFlag = argv.some((a) => a === '--help' || a === '-h' || a === '-V');
  const hasSubcommand = nonOptionTokens(argv).length > 0 || hasGlobalFlag;

  if (isBareVersionRequest(argv)) {
    process.stdout.write(`${PKG_VERSION}\n`);
    return;
  }

  if (!hasSubcommand) {
    // Pre-scan --cwd from argv to set REPL rootDir without full Commander parsing.
    // assertWorkingDirectoryGiven above already validated the value (both
    // spellings, on the line as typed) before this point is reached.
    const cwdValue = parseCwdFlag(argv);
    const rootDir = cwdValue ? path.resolve(cwdValue) : process.cwd();

    await startRepl(rootDir, async (tokens) => {
      // The prompt answers `--version` the same way the command line does; the
      // tokens never reach Commander, which knows only the short `-V` form.
      if (isBareVersionRequest(tokens)) {
        console.log(PKG_VERSION);
        return;
      }
      // Re-parse each REPL command as if it were argv.
      const replProgram = buildProgram();
      // exitOverride must be applied recursively: sub-commands copy _exitCallback
      // only at creation time, so calling it on the root after buildProgram() would
      // leave sub-commands (e.g. `provider`) with _exitCallback=null -> process.exit()
      applyExitOverride(replProgram);
      // Propagate --cwd into REPL commands so resolveCwd() uses the correct rootDir.
      const augmented = rootDir !== process.cwd() ? ['--cwd', rootDir, ...tokens] : tokens;
      await replProgram.parseAsync(['node', 'bfs', ...augmented]);
    });
  } else {
    const program = buildProgram();
    await program.parseAsync(process.argv);
  }
}

/**
 * A failed write to stdout or stderr must not end the command. Where the output
 * goes is not the backup's business: a reader that exits early
 * (`bfs push | head -n 1`, EPIPE) or a destination that refuses writes (a full
 * disk, ENOSPC) loses the lines, but a push or pull cut short there would leave
 * its lock and no complete version behind. Node raises a failed write as an
 * 'error' event on the stream, and with no listener it ends the process.
 * `console` shields only the first failure - a later line, written once the
 * event loop has moved on, still ends the process - so the guard is a listener
 * of our own that ignores every write failure, each later one included. The
 * command then finishes its work and its exit code reports that work. stderr
 * gets the same listener because the spinner and warnings write there, and
 * `2>&1` sends them into the same pipe.
 */
function ignoreFailedWrites(stream: NodeJS.WriteStream): void {
  stream.on('error', () => {});
}

ignoreFailedWrites(process.stdout);
ignoreFailedWrites(process.stderr);

main().catch((err) => {
  if (err instanceof CommandAbort) {
    process.exit(err.exitCode);
  }
  if (isPromptCancellation(err)) {
    process.exit(130);
  }
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
