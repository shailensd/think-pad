// Strip list markers so "- [ ] call bank" becomes "call bank".
export const noteLines = (text) =>
    text.split("\n")
        .map((l) => l.replace(/^\s*(?:[-*+•]\s+(?:\[[ xX]\]\s*)?|\d+[.)]\s+|\[[ xX]\]\s*)/, "").trim())
        .filter(Boolean);
