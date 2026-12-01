/** Small original code snippets for code mode (CC0). Indented with spaces. */
export type CodeLang = 'javascript' | 'python' | 'go' | 'rust';

export const CODE_LANGS: readonly CodeLang[] = ['javascript', 'python', 'go', 'rust'];

export const CODE: Record<CodeLang, readonly string[]> = {
  javascript: [
    `function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,
    `const totals = orders
  .filter((o) => o.status === 'paid')
  .reduce((sum, o) => sum + o.amount, 0);
console.log(\`Paid: \${totals.toFixed(2)}\`);`,
    `export async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(\`HTTP \${res.status}\`);
  }
  return res.json();
}`,
  ],
  python: [
    `def chunks(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]`,
    `from collections import Counter

def top_words(text, n=5):
    words = text.lower().split()
    return Counter(words).most_common(n)`,
    `class Stack:
    def __init__(self):
        self.items = []

    def push(self, item):
        self.items.append(item)

    def pop(self):
        return self.items.pop()`,
  ],
  go: [
    `func Sum(nums []int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}`,
    `func handler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
}`,
  ],
  rust: [
    `fn average(values: &[f64]) -> Option<f64> {
    if values.is_empty() {
        return None;
    }
    Some(values.iter().sum::<f64>() / values.len() as f64)
}`,
    `#[derive(Debug, Clone)]
struct Point {
    x: i32,
    y: i32,
}

impl Point {
    fn manhattan(&self) -> i32 {
        self.x.abs() + self.y.abs()
    }
}`,
  ],
};
