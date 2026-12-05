import { describe, expect, it } from 'vitest';
import { dismissalTitle } from './format';

describe('a passed book the vault names nowhere else', () => {
  it('reads as words in title case, not as a file name', () => {
    expect(dismissalTitle({ slug: 'the-great-gatsby-f-scott-fitzgerald', date: '', reason: '' })).toBe('The Great Gatsby F Scott Fitzgerald');
    expect(dismissalTitle({ slug: 'the-mill-on-the-floss-george-eliot', date: '', reason: '' })).toBe('The Mill on the Floss George Eliot');
  });
});
