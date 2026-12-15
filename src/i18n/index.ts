import { en } from './en.js';
import { pl } from './pl.js';

/** All translatable strings used by the BFS CLI. */
export interface Strings {
  // --- REPL ----------------------------------------------------------------
  repl_banner_title: string;
  repl_no_config: string;
  repl_banner_hint: string;
  repl_help_header: string;
  repl_help_cmd_init: string;
  repl_help_cmd_push: string;
  repl_help_cmd_pull: string;
  repl_help_cmd_status: string;
  repl_help_cmd_versions: string;
  repl_help_cmd_prune: string;
  repl_help_cmd_verify: string;
  repl_help_cmd_recovery: string;
  repl_help_cmd_repair: string;
  repl_help_cmd_provider_add: string;
  repl_help_cmd_provider_list: string;
  repl_help_cmd_provider_remove: string;
  repl_help_cmd_scheme_set: string;
  repl_help_cmd_clear: string;
  repl_help_cmd_help: string;
  repl_help_cmd_exit: string;
  repl_goodbye: string;
  repl_cancelled: string;
  /** %s = provider count */
  repl_banner_providers: string;
  /** %s = error message */
  repl_error_prefix: string;

  // --- Health --------------------------------------------------------------
  health_healthy: string;
  health_degraded: string;
  health_damaged: string;
  health_unknown: string;

  // --- Command descriptions (bfs --help) -----------------------------------
  cmd_bfs_desc: string;
  cmd_version_flag: string;
  cmd_help_flag: string;
  cmd_help_cmd: string;
  cmd_cwd_desc: string;
  cmd_lang_desc: string;
  cmd_ci_desc: string;
  cmd_init_desc: string;
  cmd_push_desc: string;
  cmd_pull_desc: string;
  cmd_status_desc: string;
  cmd_versions_desc: string;
  cmd_prune_desc: string;
  cmd_verify_desc: string;
  cmd_recovery_desc: string;
  cmd_scheme_desc: string;
  cmd_scheme_set_desc: string;
  cmd_provider_desc: string;
  cmd_provider_add_desc: string;
  cmd_provider_list_desc: string;
  cmd_provider_remove_desc: string;
  cmd_provider_edit_desc: string;

  // --- Global / shared -----------------------------------------------------
  global_settings_group: string;
  lang_set: string;
  /** %s = the value that was rejected, %s = the languages that do work */
  lang_invalid: string;
  lang_value_missing: string;
  /** %s = the stored language that is not available */
  lang_stored_unusable: string;
  cwd_value_missing: string;
  no_config: string;
  cancel: string;
  cancelled: string;
  required: string;
  path_required: string;
  path_not_dir: string;
  /** %s = path */
  dir_not_exist: string;
  /** %s = the file standing where a directory of the typed path would have to be */
  path_blocked_by_file: string;
  /** %s = path as typed, %s = error code the check failed with */
  dir_check_failed: string;

  // --- init -----------------------------------------------------------------
  init_header: string;
  /** %s = provider number */
  init_provider_header: string;
  init_provider_name_prompt: string;
  init_provider_name_required: string;
  init_provider_type_prompt: string;
  init_dir_path_prompt: string;
  /** %s = provider id */
  probe_connection: string;
  /** %s = provider id, %s = error message */
  probe_failed: string;
  /** %s = provider id, %s = validation errors */
  probe_validate_failed: string;
  probe_failed_prompt: string;
  /** %s = provider name, %s = why the adapter questions failed */
  probe_configure_failed: string;
  probe_choice_retry: string;
  probe_choice_reenter: string;
  probe_choice_abort: string;
  init_opt_ci: string;
  init_opt_enc: string;
  init_opt_no_enc: string;
  init_opt_no_compress: string;
  init_opt_compress: string;
  init_opt_data_shards: string;
  init_opt_parity_shards: string;
  init_opt_provider: string;
  init_opt_push_mode: string;
  init_vault_name_arg: string;
  init_vault_name_prompt: string;
  init_vault_name_required: string;
  init_scanning: string;
  /** %s = count, %s = size */
  init_found_files: string;
  init_enc_prompt: string;
  init_compress_prompt: string;
  init_compress_scanning: string;
  /** %s = ratio percent, %s = top extensions list */
  init_compress_skip_suggest: string;
  init_compress_auto_on: string;
  init_data_shards_prompt: string;
  init_data_shards_min: string;
  init_parity_shards_prompt: string;
  init_parity_shard_min: string;
  /** %s = total, %s = data, %s = parity */
  init_providers_needed: string;
  init_push_mode_prompt: string;
  init_push_mode_new: string;
  init_push_mode_overwrite: string;
  init_push_mode_ask: string;
  /** %s = mode */
  init_push_mode_invalid: string;
  /** %s = spec */
  init_provider_format_invalid: string;
  /** %s = reasons */
  init_provider_config_invalid: string;
  /** %s = detected MB */
  init_max_ram_prompt: string;
  init_opt_max_ram: string;
  /** %s = vaultName */
  init_success: string;
  /** %s = name of the backup already in this directory */
  init_vault_exists: string;
  init_vault_exists_unreadable: string;
  init_vault_exists_unreadable_versions: string;
  init_vault_versions_without_config: string;
  /** %s = recorded backup name, %s = name the command asks for */
  init_resume_name_mismatch: string;
  /** %s/%s = recorded N/K, %s/%s = N/K the command asks for */
  init_resume_scheme_mismatch: string;
  /** %s = setting name, %s = recorded value, %s = value the command asks for */
  init_resume_setting_mismatch: string;
  /** %s = storage name */
  init_resume_provider_mismatch: string;
  /** %s = storage name */
  init_resume_provider_missing: string;
  /** %s = backup name, %s = recorded storages, %s = scheme total, %s = missing */
  init_resume_info: string;
  init_setting_encryption: string;
  init_setting_compression: string;
  init_setting_push_mode: string;
  init_setting_max_ram: string;
  init_setting_on: string;
  init_setting_off: string;
  init_setting_no_limit: string;
  /** %s = why the read failed (errno or message) */
  init_vault_check_failed: string;
  init_ci_name_required: string;
  init_ci_scheme_required: string;
  /** %s = supplied value */
  max_ram_invalid: string;
  max_ram_prompt_invalid: string;
  /** %s = supplied value */
  init_ci_data_shards_invalid: string;
  /** %s = supplied value */
  init_ci_parity_shards_invalid: string;
  /** %s = required total, %s = N, %s = K */
  init_ci_providers_required: string;

