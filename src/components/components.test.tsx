import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen, act } from '@testing-library/preact';
import { App } from '../App';
import { niceStep } from './LineChart';
import { movingAverage } from './History';
import { errorRate, worstKeys } from './KeyHeatmap';

function targetText(container: Element): string {
  return Array.from(container.querySelectorAll('.text .ch'))
    .map((e) => (e.textContent === '↵' ? '\n' : e.textContent))
    .join('');
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('typing-tempo:settings', JSON.stringify({ mode: 'words', words: 10 }));
  });

  it('runs a words test to the result screen and saves it to history', async () => {
    const { container } = render(<App />);
    const input = screen.getByLabelText('Type the text shown here') as HTMLInputElement;
    const text = targetText(container);
    expect(text.split(' ')).toHaveLength(10);
    await act(() => {
      input.value = text;
      fireEvent.input(input);
    });
    expect(screen.getByText('Next test')).toBeTruthy();
    expect(screen.getAllByText('100.0%').length).toBeGreaterThan(0);
    const saved = JSON.parse(localStorage.getItem('typing-tempo:history')!);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ mode: 'words', option: '10', accuracy: 100 });
  });

  it('marks wrong characters and supports backspace', async () => {
    const { container } = render(<App />);
    const input = screen.getByLabelText('Type the text shown here') as HTMLInputElement;
    const first = targetText(container)[0];
    await act(() => {
      input.value = first === 'z' ? 'y' : 'z';
      fireEvent.input(input);
    });
    expect(container.querySelectorAll('.ch.bad')).toHaveLength(1);
    await act(() => {
      fireEvent.keyDown(input, { key: 'Backspace' });
    });
    expect(container.querySelectorAll('.ch.bad')).toHaveLength(0);
  });

  it('switches modes from the mode bar', async () => {
    const { container } = render(<App />);
    await act(() => {
      fireEvent.click(screen.getByRole('radio', { name: 'code' }));
    });
    expect(container.querySelector('.typing.is-code')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('typing-tempo:settings')!).mode).toBe('code');
  });

  it('toggles the theme', async () => {
    render(<App />);
    const btn = screen.getByRole('button', { name: /Switch to (dark|light) theme/ });
    const before = document.documentElement.dataset.theme;
    await act(() => {
      fireEvent.click(btn);
    });
    expect(document.documentElement.dataset.theme).not.toBe(before);
  });
});

describe('chart and heatmap helpers', () => {
  it('picks round tick steps', () => {
    expect(niceStep(150)).toBe(50);
    expect(niceStep(97)).toBe(25);
    expect(niceStep(12)).toBe(5);
    expect(niceStep(0)).toBe(5);
  });

  it('computes a trailing moving average', () => {
    expect(movingAverage([10, 20, 30, 40], 2)).toEqual([10, 15, 25, 35]);
  });

  it('ranks the most missed keys', () => {
    const hits = { a: 10, b: 4, c: 5 };
    const errors = { a: 1, b: 2 };
    expect(errorRate(hits, errors, 'b')).toBe(0.5);
    expect(errorRate(hits, errors, 'z')).toBe(0);
    expect(worstKeys(hits, errors).map((k) => k.key)).toEqual(['b', 'a']);
  });
});
