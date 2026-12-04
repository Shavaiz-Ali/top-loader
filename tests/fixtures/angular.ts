import '@angular/compiler';
import { Component, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet, withHashLocation } from '@angular/router';
import { createLoadline } from '@shavaizali/top-loader';
import { attachAngularRouter } from '@shavaizali/top-loader/angular';
import '@shavaizali/top-loader/styles.css';
import { button, wait } from './helpers';

const appHost = document.createElement('fixture-app');
document.querySelector('#fixture')?.append(appHost);

class App {}
class Home {}
class Destination {}
Component({ selector: 'fixture-app', imports: [RouterOutlet], template: '<router-outlet />' })(App);
Component({ template: '<h1>Angular home</h1>' })(Home);
Component({ template: '<h1>Angular destination</h1>' })(Destination);

const bar = createLoadline();
let detach: (() => void) | undefined;
const app = await bootstrapApplication(App, {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter([
      { path: '', component: Home },
      { path: 'slow', component: Destination, canActivate: [async () => { await wait(350); return true; }] },
      { path: 'blocked', component: Destination, canActivate: [async () => { await wait(250); return false; }] },
      { path: 'broken', component: Destination, canActivate: [async () => { await wait(250); throw new Error('broken'); }] },
    ], withHashLocation()),
    provideAppInitializer(() => { detach = attachAngularRouter(inject(Router), bar); }),
  ],
});

const router = app.injector.get(Router);
button('Slow route', () => { void router.navigateByUrl('/slow'); });
button('Cancel route', () => { void router.navigateByUrl('/blocked'); });
button('Error route', () => { void router.navigateByUrl('/broken').catch(() => {}); });
button('Detach router', () => detach?.());
