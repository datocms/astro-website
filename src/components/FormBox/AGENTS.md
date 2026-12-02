# AGENTS.md: the form box

The fields of a form sit in a FormBox (`src/components/FormBox`, Astro and React): a box with a 1px line in `--text-soft` and the medium radius, one row for each line of fields, the same line between the rows and between the cells of a row (a row is a stack below 768). The contact forms and the docs forms (Clone and Deploy buttons) use it; a React island takes `FormFieldReactComponent` and the control classes of `src/components/FormField/ReactComponent.tsx`.

The look of a field (rest, focus, error) is in `DESIGN.md`, "Inputs / Fields".
