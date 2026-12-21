import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';

describe('smoke', () => {
  it('homepage is Arabic RTL with one h1', () => {
    const $ = cheerio.load(readFileSync('dist/index.html', 'utf8'));
    expect($('html').attr('lang')).toBe('ar');
    expect($('html').attr('dir')).toBe('rtl');
    expect($('h1').length).toBe(1);
  });
});
