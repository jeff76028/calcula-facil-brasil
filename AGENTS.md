<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture Notes

- Keep Brazilian tax tables and legal caps in dedicated data modules (such as `src/lib/taxTables2026.ts`) separate from payroll calculation logic (`src/lib/salarioLiquido.ts`) so annual statutory updates do not require rewriting calculation code.
