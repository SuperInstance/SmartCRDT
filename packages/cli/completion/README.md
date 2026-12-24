# Shell completion for `aequor`

Completes commands, subcommands, options and file names.

| Shell | Script |
| --- | --- |
| Bash | `bash/aequor.bash` |
| Zsh | `zsh/_aequor` |
| PowerShell | `powershell/aequor.ps1` |

`install.sh` recognizes Fish, but there is no script for it yet.

## Installation

### Quick Install

```sh
./install.sh            # the shell in $SHELL
./install.sh bash       # or zsh, or all
./install.sh uninstall
```

`bash-system` and `zsh-system` install for every user, and need `sudo`.

### Manual Installation

- **Bash**: `source /path/to/completion/bash/aequor.bash` in `~/.bashrc`.
- **Zsh**: put `zsh/_aequor` in a directory of your `fpath`, before `compinit` runs in `~/.zshrc`.
- **PowerShell**: `. /path/to/completion/powershell/aequor.ps1` in the file that `$PROFILE` names.

Then open a new shell.

## Usage

Press TAB after `aequor`, a command, or `--`:

```sh
aequor ca<TAB>        # cache, cartridge
aequor cache <TAB>    # its subcommands
```

## Troubleshooting

- **Nothing happens in Bash**: `complete -p aequor` should name `_aequor_completion`. If it does not,
  the script was not sourced.
- **Zsh shows old completions**: delete `~/.zcompdump*` and open a new shell.
- **PowerShell refuses to run the script**: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

When you add a command to the CLI, add it to all three scripts:
`src/help/Completion.test.ts` checks that they agree on the core commands.
