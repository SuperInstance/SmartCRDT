Lets an agent describe a user interface as data, which a React 19 renderer then draws.

## Rocks

- The tests never render anything: `react` is not a dependency, and the renderer and its hooks have not been run.

## Worth keeping

- The component catalogue and the checks on untrusted descriptions pass.

## To resume

- Add `react` and `react-dom`, then a test that renders one of each component. Most type errors are missing React types and go away with them.
