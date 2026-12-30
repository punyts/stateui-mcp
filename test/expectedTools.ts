/**
 * The tools the server registers, in the order of the design's table (`stateui-owner-tree-and-tools.md`): build time,
 * the owner's data, run time. The design's 35 names: 33 at the owner-tree release, 34 with `ui_patterns_search`
 * (search epic 2, story S2.5), 35 with `ui_pattern_write` (owner-tree epic 3, story O3.9, shipped with search epic 2),
 * 36 with `ui_guide` (K1.1 of the guide-tool epic), which is neither build time nor run time, 37 with
 * `ui_effect_answer` (L3.6 of logic epic 3), 38 with `ui_assets_write` (an app's own assets, once its own icons), and 44 with the library
 * parts (`statenet-library.md`): `ui_reference_write`, `ui_lens_write`, `ui_lens_apply`, `ui_version`,
 * `ui_parts_search` and `ui_model_records`, then `ui_bundle_write` (`library-bundles.md`) and `ui_prompt_write` (a
 * prompt part, `stateui-hard-ip-gaps.md` G6)
 */
export const EXPECTED_TOOLS: readonly string[] = Object.freeze([
    // The guide
    'ui_guide',
    // Build time: catalog
    'ui_components_search',
    'ui_component_get',
    'ui_assets_search',
    'ui_tokens_list',
    'ui_patterns_search',
    // Build time: any part
    'ui_list',
    'ui_get',
    'ui_rename',
    'ui_delete',
    'ui_validate',
    // Build time: apps and screens
    'ui_app_create',
    'ui_app_configure',
    'ui_screen_create',
    'ui_nodes_write',
    'ui_locale_write',
    'ui_assets_write',
    // Build time: themes, logic, models, composed components
    'ui_theme_create',
    'ui_theme_write',
    'ui_logic_write',
    'ui_model_write',
    'ui_reference_write',
    'ui_lens_write',
    'ui_bundle_write',
    'ui_prompt_write',
    'ui_lens_apply',
    'ui_version',
    'ui_parts_search',
    'ui_model_records',
    'ui_composed_write',
    'ui_pattern_write',
    // The owner's data
    'ui_data_write',
    'ui_data_query',
    // Run time
    'ui_state_get',
    'ui_state_set',
    'ui_state_reset',
    'ui_preview',
    'ui_screenshot',
    'ui_interact',
    'ui_command',
    'ui_events_read',
    'ui_call_answer',
    'ui_effect_answer',
    'ui_logic_trace',
    'ui_tree'
]);
