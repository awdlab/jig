`jig-planner-header` is the toolbar above a planner: a Today button, previous
and next buttons, the visible range as a title and a view switch. It holds no
state of its own and drives the planner it is given through the planner's
public API.

### Basic Usage

Pass the planner as `planner`, usually through a template reference.

{{ demo: Demo_Planner_Basic }}

### Choosing views

`views` sets the views offered in the switch. A single view hides the switch.
Use `iconPrevious` and `iconNext` to replace the arrow icons.

{{ demo: Demo_Planner_Views }}

### Your own header

The header is a convenience. To build your own, call `step(-1)`, `step(1)`,
`goToToday()` and `showView(view)` on the planner, and read its `title()` for
the visible range.