  // --- clear ----------------------------------------------------------------
  cmd_clear_desc: string;
  clear_done: string;
  /** %s = filename (e.g. "push.lock") */
  clear_removed_file: string;

  // --- config ---------------------------------------------------------------
  cmd_config_desc: string;
  config_current_settings: string;
  config_updated: string;
  config_reset_no_field: string;
  /** %s = flag name (twice) */
  config_dir_hint: string;
  /** %s = temp directory that refused, %s = operating-system error message */
  scratch_write_failed: string;
  /** %s = cache directory that refused, %s = operating-system error message */
  cache_write_failed: string;
  config_opt_cache_dir: string;
  config_opt_temp_dir: string;
  config_opt_max_ram: string;
  config_opt_push_mode: string;
  config_opt_reset: string;
  config_opt_on: string;
  config_opt_off: string;
  /** %s = feature named by both --on and --off */
  config_feature_conflict: string;
  /** %s = unknown feature name */
  config_feature_unknown: string;
  config_next_push: string;
  config_label_compression: string;
  config_label_encryption: string;
  /** %s = default cache path */
  config_cache_default: string;
  config_temp_default: string;
  config_ram_auto: string;
  config_ram_invalid_mark: string;

  // --- push -----------------------------------------------------------------
  push_preparing: string;
  /** %s = max_ram_mb stored in config.json (0 or below) */
  push_stored_max_ram_invalid: string;
  push_completed: string;
  push_success: string;
  push_failed: string;
  /** %s = count */
  push_skipped_header: string;
  push_cache_hint: string;
  /** %s = version, %s = uploaded count, %s = total (N+K) */
  push_completed_healthy: string;
  /** %s = version, %s = uploaded count, %s = total (N+K) */
  push_partial_degraded: string;
  /** %s = version, %s = uploaded count, %s = required (N), %s = version (repeated for prune hint) */
  push_damaged: string;
  push_opt_new: string;
  push_opt_overwrite: string;
  push_opt_yes: string;
  push_opt_password: string;
  push_opt_cache: string;
  push_opt_max_ram: string;
  push_opt_no_compress: string;
  push_opt_compress: string;
  push_compress_conflict: string;
  push_opt_allow_drift: string;
  push_drift_label_changed: string;
  push_drift_label_vanished: string;
  push_drift_label_appeared: string;
  /** %s = count, %s = file list */
  push_drift_confirm: string;
  /** %s = count, %s = file list */
  push_drift_accepted: string;
  /** %s = count */
  push_drift_header: string;
  push_drift_hint: string;
  push_opt_allow_excluded: string;
  push_excluded_label_symlink: string;
  push_excluded_label_special: string;
  /** %s = count */
  push_excluded_header: string;
  push_excluded_hint: string;
  /** %s = count, %s = list */
  push_excluded_confirm: string;
  /** %s = count, %s = list */
  push_excluded_allowed: string;
  /** %s = count */
  push_excluded_added: string;
  /** %s = list */
  push_excluded_unignorable: string;
  vault_compressing: string;
  vault_decompressing: string;
  opt_temp_dir_desc: string;
  opt_cache_dir_desc: string;

  // --- lockfile / push partial ---------------------------------------------
  /** %s = operation ('push' or 'repair'), %s = PID, %s = started_at ISO timestamp */
  lock_concurrent_active: string;
  /** %s = version */
  lock_partial_state_push: string;
  /** %s = comma-separated list of missing files */
  push_cache_no_lock: string;
  push_cache_no_resume: string;
  push_cache_unavailable_in_lock: string;
  /** %s = path of the cached blob that failed its own checksum */
  push_cache_corrupted: string;

  // --- pull -----------------------------------------------------------------
  pull_preparing: string;
  pull_completed: string;
  pull_success: string;
  pull_failed: string;
  /** %s = count */
  pull_skipped_header: string;
  pull_cache_hint: string;
  pull_opt_version: string;
  pull_opt_force: string;
  pull_opt_yes: string;
  pull_opt_password: string;
  pull_opt_provider: string;
  pull_opt_path: string;
  pull_opt_name: string;
  pull_opt_cache: string;
  pull_opt_allow_missing_adapters: string;

  // --- status ---------------------------------------------------------------
  status_header: string;
  status_name: string;
  status_latest: string;
  status_on_disk: string;
  status_scheme: string;
  status_encryption: string;
  status_providers: string;
  status_enc_enabled: string;
  status_enc_disabled: string;
  /** %s = data_shards, %s = parity_shards */
  status_push_disabled_warn: string;
  /** %s = data_shards, %s = parity_shards */
  status_scheme_breakdown: string;

