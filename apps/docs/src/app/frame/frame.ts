import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { JigDocsSiteFooter } from '../start/sections/site-footer';
import { JigDocsTopbar } from './topbar/topbar';

@Component({
  selector: 'jig-docs-frame',
  templateUrl: 'frame.html',
  imports: [JigDocsSiteFooter, JigDocsTopbar, RouterOutlet],
  host: { class: 'block min-h-dvh w-full' },
})
export class JigDocsFrame {}
