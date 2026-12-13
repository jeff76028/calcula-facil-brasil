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

- Keep homepage editorial highlights in a dedicated ordered selector so changing homepage priorities does not reorder the registry, categories, recent tools or footer links.

- Keep Brazilian tax tables and legal caps in dedicated data modules (such as `src/lib/taxTables2026.ts`) separate from payroll calculation logic (`src/lib/salarioLiquido.ts`) so annual statutory updates do not require rewriting calculation code.
- Keep simple-interest calculations, input validation, and time conversion in a browser-safe pure module separate from the form and registry content so commercial-period conversions can be tested without UI dependencies.
- Keep savings-goal formulas and monthly schedules in a browser-safe pure module, separate from the live form and presentation, so deposit timing and zero-rate cases are independently testable; round money only for display to preserve the target calculation.
- Normalize savings-goal term and rate units in the pure calculation module; convert effective annual rates geometrically and keep contributions and schedules monthly so independent unit choices produce equivalent projections.
