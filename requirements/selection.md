# Component Selection

Pick a component by situation or intent, not by name. These rules cover only shipped components and hold in every theme, because behavior never changes between themes (BEH-06). Each row is one rule. Contracts stay the source of truth; read the contract before you build.

## By Situation

Numbers appear only where a contract or requirement already sets them.

| Situation                                   | Use                                           | Source            |
| ------------------------------------------- | --------------------------------------------- | ----------------- |
| An action waits on a result                 | Button or Button Icon, `loading`              | BEH-01            |
| Content or a region waits to load           | Spinner, `label`                              | Spinner contract  |
| Grid needs 1 to 4 equal or weighted columns | Grid, `columns`                               | Grid contract     |
| Grid needs more than 4 columns              | No clear match: closest are Grid and Flex     | Grid contract     |
| A menu needs one submenu level              | Dropdown, item `submenu`                      | Dropdown contract |
| A menu needs two or more submenu levels     | No clear match: closest are Dropdown and Tabs | Dropdown contract |

## By Intent

| Intent                                     | Component          | Variant                               | Key prop                             |
| ------------------------------------------ | ------------------ | ------------------------------------- | ------------------------------------ |
| Main action in an area, only one per area  | Button             | `primary`                             | `variant`                            |
| Goes to a page and looks like a button     | Button             | `primary`                             | `href`                               |
| Alternative or Cancel action               | Button             | `secondary`                           | `variant`                            |
| Low-emphasis action in a toolbar or row    | Button             | `ghost`                               | `variant`                            |
| Destructive action, no confirmation        | Button             | `danger`                              | `variant`                            |
| Destructive action that needs confirmation | Dialog             | `confirm`                             | `footer` (holds the `danger` Button) |
| Action shown as an icon only               | Button Icon        | none                                  | `label`                              |
| Several actions from one trigger           | Dropdown           | `button` or `icon`                    | `items`                              |
| Focused task that blocks the page          | Dialog             | `default`                             | `title`                              |
| Longer task or details beside the page     | Drawer             | none                                  | `side`, `title`                      |
| Toggle a setting that applies at once      | Switch             | `labelPosition` as needed             | `label`                              |
| A choice that must be on before submit     | Checkbox           | none                                  | `required`                           |
| Pick any number of options                 | Checkbox Group     | `orientation`                         | `legend`                             |
| Pick one option in a form, all visible     | Radio Group        | `orientation`                         | `legend`                             |
| Pick any number of short options, as pills | Checkbox Group     | `appearance`                          | `legend`                             |
| Pick one short option, shown as pills      | Radio Group        | `appearance`                          | `legend`                             |
| Pick 1 of 2–5 short options, applied now   | Segmented Control  | `size`                                | `items`                              |
| Pick one option from a long list           | Select             | none                                  | `label`                              |
| Find one option by typing                  | Combobox           | none                                  | `options`                            |
| Suggest text as someone types              | Combobox           | none                                  | `allowsCustomValue`                  |
| Short free text                            | Input              | none                                  | `label`                              |
| Simple search                              | Input              | none                                  | `type`, `startIcon`, `endElement`    |
| Show a password on request                 | Input              | none                                  | `endElement`                         |
| Multi-line free text                       | Textarea           | none                                  | `label`                              |
| Fields submitted together                  | Form               | none                                  | `actions`                            |
| Related content not submitted              | Card               | `orientation`                         | `title`                              |
| Sections of one page, one shown at a time  | Tabs               | `indicator`                           | `items`                              |
| Go to another page or destination          | Link               | none                                  | `href`                               |
| Brand and main links at the top of a page  | Header             | `brandPosition`                       | `brand`                              |
| Show where a page sits in the hierarchy    | Breadcrumb         | `chevron`, `slash`                    | `items`                              |
| Repeated entries, such as items in a log   | List               | none                                  | `items`                              |
| Short extra text on hover or focus         | Tooltip            | `placement`                           | `content`                            |
| Text that must stay visible                | Field `hint` prop  | none                                  | `hint`                               |
| A field error                              | Field `error` prop | none                                  | `error`                              |
| Status message that stays on the page      | Callout            | `info`, `success`, `warning`, `error` | `variant`                            |
| Brief status that floats over the page     | Toast              | `info`, `success`, `warning`, `error` | `variant`                            |
| Content is loading                         | Spinner            | `size`                                | `label`                              |
| A person or entity                         | Avatar             | `size`                                | `name`                               |
| A group of people                          | AvatarGroup        | none                                  | `avatars`                            |
| A category or note, not a status           | Badge              | `neutral`, `accent`, `outline`        | `variant`                            |
| The status of one item                     | Status Indicator   | `info`, `success`, `warning`, `error` | `variant`                            |
| A decorative symbol                        | Icon               | `size`                                | `icon`                               |
| A symbol with meaning, not an action       | Icon               | `size`                                | `label`                              |
| Items in a row or column                   | Flex               | `direction`                           | `gap`                                |
| Items in responsive columns                | Grid               | none                                  | `columns`                            |

## Tie-Breaker

When two components fit, use the lighter one.