  // --- versions -------------------------------------------------------------
  versions_empty: string;
  /** %s = comma-separated version labels present on the storage but not recovered */
  versions_unrecovered: string;
  /** %s = version recorded as present on the storage, none of whose parts were found */
  pull_version_parts_missing: string;
  /** %s = version whose parts were found but yielded no usable header */
  pull_version_parts_unreadable: string;
  /** %s = version the supplied password does not open */
  pull_version_map_unopened: string;
  /** %s = version that needs a password nobody supplied */
  pull_version_password_required: string;
  /** %s = newest restorable version (twice: in prose and in the command) */
  pull_restorable_hint: string;
  /** %s = newest recovered version, %s = comma-separated versions left unrecovered */
  recovery_success_partial: string;
  versions_col_version: string;
  versions_col_status: string;
  versions_col_scheme: string;
  versions_col_shards: string;
  versions_col_files: string;
  versions_col_size: string;
  versions_col_pushed_at: string;

  // --- prune ----------------------------------------------------------------
  prune_opt_keep_last: string;
  prune_opt_force: string;
  /** %s = version number */
  prune_last_restorable: string;
  prune_opt_yes: string;
  /** %s = range string */
  prune_range_invalid: string;
  /** %s = version string */
  prune_version_format_invalid: string;
  prune_no_versions: string;
  prune_keep_last_invalid: string;
  prune_range_manual: string;
  prune_select_prompt: string;
  prune_range_prompt: string;
  prune_no_selected: string;
  prune_no_in_range: string;
  /** %s = versions list */
  prune_versions_to_delete: string;
  /** %s = count */
  prune_confirm: string;
  prune_ci_selection_required: string;
  prune_ci_yes_required: string;
  /** %s = versions list */
  prune_deleted: string;
  /** %s = version number, %s = provider/storage name, %s = the adapter's reason */
  prune_orphan_warn: string;

  // --- verify ---------------------------------------------------------------
  verify_spinner: string;
  verify_no_versions: string;
  verify_failed: string;
  verify_col_version: string;
  verify_col_status: string;
  verify_col_available: string;
  verify_col_scheme: string;
  verify_col_tolerance: string;
  /** %s = version number, %s = one of the `loss_on_*` sentences */
  verify_loss_line: string;
  /** %s = version number */
  verify_verdict_retained: string;
  verify_header_advisory: string;
  verify_opt_deep: string;

  // --- recovery -------------------------------------------------------------
  recovery_provider_type_prompt: string;
  recovery_path_prompt: string;
  recovery_opt_provider: string;
  recovery_opt_bootstrap: string;
  recovery_vault_name_prompt: string;
  recovery_opt_name: string;
  recovery_opt_password: string;
  recovery_opt_allow_missing_adapters: string;
  recovery_opt_trust_locations: string;
  /** %s = raw spec */
  recovery_bootstrap_empty: string;
  /** %s = validation errors joined */
  recovery_bootstrap_config_invalid: string;
  /** %s = provider type */
  recovery_provider_type_unknown: string;
  recovery_ci_provider_required: string;
  recovery_ci_name_required: string;
  recovery_ci_bootstrap_required: string;
  recovery_connecting: string;
  recovery_scanning: string;
  /** %s = count */
  recovery_rebuilt: string;
  recovery_col_version: string;
  recovery_col_status: string;
  recovery_col_consensus: string;
  recovery_success: string;
  recovery_failed: string;

  // --- scheme ---------------------------------------------------------------
  scheme_data_shards_invalid: string;
  scheme_parity_shards_invalid: string;
  /** %s = N, %s = K, %s = required, %s = current */
  scheme_requires: string;
  /** %s = count */
  scheme_add_providers: string;
  /** %s = count */
  scheme_remove_providers: string;
  /** %s = old, %s = N, %s = K */
  scheme_changed: string;
  scheme_apply_push: string;
  scheme_missing: string;
  /** %s = current value */
  scheme_invalid_data_shards: string;
  /** %s = current value */
  scheme_invalid_parity_shards: string;
  /** %s = required, %s = current (pool shorter than the scheme) */
  scheme_providers_short: string;
  /** %s = required, %s = current (pool larger than the scheme) */
  scheme_providers_surplus: string;
  /** %s = required, %s = current */
  scheme_providers_below_minimum: string;
  scheme_no_version_yet: string;

  // --- provider: local-fs --------------------------------------------------
  /** %s = basePath */
  provider_local_path_not_exist_confirm: string;
  /** %s = basePath */
  provider_local_path_not_exist_error: string;
  /** %s = basePath */
  provider_local_path_not_writable: string;
  local_path_prompt: string;
  /** %s = basePath */
  local_edit_path_missing_confirm: string;
  /** %s = basePath */
  local_edit_path_missing_menu: string;
  local_edit_choice_save: string;
  local_edit_choice_back: string;
  local_edit_choice_cancel: string;
  local_edit_cancelled: string;

  // --- provider add ---------------------------------------------------------
  provider_add_opt_ci: string;
  provider_add_opt_name: string;
  provider_add_opt_type: string;
  /** %s = count */
  provider_add_current: string;
  provider_add_warn: string;
  provider_add_type_required: string;
  provider_add_name_prompt: string;
  provider_add_name_required: string;
  /** %s = id */
  provider_id_invalid_chars: string;
  /** %s = name */
  vault_name_invalid_chars: string;
  /** %s = name */
  provider_add_exists: string;
  /** %s = provider id */
  provider_id_duplicate_in_args: string;
  provider_add_type_prompt: string;
  provider_add_dir_prompt: string;
  /** %s = id, %s = data, %s = parity */
  provider_add_success: string;
  /** %s = id, %s = data, %s = parity (the new storage took a missing place) */
  provider_add_filled: string;
  /** %s = id, %s = data, %s = parity, %s = storages still missing */
  provider_add_filled_short: string;
  /** %s = storages now, %s = storages the scheme uses, %s = data, %s = parity */
  provider_add_warn_fill: string;

