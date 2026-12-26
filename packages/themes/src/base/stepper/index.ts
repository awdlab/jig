import { createThemePart, css } from '@awdlab/jig-themes/api';
import { stepperControlTemplate } from '@awdlab/jig-themes/templates/stepper';

export const stepperStyles = createThemePart({
  controlTemplate: stepperControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('root')} {
        display: flex;
        flex-direction: column;
      }
      ${c('header')} {
        display: flex;
        align-items: center;
      }
      ${c('step')} {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        background: none;
        border: none;
        cursor: pointer;
        font: inherit;
        text-align: start;
      }
      ${c('step')}[disabled] {
        cursor: default;
      }
      ${c('connector')} {
        flex: 1 1 auto;
        height: 1px;
      }
      ${c('marker')} {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
    `,
  },
});