| Both fit                                | Use           | Why                                       |
| --------------------------------------- | ------------- | ----------------------------------------- |
| Tooltip or Dialog                       | Tooltip       | Does not block the page                   |
| Button or Link, to go somewhere         | Link          | A button look takes Button `href`         |
| Callout or Dialog                       | Callout       | Does not block the page                   |
| Callout or Toast                        | Callout       | Stays beside what it describes            |
| Dialog or Drawer                        | Dialog        | Smaller and centered, for a short task    |
| Button `loading` or Spinner             | `loading`     | Keeps the action and label in place       |
| Field `error` or Callout, for one field | Field `error` | Sits next to the field                    |
| Field `hint` or Tooltip                 | `hint`        | Always visible, no interaction            |
| Card or Form                            | Card          | Use Form only when fields submit together |
| Select or Dropdown, to set a value      | Select        | Native, with label and error              |
| Switch or Checkbox, in a form           | Checkbox      | Supports `required`                       |
| Segmented Control or Radio Group        | Radio Group   | Long labels wrap, and it suits forms      |
| Segmented Control or Tabs, shows panels | Tabs          | Links each option to its panel            |
| Input or Textarea                       | Input         | Single line by default                    |
| Button or Button Icon                   | Button        | Visible text label                        |
| Flex or Grid                            | Flex          | One axis, fewer rules                     |

## No Stacking

One attention-grabbing component per area. Never on neighbouring elements.

| Rule                             | Detail                                                               |
| -------------------------------- | -------------------------------------------------------------------- |
| One `primary` Button per area    | Other actions use `secondary` or `ghost`                             |
| Never `primary` next to `danger` | A confirm Dialog pairs `danger` with its built-in `secondary` Cancel |
| One Dialog or Drawer at a time   | A Tooltip inside one, or a confirm Dialog over a Drawer (BEH-05)     |
| One ToastRegion per app          | Toasts stack inside it                                               |
| One Callout per area             | Combine related messages into one Callout                            |
| One open Tooltip at a time       | Do not set `open` on neighbouring Tooltips                           |

## No Clear Match

If no row fits, say so and name the 2 closest components. Do not force one, and do not add a prop or variant to make one fit. See Open Questions for known gaps.

## Spot a Fit in a Codebase

| Signal                                                           | Use               |
| ---------------------------------------------------------------- | ----------------- |
| `<div onClick>` or `<a>` with no `href`                          | Button            |
| `<a href>`, or a button that only changes the page location      | Link              |
| `<button>` that holds only an `<svg>`                            | Button Icon       |
| Copy such as Delete, Remove, Discard                             | Button `danger`   |
| `window.confirm(`                                                | Dialog `confirm`  |
| `window.alert(`, `.modal`, raw `<dialog>`, a fixed overlay `div` | Dialog            |
| `.drawer`, `.offcanvas`, `.sheet`, a panel that slides in        | Drawer            |
| `.alert`, `.notice`, `.banner`, `role="status"` on a message box | Callout           |
| `.spinner`, `.loader`, an icon with a spin animation             | Spinner           |
| A kebab or "More" button that opens a list                       | Dropdown          |
| `role="menu"` or `.menu`                                         | Dropdown          |
| `title="…"` on an interactive element                            | Tooltip           |
| Raw `<input type="text">`, or a placeholder used as the label    | Input             |
| Raw `<textarea>`                                                 | Textarea          |
| Raw `<select>`                                                   | Select            |
| A lone `<input type="checkbox">`, copy such as "I agree"         | Checkbox          |
| Several checkboxes under one heading                             | Checkbox Group    |
| A site `<header>`, `.navbar`, `.topbar`                          | Header            |
| `<input type="radio">`                                           | Radio Group       |
| `.btn-group` of radios, one active                               | Segmented Control |
| `role="switch"`, `.toggle`, copy such as "Turn on"               | Switch            |
| `role="tablist"`, or buttons that show and hide panels           | Tabs              |
| `.card`, `.panel`, `.tile`                                       | Card              |
| `<form>` with Submit and Cancel buttons                          | Form              |
| `<img class="avatar">`, an initials circle                       | Avatar            |
| Inline `<svg>` beside text                                       | Icon              |
| A wrapper with `display: flex` and `gap`                         | Flex              |
| A wrapper with `grid-template-columns`                           | Grid              |

## Open Questions

1. Loading: Spinner covers waits of unknown length. Skeleton, progress, and wait-time thresholds (how long before a Spinner shows, and when to switch to progress) are still undecided.
2. Radio Group or Select: no option count is decided for when to switch.
3. Navigation: Link covers single links, Header the main links, and Breadcrumb page hierarchy. Side and nested navigation menus are still undecided.
4. Status feedback: Callout covers inline messages and Toast floating ones. A page-wide banner is still undecided.
5. Non-modal surface: Callout covers messages. Other non-modal surfaces are still undecided.
6. Combobox or Select: no option count is decided for when to add typing.
7. Chips: Badge is read-only. Choice chips are a look of Checkbox Group and Radio Group. Removable labels are still undecided.
8. Button contract says "limit high-emphasis buttons within a view"; this table says one `primary` per area. Should the contract match?