  // --- provider list --------------------------------------------------------
  provider_list_empty: string;
  /** %s = vault_name, %s = data, %s = parity */
  provider_list_header: string;
  provider_list_col_num: string;
  provider_list_col_id: string;
  provider_list_col_type: string;
  provider_list_col_config: string;

  // --- provider remove ------------------------------------------------------
  provider_remove_opt_password: string;
  provider_remove_opt_strategy: string;
  provider_remove_opt_new_type: string;
  provider_remove_opt_target: string;
  provider_remove_opt_scope: string;
  provider_remove_opt_yes: string;
  provider_remove_opt_force: string;
  /** %s = strategy string */
  provider_remove_strategy_invalid: string;
  provider_remove_no_providers: string;
  provider_remove_prompt: string;
  /** %s = id */
  provider_remove_not_found: string;
  /** %s = id, %s = count */
  provider_remove_impact: string;
  provider_remove_impact_warn: string;
  provider_remove_strategy_prompt: string;
  provider_remove_strategy_relocate: string;
  provider_remove_strategy_rebuild: string;
  provider_remove_strategy_remove: string;
  provider_remove_strategy_cancel: string;
  provider_remove_new_type_required: string;
  /** %s = current type */
  provider_remove_change_type_confirm: string;
  provider_remove_new_type_prompt: string;
  /** %s = reasons */
  provider_remove_config_invalid: string;
  provider_remove_enc_password_relocate: string;
  provider_remove_enc_password_rebuild: string;
  provider_remove_rebuild_scope_prompt: string;
  provider_remove_rebuild_all: string;
  provider_remove_rebuild_latest: string;
  provider_remove_no_other_providers: string;
  provider_remove_rebuild_new_location: string;
  provider_remove_target_prompt: string;
  provider_remove_yes_required: string;
  provider_remove_ci_id_required: string;
  provider_remove_ci_strategy_required: string;
  provider_remove_ci_password_required: string;
  /** %s = id */
  provider_remove_confirm: string;
  /** %s = scope */
  provider_remove_scope_invalid: string;
  provider_remove_target_required: string;
  /** %s = target */
  provider_remove_target_invalid: string;
  /** %s = id */
  provider_remove_success: string;
  /** %s = data, %s = parity (the scheme that stays), %s = number of storages left after the removal */
  provider_remove_next_step: string;
  /** %s = id */
  provider_remove_target_reverted: string;
  /** %s = id */
  provider_remove_target_kept: string;
  /** %s = id */
  provider_relocate_success: string;
  /** %s = id */
  provider_rebuild_success: string;

  // --- provider edit --------------------------------------------------------
  provider_edit_opt_ci: string;
  provider_edit_id_required: string;
  /** %s = id */
  provider_edit_not_found: string;
  /** %s = id */
  provider_edit_current: string;
  provider_edit_prompt: string;
  /** %s = error */
  provider_edit_configure_failed: string;
  /** %s = reasons */
  provider_edit_invalid_config: string;
  /** %s = id */
  provider_edit_no_changes: string;
  /** %s = id */
  provider_edit_success: string;
  provider_edit_synced_hint: string;

