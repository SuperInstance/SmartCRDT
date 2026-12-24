# vljepa-transfer

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-transfer.md instead. -->

Moves a trained model to other frameworks: Vue, Angular, Svelte, Flutter, SwiftUI.

## Rocks

- `TransferTrainer` replaces the caller's `onEpochEnd` with one that calls itself, until the stack is full.
- `ComponentConverter` is a placeholder.

## Why tests fail

- The Angular adapter misses signals, pipes and RxJS. Eleven names are exported twice.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-transfer.json).

| | |
|---|---|
| Where | [`packages/vljepa-transfer`](../../../packages/vljepa-transfer) |
| Size | 7,587 lines in 28 files, and 7 test files |
| Tests | 202 passed, 44 failed |
| Type errors | 41 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@angular/common` |

### What the 44 failing tests said

| Times | Message | For example |
|---:|---|---|
| 11 | `AssertionError: expected … to be greater than …` | AngularAdapter > Default Configuration > should parse Angular signals<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:81:38` |
| 3 | `AssertionError: expected 'bool' to be 'Bool' // Object.is equality` | FlutterAdapter > Type Mapping > should map boolean to Bool<br>`packages/vljepa-transfer/test/FlutterAdapter.test.ts:250:24` |
| 3 | `TypeError: props.map is not a function` | Transfer Learning Integration > React to Vue Workflow > should convert React state to Vue ref<br>`packages/vljepa-transfer/src/adapters/VueAdapter.ts:618:30` |
| 3 | `RangeError: Maximum call stack size exceeded` | Transfer Learning Integration > Transfer Training Integration > should fine-tune on specific components<br>`packages/vljepa-transfer/src/training/TransferTrainer.ts:256:9` |
| 2 | `AssertionError: expected '<Button ></Button>' to contain '<Button></Button>'` | AngularAdapter > Template Conversion > should convert self-closing tags<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:220:22` |
| 2 | `AssertionError: expected "vi.fn()" to be called at least once` | TransferTrainer > Training > should train model on dataset<br>`packages/vljepa-transfer/test/TransferTrainer.test.ts:124:36` |
| 2 | `AssertionError: expected [ 'reactivity' ] to include 'composition-api'` | VueAdapter > Default Configuration > should parse Vue SFC correctly<br>`packages/vljepa-transfer/test/VueAdapter.test.ts:45:36` |
| 1 | `AssertionError: expected '{{items.map(item => <Item ></Item>)}}' to contain '*ngFor'` | AngularAdapter > Template Conversion > should convert Array.map to *ngFor<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:226:22` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | AngularAdapter > Signals Support > should parse signal inputs<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:260:60` |
| 1 | `AssertionError: expected 'import { NgModule } from \'@angular/c…' to contain 'BrowserModule'` | AngularAdapter > Traditional Angular > should generate NgModule<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:310:22` |
| 1 | `AssertionError: expected [] to include 'rxjs'` | AngularAdapter > Feature Detection > should detect RxJS<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:358:36` |
| 1 | `AssertionError: expected [ 'structural-directives' ] to include 'async-pipe'` | AngularAdapter > Feature Detection > should detect async pipe<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:376:36` |
| 1 | `TypeError: adapter.mapComponentToFlutterWidget is not a function` | AngularAdapter > Component Mapping > should map React Button to mat-button<br>`packages/vljepa-transfer/test/AngularAdapter.test.ts:407:60` |
| 1 | `AssertionError: expected undefined to be defined` | ComponentMapping > ComponentMappingRegistry > should return undefined for non-existent mapping<br>`packages/vljepa-transfer/test/ComponentMapping.test.ts:45:23` |
| 1 | `AssertionError: expected 'class TestButtonWidget extends Statef…' to contain 'extends StatelessWidget'` | FlutterAdapter > Default Configuration > should generate Flutter widget<br>`packages/vljepa-transfer/test/FlutterAdapter.test.ts:101:34` |
| 1 | `AssertionError: expected '.test { color: red; }' to contain 'font-size: …px'` | FrameworkAdapter > BaseFrameworkAdapter > should generate style correctly<br>`packages/vljepa-transfer/test/FrameworkAdapter.test.ts:133:25` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | FrameworkAdapter > BaseFrameworkAdapter > should validate code correctly<br>`packages/vljepa-transfer/test/FrameworkAdapter.test.ts:148:56` |
| 1 | `AssertionError: expected 'interface ButtonProps {{ \n …' not to contain 'onClick'` | Transfer Learning Integration > React to Vue Workflow > should convert React component to Vue<br>`packages/vljepa-transfer/test/TransferIntegration.test.ts:50:36` |
| 1 | `AssertionError: expected '<script lang="ts">\n\n\n</script>' to contain 'export let'` | Transfer Learning Integration > React to Svelte Workflow > should convert React component to Svelte<br>`packages/vljepa-transfer/test/TransferIntegration.test.ts:182:33` |
| 1 | `AssertionError: expected '<script lang="ts">\n\n\n</script>' to contain 'let'` | Transfer Learning Integration > React to Svelte Workflow > should convert React state to reactive statements (v4)<br>`packages/vljepa-transfer/test/TransferIntegration.test.ts:205:22` |
| 1 | `ReferenceError: reactCode is not defined` | Transfer Learning Integration > End-to-End Conversion Workflow > should convert full React component to Vue<br>`packages/vljepa-transfer/test/TransferIntegration.test.ts:449:54` |
| 1 | `AssertionError: expected 'import \'package:flutter/material.dar…' to contain 'ElevatedButton'` | Transfer Learning Integration > End-to-End Conversion Workflow > should convert full React component to Flutter<br>`packages/vljepa-transfer/test/TransferIntegration.test.ts:507:34` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | TransferTrainer > Data Augmentation > should not augment data if disabled<br>`packages/vljepa-transfer/test/TransferTrainer.test.ts:193:32` |
| 1 | `AssertionError: expected "saveCheckpoint" to be called at least once` | TransferTrainer > Checkpointing > should save checkpoint at intervals<br>`packages/vljepa-transfer/test/TransferTrainer.test.ts:450:29` |
| 1 | `AssertionError: expected [] to include 'suspense'` | VueAdapter > Feature Detection > should detect Suspense<br>`packages/vljepa-transfer/test/VueAdapter.test.ts:380:36` |
