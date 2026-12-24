# privacy-vm

<!-- Written by scripts/experimental/chart.mjs. Change notes/privacy-vm.md instead. -->

A sandbox that was meant to run untrusted WebAssembly cartridges under limits. Part of `@lsi/privacy`, which is otherwise required.

## Rocks

- **Code signing fails open.** With signing switched on, a module without a signature is still accepted.
- **It has never run a module.** The bridge does not load the bytes that it is given and answers `No WebAssembly module loaded`.

## Why tests fail

- The failures are those two, and errors that carry another code than the one documented.

## Worth keeping

- The resource limits and the state machine are tested by themselves.

## To resume

- Refuse what is not signed, before making it run anything.

## Measured

On 2026-12-24 at `0a70394-dirty` with Node v22.24.0. [All of it](../results/privacy-vm.json).

| | |
|---|---|
| Where | [`packages/privacy/src/vm`](../../../packages/privacy/src/vm) |
| Size | 5,815 lines in 10 files, and 4 test files |
| Tests | 170 passed, 12 failed |
| Type errors | 0 |

### What the 12 failing tests said

| Times | Message | For example |
|---:|---|---|
| 6 | `AssertionError: expected false to be true // Object.is equality` | CartridgeVMBridge > execute_method > should execute a cartridge method successfully<br>`packages/privacy/src/vm/vm-integration.test.ts:221:30` |
| 2 | `Error: Init failed: No WebAssembly module loaded` | SandboxedCartridgeExecutor > initialize > should initialize a loaded cartridge<br>`packages/privacy/src/vm/SandboxedCartridgeExecutor.ts:333:17` |
| 1 | `Error: promise resolved "{ id: 'test-…@….…', …(…) }" instead of rejecting` | CartridgeVMBridge > load_cartridge > should verify code signature when enabled<br>`packages/privacy/src/vm/vm-integration.test.ts:194:27` |
| 1 | `AssertionError: expected 'INVALID_STATE' to be 'FUNCTION_NOT_FOUND' // Object.is equality` | CartridgeVMBridge > execute_method > should return error for non-existent method<br>`packages/privacy/src/vm/vm-integration.test.ts:246:34` |
| 1 | `AssertionError: expected … to be greater than …` | CartridgeVMBridge > execute_method > should track execution statistics<br>`packages/privacy/src/vm/vm-integration.test.ts:259:44` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | SandboxedCartridgeExecutor > execute > should track execution statistics<br>`packages/privacy/src/vm/vm-integration.test.ts:552:38` |
