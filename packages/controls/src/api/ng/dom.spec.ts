import { Component, inject, signal, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { domEventHandler } from './dom';

describe('domEventHandler', () => {
  const handler = vi.fn();
  afterEach(() => handler.mockClear());

  it('stops listening on the document when the component is destroyed', () => {
    @Component({ template: '' })
    class Host {
      constructor() {
        domEventHandler(inject(DOCUMENT), 'keydown', handler);
      }
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown'));
    expect(handler).toHaveBeenCalledTimes(1);

    fixture.destroy();
    document.dispatchEvent(new KeyboardEvent('keydown'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('moves the listener when the element changes', () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    const element = signal<HTMLElement | undefined>(first);
    @Component({ template: '' })
    class Host {
      constructor() {
        domEventHandler(element, 'click', handler);
      }
    }
    TestBed.createComponent(Host);
    TestBed.tick();
    first.click();
    expect(handler).toHaveBeenCalledTimes(1);

    element.set(second);
    TestBed.tick();
    first.click();
    expect(handler).toHaveBeenCalledTimes(1);
    second.click();
    expect(handler).toHaveBeenCalledTimes(2);
  });
});