  // --- vault operations ----------------------------------------------------
  /** %s = version */
  vault_download_shards: string;
  /** %s = provider_id */
  vault_shard_damaged_on_provider: string;
  /** %s = provider_id */
  vault_shard_foreign_on_provider: string;
  /** %s = shard_index+1 (1-based), %s = N+K total */
  vault_download_shard_progress: string;
  /** %s = provider_id */
  vault_provider_unreachable: string;
  /** %s = provider_id */
  vault_file_missing_on_provider: string;
  /** %s = provider_id */
  vault_provider_adapter_missing: string;
  vault_decoding_rs: string;
  vault_ask_decrypt_password: string;
  vault_decrypting: string;
  /** %s = working_version, %s = latest_version, %s = targetVersion */
  vault_push_version_confirm: string;
  /** %s = next version (latest_version + 1), %s = working_version */
  push_ask_mode_question: string;
  /** %s = next version (latest_version + 1) */
  push_ask_mode_new_version: string;
  /** %s = working_version */
  push_ask_mode_overwrite: string;
  /** %s = working_version, %s = latest_version, %s = targetVersion */
  push_version_switch_no_operator: string;
  vault_checking_cached_blob: string;
  vault_using_cached_blob: string;
  vault_no_cached_blob_push: string;
  /** %s = count, %s = file list */
  vault_push_skipped_confirm: string;
  /** %s = cache directory, %s = operating system's reason, %s = count, %s = file list (last: a file name may itself hold %s) */
  push_skipped_cache_write_failed: string;
  vault_ask_encrypt_password: string;
  vault_ask_confirm_password: string;
  vault_encrypting: string;
  vault_password_overrides_config: string;
  vault_unencrypted_warning: string;
  /** %s = per-unit encryption limit in GiB */
  gcm_payload_too_large: string;
  /** %s = data count N, %s = total N+K */
  push_damaged_zero: string;
  push_cancelled: string;
  vault_password_required: string;
  /** %s = the question that would have been asked */
  prompt_no_operator: string;
  /** %s = the question that would have been asked */
  prompt_no_operator_ci: string;
  bootstrap_password_required_noninteractive: string;
  vault_passwords_mismatch: string;
  push_no_config: string;
  push_recovered_locations_intro: string;
  /** %s = provider name, %s = location description */
  push_recovered_location: string;
  push_confirm_recovered_locations: string;
  push_recovered_locations_declined: string;
  push_recovered_locations_no_operator: string;
  // --- vault - pull / versions / provider runtime --------------------------
  /** %s = data count N (need), %s = available/found count (got) */
  pull_not_enough_shards: string;
  // Why parts of a version could not be used, one sentence per cause. Shared by
  // the restore path, by `bfs verify` and by `bfs recovery`, which reach the same
  // states and must not describe them in different words.
  /** %s = comma-separated provider ids */
  loss_on_damaged: string;
  /** %s = comma-separated provider ids */
  loss_on_missing: string;
  /** %s = comma-separated provider ids */
  loss_on_unreachable: string;
  /** %s = comma-separated provider ids */
  loss_on_adapter_missing: string;
  /** %s = comma-separated provider ids */
  loss_on_not_configured: string;
  /** %s = comma-separated provider ids */
  loss_on_foreign_part: string;
  // The migration form of `bfs repair` that the warning after a degraded restore
  // hands to the operator. The command and its flags are the same in both
  // languages; only the placeholders standing for the operator's own values are
  // translated.
  loss_repair_form: string;
  /** %s = comma-separated provider ids */
  loss_on_read_failed: string;
  /** %s = comma-separated provider ids */
  loss_on_header_mismatch: string;
  pull_blob_size_unreadable: string;
  pull_salt_missing: string;
  /** %s = provider name */
  pull_provider_not_found_skip: string;
  /** %s = provider name */
  pull_shard_hash_mismatch_skip: string;
  pull_degraded_repair: string;
  /** %s = required provider count (N+K), %s = given count */
  scheme_provider_count_mismatch: string;
  pull_cancelled: string;
  pull_blob_hash_mismatch: string;
  pull_no_config: string;
  no_versions_available: string;
  /** %s = version number */
  version_not_found: string;
  /** %s = provider name */
  provider_not_found_in_config: string;
  /** %s = storage name, %s = the reasons, joined */
  provider_remove_refused: string;
  provider_remove_reason_pool: string;
  /** %s = the version number */
  provider_remove_reason_version: string;
  /** %s = the version numbers, comma-separated */
  provider_remove_reason_versions: string;
  /** %s = number of storages left after the removal */
  provider_remove_pool_below_minimum: string;
  vault_encoding_rs: string;
  vault_uploading_shards: string;
  /** %s = i+1 (1-based), %s = N+K total */
  vault_upload_shard_progress: string;
  /** %s = shard index (1-based), %s = total (N+K), %s = error detail */
  vault_upload_shard_failed: string;
  vault_no_cached_blob_pull: string;
  /** %s = working_version, %s = targetVersion */
  vault_pull_overwrite_confirm: string;
  /** %s = working_version, %s = targetVersion */
  pull_overwrite_no_operator: string;
  /** %s = targetVersion - files on disk, no version restored in the directory */
  vault_pull_overwrite_confirm_files: string;
  /** %s = targetVersion - files on disk, no version restored in the directory */
  pull_overwrite_files_no_operator: string;
  vault_unpacking_files: string;
  /** %s = count, %s = file list */
  vault_pull_write_error_confirm: string;
  vault_degraded_provider_unreachable: string;
  vault_degraded_file_missing: string;
  vault_degraded_adapter_missing: string;
  vault_degraded_corrupt: string;
  vault_degraded_foreign_part: string;
  /** %s = comma-separated provider names recorded in the backup, %s = loss_repair_form */
  vault_degraded_provider_not_configured: string;

  // --- recovery operations (vault layer) ----------------------------------
  recovery_ask_version_password: string;
  /** %s = version being restored; unlike recovery, a blank answer ends the command */
  pull_ask_version_password: string;
  recovery_pool_password_failed: string;
  recovery_wrong_password_retry: string;
  recovery_decrypt_skip: string;
  recovery_ask_transport_password: string;

  // --- bootstrap operations ------------------------------------------------
  bootstrap_ask_password: string;
  bootstrap_wrong_password_retry: string;
  bootstrap_copy_integrity_failed: string;
  bootstrap_copy_integrity_failed_no_password: string;
  bootstrap_single_provider_warn: string;

  // --- provider: ftp ------------------------------------------------------
  ftp_host_prompt: string;
  ftp_port_prompt: string;
  ftp_user_prompt: string;
  ftp_password_prompt: string;
  ftp_path_prompt: string;
  ftp_secure_prompt: string;
  provider_add_ftp_ci_not_supported: string;

  // --- provider help (bfs provider -h) -------------------------------------
  // Frame strings (BFS-internal, used by provider-help.ts)
  provider_help_available_header: string;
  provider_help_usage_label: string;
  provider_help_options_label: string;
  provider_help_example_label: string;
  /** %s = install command (e.g. "npm install -g foo") */
  provider_help_install_hint: string;

  // Built-in local provider - description + flag descriptions
  local_help_description: string;
  local_help_flag_path_desc: string;
  local_help_flag_config_file_desc: string;

  // Built-in ftp provider - description + flag descriptions
  ftp_help_description: string;
  ftp_help_flag_host_desc: string;
  ftp_help_flag_port_desc: string;
  ftp_help_flag_user_desc: string;
  ftp_help_flag_password_desc: string;
  ftp_help_flag_path_desc: string;
  ftp_help_flag_secure_desc: string;
  ftp_help_flag_cert_fingerprint_desc: string;
  ftp_help_flag_accept_new_cert_desc: string;
  ftp_help_flag_config_file_desc: string;

  // --- Provider configuration errors ---------------------------------------
  ftp_host_required: string;
  ftp_path_required: string;
  ftp_path_must_be_absolute: string;
  local_config_path_missing: string;

  // --- Adapter preflight (missing / version mismatch) ----------------------
  adapter_preflight_missing_header: string;
  adapter_preflight_install_label: string;
  adapter_preflight_retry_hint: string;
  /** %s = type */
  adapter_preflight_builtin_broken_one: string;
  /** %s = quoted, comma-joined types */
  adapter_preflight_builtin_broken_many: string;
  /** %s = type, %s = packageSpec, %s = packageSpec */
  adapter_preflight_external_install_hint: string;
  /** %s = type, %s = recorded, %s = installed, %s = recorded */
  adapter_version_mismatch_strong: string;
  /** %s = type, %s = recorded, %s = installed */
  adapter_version_mismatch_soft: string;

