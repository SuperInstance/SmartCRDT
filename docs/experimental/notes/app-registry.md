Stores application manifests, works out what they depend on, and distributes them.

## Rocks

- Component installation is simulated (`AppRegistry.ts`, `isInstalled = false; // Simulated check`). `@lsi/manager` has a real installer to call.

## Why tests fail

- The default configuration that is generated from a manifest comes out undefined.
