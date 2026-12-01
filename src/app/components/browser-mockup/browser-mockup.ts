import { Component, Input } from '@angular/core';
import { TiltDirective } from '../../directives/tilt.directive';

/**
 * BrowserMockup — a hairline browser chrome around a live-project screenshot.
 */
@Component({
  selector: 'app-browser-mockup',
  standalone: true,
  imports: [TiltDirective],
  template: `
    <div class="browser" appTilt [maxTilt]="4" [perspective]="1400">
      <div class="browser__bar">
        <span class="browser__dots" aria-hidden="true"> <i></i><i></i><i></i> </span>
        <span class="browser__url">{{ url }}</span>
      </div>
      <div class="browser__content">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .browser {
        overflow: hidden;
        border: 1px solid var(--line-strong);
        border-radius: 4px;
        background: var(--bg-elev);
        box-shadow: 0 50px 90px -50px rgba(0, 0, 0, 0.95);
        will-change: transform;
      }

      .browser__bar {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.55rem 0.8rem;
        border-bottom: 1px solid var(--line);
        background: var(--bg-soft);
      }

      .browser__dots {
        display: inline-flex;
        gap: 5px;
      }

      .browser__dots i {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #343a3c;
      }

      .browser__dots i:first-child {
        background: #6d3a38;
      }
      .browser__dots i:nth-child(2) {
        background: #6d5f33;
      }
      .browser__dots i:last-child {
        background: #3a5c45;
      }

      .browser__url {
        flex: 1;
        overflow: hidden;
        font-family: var(--mono);
        font-size: 0.62rem;
        letter-spacing: 0.04em;
        color: var(--faint);
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .browser__content {
        position: relative;
        overflow: hidden;
        background: var(--bg);
      }
    `,
  ],
})
export class BrowserMockup {
  @Input() url = '';
}