  // --- Generic provider errors (CLI side) ----------------------------------
  /** %s = type */
  provider_type_unknown: string;
  /** %s = err.message */
  provider_add_configure_failed: string;
  /** %s = errors joined */
  provider_add_validate_failed: string;
  /** %s = err.message */
  provider_add_probe_failed: string;
  provider_add_probe_unsaved: string;

  // --- Recovery (consensus + final) ----------------------------------------
  /** %s = version */
  recovery_consensus_vault_id_mismatch: string;
  /** %s = version */
  recovery_consensus_filename_mismatch: string;
  /** %s = version, %s = mismatched fields */
  recovery_consensus_failed: string;
  /** %s = version, %s = comma-separated provider ids that could not supply the map */
  recovery_map_from_sibling: string;
  /** %s = version, %s = configured storage name */
  recovery_kdf_salt_mismatch: string;
  recovery_no_manifests: string;
  /** %s = version */
  recovery_manifest_unreadable: string;
  /** %s = backup name read from .bfs/config.json */
  recovery_vault_exists: string;
  /** %s = why .bfs/config.json could not be read (errno code or message) */
  recovery_vault_check_failed: string;

  // --- Provider runtime errors (FTP + LocalFS shared shape) ----------------
  /** %s = path */
  provider_short_shard: string;
  /** %s = path, %s = err */
  provider_stat_failed: string;
  /** %s = path, %s = err */
  provider_header_read_failed: string;
  /** %s = value */
  provider_download_header_invalid_max_bytes: string;
  /** %s = provider type, %s = missing method, %s = provider API version */
  provider_adapter_incompatible: string;
  /** %s = path */
  verify_shard_not_found: string;
  /** %s = field, %s = expected, %s = actual */
  verify_shard_mismatch: string;
  /** %s = provider id, %s = path */
  verify_shard_auth_failed: string;
  /** %s = path, %s = detail */
  verify_shard_corrupted: string;
  /** %s = provider id, %s = path */
  verify_shard_unverifiable: string;

  // --- FTP - runtime errors ------------------------------------------------
  /** %s = host, %s = port, %s = err */
  ftp_operation_failed: string;
  /** %s = label, %s = attempt, %s = max, %s = sent, %s = reported */
  ftp_size_mismatch_attempt: string;
  /** %s = label, %s = max, %s = sent, %s = reported, %s = diff */
  ftp_size_mismatch_final: string;
  /** %s = host:port */
  ftp_insecure_warning: string;
  ftp_control_chars: string;
  /** %s = host[:port], %s = path */
  ftp_recovery_confirm_host: string;
  /** %s = host[:port], %s = path */
  ftp_recovery_target: string;
  /** %s = host[:port] */
  ftp_recovery_password: string;
  /** %s = host[:port] */
  ftp_recovery_declined: string;
  /** %s = host[:port] */
  ftp_recovery_no_operator: string;

  // --- FTP - configureFromFlags + validateConfig ---------------------------
  ftp_config_port_invalid: string;
  ftp_inline_port_invalid: string;
  ftp_inline_secure_invalid: string;
  ftp_validate_host_required: string;
  ftp_validate_port_invalid: string;
  ftp_validate_path_required: string;
  ftp_validate_path_absolute: string;
  /** %s = host, %s = port, %s = user, %s = path, %s = secure */
  ftp_describe_config: string;
  /** %s = base describeConfig line, %s = cert fingerprint, %s = cert kind */
  ftp_describe_cert: string;
  /** %s = base describeConfig line, %s = cert fingerprint (kind unknown) */
  ftp_describe_cert_nokind: string;
  ftp_cert_kind_self_signed: string;
  ftp_cert_kind_ca: string;
  /** %s = host:port, %s = expected pin, %s = presented fingerprint */
  ftp_cert_pin_mismatch: string;
  /** %s = host:port, %s = presented fingerprint */
  ftp_cert_untrusted: string;
  /** %s = host:port */
  ftp_cert_trust_conflict: string;
  /** %s = host:port, %s = cert kind, %s = presented fingerprint */
  ftp_cert_confirm: string;
  /** %s = host:port */
  ftp_cert_declined: string;
  ftp_cert_fingerprint_invalid: string;
  ftp_cert_pin_requires_secure: string;
  /** %s = host:port */
  ftp_tls_not_established: string;
  /** %s = host:port, %s = certificate kind, %s = fingerprint */
  ftp_cert_trust_menu: string;
  trust_choice_accept: string;
  trust_choice_back: string;
  trust_choice_cancel: string;
  configure_reenter_notice: string;
  configure_restarts_exhausted: string;
  configure_restarts_exhausted_edit: string;
  /** %s = host:port, %s = fingerprint being removed */
  ftp_edit_pin_dropped: string;
  /** %s = host:port */
  ftp_edit_connecting: string;
  /** %s = host:port */
  ftp_edit_offline_menu: string;
  ftp_edit_offline_paste: string;
  ftp_edit_paste_prompt: string;
  ftp_edit_fingerprint_invalid: string;
  ftp_edit_offline_no_pin: string;
  ftp_edit_no_pin_warn: string;
  ftp_edit_offline_exit: string;
  ftp_edit_cancelled: string;

  // --- FTP - probeConnection -----------------------------------------------
  ftp_probe_incomplete: string;
  /** %s = err */
  ftp_probe_step_ensure_dir: string;
  /** %s = err */
  ftp_probe_step_upload: string;
  /** %s = err */
  ftp_probe_step_download: string;
  ftp_probe_step_compare_remote: string;
  /** %s = err */
  ftp_probe_step_cleanup: string;

