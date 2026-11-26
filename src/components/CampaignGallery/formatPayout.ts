// 格式化单次投屏的「星点」奖励。
export interface FormattedPayout {
  value: string;
  scale?: '万' | '亿';
  symbol: string;
}

export function formatPayout(amount: number, symbol = '星点'): FormattedPayout {
  if (!isFinite(amount) || amount <= 0) {
    return { value: '0', symbol };
  }

  if (amount >= 100_000_000) {
    return { value: trimZero(amount / 100_000_000), scale: '亿', symbol };
  }
  if (amount >= 10_000) {
    return { value: trimZero(amount / 10_000), scale: '万', symbol };
  }

  return { value: trimZero(amount), symbol };
}

function trimZero(n: number): string {
  if (Number.isInteger(n)) return String(n);
  const s = n.toFixed(1);
  return s.replace(/\.?0+$/, '');
}
