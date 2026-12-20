---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
'@awdlab/jig-custom-types': patch
---

<!-- author: Janik Schumacher -->
<!-- email: janik.schumacher@serviceware.de -->
<!-- timestamp: 2026-12-20T21:55:42.000Z -->

**Angular 22.3 refresh; the angular#69756 workaround is gone.** Angular peers now publish as `^22.3.4`, and `tslib` moves to `^2.9.1`. Angular 22.3 attaches validator directives (`required`, `minlength`, custom `NG_VALIDATORS`) to `FormValueControl` hosts under `ngModel`, `[formControl]` and `formControlName` itself, so jig's own merge, `injectNgControlValidators()` from `@awdlab/jig/base`, is removed. A directive validator removed on destroy now leaves the control's `errors` as they are until its next validation, the same as Angular's CVA path. `@awdlab/jig` is now built with Angular's library builder (`@angular/build:library`) instead of the deprecated ng-packagr: the entry points, bundles and exports are unchanged; `package.json` gains `main` and `types`, and declaration files reference shared types from sibling entry bundles instead of inlining them.