  // --- provider: ssh ------------------------------------------------------
  ssh_host_prompt: string;
  ssh_port_prompt: string;
  ssh_user_prompt: string;
  ssh_auth_method_prompt: string;
  ssh_auth_password: string;
  ssh_auth_key: string;
  ssh_password_prompt: string;
  ssh_private_key_prompt: string;
  ssh_passphrase_prompt: string;
  ssh_path_prompt: string;
  ssh_host_key_confirm: string;
  /** %s = user@host:port, %s = fingerprint */
  ssh_host_key_trust_menu: string;
  ssh_host_key_declined: string;
  /** %s = user@host:port */
  ssh_host_key_revoked: string;
  /** %s = user@host:port, %s = expected pin, %s = presented fingerprint */
  ssh_host_key_mismatch: string;
  /** %s = host:port */
  ssh_host_key_trust_conflict: string;
  /** %s = user@host:port */
  ssh_host_key_tofu_refused: string;
  /** %s = user@host:port */
  ssh_edit_connecting: string;
  /** %s = host:port */
  ssh_edit_offline_menu: string;
  ssh_edit_offline_paste: string;
  ssh_edit_paste_prompt: string;
  ssh_edit_fingerprint_invalid: string;
  /** %s = key type, %s = fingerprint */
  ssh_edit_offline_known_hosts_entry: string;
  /** %s = key type, %s = fingerprint */
  ssh_edit_offline_known_hosts_entry_recommended: string;
  ssh_edit_offline_no_pin: string;
  ssh_edit_no_pin_warn: string;
  ssh_edit_offline_exit: string;
  ssh_edit_cancelled: string;
  ssh_help_description: string;
  ssh_help_flag_host_desc: string;
  ssh_help_flag_port_desc: string;
  ssh_help_flag_user_desc: string;
  ssh_help_flag_password_desc: string;
  ssh_help_flag_private_key_desc: string;
  ssh_help_flag_passphrase_desc: string;
  ssh_help_flag_path_desc: string;
  ssh_help_flag_known_host_desc: string;
  ssh_help_flag_accept_new_host_key_desc: string;
  ssh_help_flag_config_file_desc: string;
  ssh_operation_failed: string;
  ssh_size_mismatch: string;
  /** %s = part filename, %s = the server's own error text */
  ssh_write_failure_hint: string;
  ssh_control_chars: string;
  ssh_key_unreadable: string;
  ssh_recovery_confirm_host: string;
  ssh_recovery_target: string;
  ssh_recovery_password: string;
  ssh_recovery_passphrase: string;
  ssh_recovery_declined: string;
  /** %s = user@host:port */
  ssh_recovery_no_operator: string;
  ssh_recovery_no_secret_noninteractive: string;
  ssh_recovery_unpinned: string;
  ssh_config_port_invalid: string;
  ssh_inline_port_invalid: string;
  ssh_host_required: string;
  ssh_path_required: string;
  ssh_path_must_be_absolute: string;
  ssh_auth_conflict: string;
  ssh_auth_missing: string;
  ssh_accept_new_offline: string;
  /** %s = user@host:port */
  ssh_stored_opt_in_unpinned: string;
  /** %s = user@host:port, %s = presented fingerprint */
  ssh_stored_opt_in_confirm: string;
  /** %s = host:port */
  ftp_stored_opt_in_unpinned: string;
  /** %s = host:port, %s = presented fingerprint */
  ftp_stored_opt_in_confirm: string;
  ftp_accept_new_offline: string;
  ftp_accept_new_requires_secure: string;
  ssh_validate_host_required: string;
  ssh_validate_port_invalid: string;
  ssh_validate_path_required: string;
  ssh_validate_path_absolute: string;
  ssh_validate_auth_required: string;
  ssh_validate_auth_conflict: string;
  ssh_describe_config: string;
  ssh_probe_incomplete: string;
  ssh_probe_step_ensure_dir: string;
  ssh_probe_step_upload: string;
  ssh_probe_step_download: string;
  ssh_probe_step_compare_remote: string;
  ssh_probe_step_cleanup: string;

  // --- LocalFS - runtime errors --------------------------------------------
  /** %s = path, %s = err */
  local_list_failed: string;
  /** %s = path, %s = err */
  local_list_vaults_failed: string;
  /** %s = path, %s = err */
  local_update_header_failed: string;
  /** %s = path, %s = err */
  local_read_shard_failed: string;

  // --- LocalFS - validateConfig + describeConfig ---------------------------
  local_validate_path_required: string;
  /** %s = path */
  local_describe_config: string;

  // --- LocalFS - probeConnection -------------------------------------------
  local_probe_incomplete: string;
  /** %s = err */
  local_probe_step_mkdir: string;
  /** %s = err */
  local_probe_step_write: string;
  /** %s = err */
  local_probe_step_read: string;
  local_probe_step_compare_local: string;
  /** %s = err */
  local_probe_step_cleanup: string;

