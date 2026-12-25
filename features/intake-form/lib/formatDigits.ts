// "985112345678901" -> "985-112-345-678-901"
export function formatDigits(digits: string, groupSize = 3) {
    const groups: string[] = [];
    for (let i = 0; i < digits.length; i += groupSize) {
      groups.push(digits.slice(i, i + groupSize));
    }
    return groups.join("-");
  }