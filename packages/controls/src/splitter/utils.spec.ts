import { describe, expect, it } from 'vitest';

import {
  getSplitterPanelSizeUnit,
  getSplitterPanelSizeValue,
  getSplitterPanelSizeLimitUnit,
  getSplitterPanelSizeLimitValue,
  isSplitterPanelSize,
} from './utils';

// Test utility functions from utils.ts
describe('Splitter Utils', () => {
  describe('isSplitterPanelSize', () => {
    it.each([
      ['100px', true],
      ['1fr', true],
      ['0px', true],
      ['0.5fr', true],
      ['123.456px', true],
      ['-50px', true],
      ['100', false],
      ['px', false],
      ['fr', false],
      ['100%', false],
      [100, false],
      [null, false],
      [undefined, false],
    ])('isSplitterPanelSize(%j) -> %j', (value, expected) => {
      expect(isSplitterPanelSize(value)).toBe(expected);
    });
  });

  describe('getSplitterPanelSizeUnit', () => {
    it.each([
      ['100px', 'px'],
      ['1fr', 'fr'],
      ['0px', 'px'],
      ['0.5fr', 'fr'],
      ['123.456px', 'px'],
    ])('should extract unit from %s -> %s', (size, expected) => {
      expect(getSplitterPanelSizeUnit(size as any)).toBe(expected);
    });
  });

  describe('getSplitterPanelSizeValue', () => {
    it.each([
      ['100px', 100],
      ['1fr', 1],
      ['0px', 0],
      ['0.5fr', 0.5],
      ['123.456px', 123.456],
      ['-50px', -50],
    ])('should extract value from %s -> %s', (size, expected) => {
      expect(getSplitterPanelSizeValue(size as any)).toBe(expected);
    });
  });

  describe('getSplitterPanelSizeLimitUnit', () => {
    it.each([
      ['100px', 'px'],
      ['50%', '%'],
      ['0px', 'px'],
      ['0%', '%'],
      ['123.456px', 'px'],
    ])('should extract limit unit from %s -> %s', (limit, expected) => {
      expect(getSplitterPanelSizeLimitUnit(limit as any)).toBe(expected);
    });
  });

  describe('getSplitterPanelSizeLimitValue', () => {
    it.each([
      ['100px', 100],
      ['50%', 50],
      ['0px', 0],
      ['0%', 0],
      ['123.456px', 123.456],
      ['75.5%', 75.5],
    ])('should extract limit value from %s -> %s', (limit, expected) => {
      expect(getSplitterPanelSizeLimitValue(limit as any)).toBe(expected);
    });
  });
});