  // --- repair (spec parsing) -------------------------------------------------
  repair_spec_odd_args: string;
  /** %s = provider id */
  repair_unknown_provider: string;
  /** %s = provider id */
  repair_duplicate_provider_in_args: string;
  /** %s = params string */
  repair_spec_invalid_params: string;
  /** %s = provider/storage name */
  /** %s = provider_id */
  heal_shard_corrupt_skip: string;
  heal_locationmap_update_failed: string;
  heal_relocate_unreachable: string;
  /** %s = target storage name, %s = the storage's own reason */
  heal_rebuild_target_unusable: string;
  /** %s = part filename, %s = target storage name, %s = the storage's own reason */
  heal_rebuild_step_write: string;
  /** %s = part filename, %s = target storage name, %s = what read back differently */
  heal_rebuild_step_verify: string;
  /** %s = bytes stored, %s = bytes expected */
  heal_rebuild_size_detail: string;
  /** %s = parts needed (N), %s = parts obtained */
  heal_rebuild_step_parts: string;
  /** %s = sibling storage name, %s = the storage's own reason */
  heal_rebuild_sibling_unreachable: string;
  /** %s = versions rebuilt, %s = versions failed, %s = versions not attempted (lists or "none") */
  heal_rebuild_incomplete: string;
  /** %s = version number, %s = the failure (step, storage, reason) */
  heal_rebuild_version_failed: string;
  heal_rebuild_retry_hint: string;
  /** %s = part filename, %s = target storage name, %s = the storage's own words */
  heal_rebuild_unverifiable: string;
  heal_rebuild_list_none: string;

  // --- repair (command) ------------------------------------------------------
  cmd_repair_desc: string;
  repair_opt_version: string;
  repair_opt_password: string;
  repair_opt_password_file: string;
  push_opt_password_file: string;
  pull_opt_password_file: string;
  recovery_opt_password_file: string;
  provider_remove_opt_password_file: string;
  /** %s = password file path */
  password_file_unreadable: string;
  /** %s = password file path */
  password_file_empty: string;
  repair_opt_ci: string;
  repair_opt_rebuild: string;
  /** Multi-line syntax + examples block appended to `bfs repair --help`. */
  repair_help_syntax: string;
  repair_opt_force_unverified: string;
  repair_no_versions: string;
  /** %s = version */
  repair_foreign_shard_detected: string;
  /** %s = storage name (provider id) */
  vault_collision_detected: string;
  /** %s = storage name (provider id); for a directory that already holds a configuration (push / provider add) - names the collision, no advice */
  vault_collision_detected_configured: string;
  /** %s = version */
  repair_wrong_version_shard: string;
  /** %s = version */
  repair_force_unverified_warn: string;
  /** %s = version */
  repair_force_unreadable_warn: string;
  /** %s = version */
  repair_ask_vault_password: string;
  /** %s = version */
  repair_wrong_vault_password_retry: string;
  /** %s = version */
  repair_pool_password_failed: string;
  /** %s = version */
  repair_password_required_ci: string;
  /** %s = version */
  repair_password_exhausted: string;
  /** %s = errors */
  repair_edit_invalid_config: string;
  /** %s = provider names */
  repair_success: string;
  repair_opt_restore_headers: string;
  repair_restore_headers_success: string;
  repair_restore_headers_no_pairs: string;
  repair_restore_headers_rebuild_conflict: string;
  /** %s = failed provider names */
  repair_partial: string;
}

const translations: Record<string, Strings> = { en, pl };

let currentLang = 'en';

/**
 * Lists the languages the interface is available in, as language tags.
 * Derived from the translations themselves, so adding one stays a single edit
 * and no caller can hold a list that drifts from what is actually shipped.
 *
 * @returns the available language tags, e.g. ['en', 'pl']
 */
export function availableLangs(): string[] {
  return Object.keys(translations);
}

/**
 * True when the interface is actually available in the given language.
 * Callers that ask the operator for a language use this to turn a mistake away
 * while it can still be corrected; setLang() itself stays lenient, because a
 * renderer must always render something.
 *
 * @param lang - language tag to check
 * @returns whether the language is one of availableLangs()
 */
export function isKnownLang(lang: string): boolean {
  return Object.hasOwn(translations, lang);
}

/**
 * Sets the active language for all subsequent t() calls.
 * Falls back to 'en' if the language is not available.
 * @param lang - BCP 47 language tag (e.g. 'en', 'pl')
 */
export function setLang(lang: string): void {
  // Same question isKnownLang asks, so the two can never disagree. Indexing the
  // map directly would accept anything inherited from Object.prototype -
  // 'constructor', 'toString' - as a language, and every lookup afterwards would
  // return undefined instead of a string.
  if (isKnownLang(lang)) {
    currentLang = lang;
  } else {
    currentLang = 'en';
  }
}

/** Returns the currently active language tag. */
export function getLang(): string {
  return currentLang;
}

/**
 * Returns the translation for the given key in the active language.
 * @param key - Key from the Strings interface
 */
export function t(key: keyof Strings): string {
  return (translations[currentLang] ?? translations.en)[key];
}

/**
 * Returns the translation for the given key in an explicit language.
 * Used by built-in provider factories which read `factory.lang` (set by
 * BFS via `providerRegistry.setLang()`) instead of relying on the global
 * `currentLang`. Falls back to English when the requested lang is unknown.
 *
 * @param lang - BCP 47 language tag (e.g. 'en', 'pl')
 * @param key  - Key from the Strings interface
 */
export function tFor(lang: string, key: keyof Strings): string {
  return (translations[lang] ?? translations.en)[key];
}

/**
 * Returns a translated string with %s placeholders replaced by the given args.
 * @param key  - Key from the Strings interface
 * @param args - Values to substitute for each %s in order
 */
export function fmt(key: keyof Strings, ...args: string[]): string {
  let s = t(key);
  for (const arg of args) {
    s = s.replace('%s', arg);
  }
  return s;
}

/**
 * Returns a translated string with %s placeholders, in an explicit language.
 * Used by built-in provider adapters which read `factory.lang` / `io.lang`
 * instead of relying on the global `currentLang`.
 *
 * @param lang - BCP 47 language tag (e.g. 'en', 'pl')
 * @param key  - Key from the Strings interface
 * @param args - Values to substitute for each %s in order
 */
export function fmtFor(lang: string, key: keyof Strings, ...args: string[]): string {
  let s = tFor(lang, key);
  for (const arg of args) {
    s = s.replace('%s', arg);
  }
  return s;
}
