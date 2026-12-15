import chalk from 'chalk';
import type { Ora } from 'ora';
import { linkConsentScope } from '../providers/identity-consent.js';
import type { ProviderIO } from '../types/index.js';

/**
 * Runs an interactive action with the spinner paused, restarting it only if it
 * was running before. A throw from `action` skips the restart - the caller's
 * error path owns the spinner from there (e.g. `spinner.fail()`).
 *
 * @param spinner - ora spinner to pause for the action's duration
 * @param action - the delegated interactive call to await
 * @returns whatever `action` resolves to
 */
async function _pausedAround<T>(spinner: Ora, action: () => Promise<T>): Promise<T> {
  const wasSpinning = spinner.isSpinning;
  if (wasSpinning) spinner.stop();
  const result = await action();
  if (wasSpinning) spinner.start();
  return result;
}

/**
 * Prints a line with the spinner stopped around it, restarting the spinner only
 * if it was running before. Stopping first keeps the printed line from being
 * overwritten by the next spinner frame.
 *
 * @param spinner - ora spinner to pause while the line is printed
 * @param print - the delegated output call
 */
function _printedAround(spinner: Ora, print: () => void): void {
  const wasSpinning = spinner.isSpinning;
  if (wasSpinning) spinner.stop();
  print();
  if (wasSpinning) spinner.start();
}

/**
 * Wraps a ProviderIO so adapter output drives an ora spinner: `progress`
 * updates the spinner line in place, while `info`, `warn` and the interactive
 * prompts pause the spinner for their duration, so each statement stays on the
 * screen as a line of its own instead of living only until the next spinner
 * text change. The spinner is only restarted if it was running before - output
 * or a prompt fired while the spinner was idle leaves it idle.
 *
 * @param io - underlying ProviderIO the wrapper delegates to
 * @param spinner - ora spinner the wrapper drives
 * @returns a ProviderIO mirroring `io` but routing output through `spinner`
 */
export function createSpinnerIo(io: ProviderIO, spinner: Ora): ProviderIO {
  const wrapped: ProviderIO = {
    ...io,
    info(msg: string): void {
      _printedAround(spinner, () => io.info(msg));
    },
    progress(label: string, percent: number): void {
      spinner.text = `${label} ${chalk.dim(`${Math.round(percent)}%`)}`;
    },
    warn(msg: string): void {
      _printedAround(spinner, () => io.warn(msg));
    },
    ask: (message: string): Promise<string> => _pausedAround(spinner, () => io.ask(message)),
    askSecret: (message: string): Promise<string> => _pausedAround(spinner, () => io.askSecret(message)),
    confirm: (message: string): Promise<boolean> => _pausedAround(spinner, () => io.confirm(message)),
    choose: (message: string, options: string[]): Promise<string> => _pausedAround(spinner, () => io.choose(message, options)),
  };
  // Same command, same operator: an answer about a server identity given through
  // either io must be remembered for the other.
  linkConsentScope(wrapped, io);
  return wrapped;
}
