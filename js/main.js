"use strict";

// critical: "I'm not sure" on this question always results in No-Go.
const QUESTIONS = [
  { area: "Requirements", text: "Are the most important features verified against what was asked?" },
  { area: "User value", text: "Have real users, or people close to them, tried it?" },
  { area: "Data security", text: "Has security been checked, including access to personal data?", critical: true },
  { area: "Performance", text: "Do you know it performs well enough under expected peak load?" },
  { area: "Recovery", text: "If the release breaks something, can you roll forward to recover?", critical: true },
  { area: "Monitoring", text: "Will monitoring and alerts tell you about problems before users do?" },
  { area: "Test coverage", text: "Do you know what your tests cover, and what they don't?" },
  { area: "Fix speed", text: "Can you get a fix into production within minutes?" },
];
const ANSWERS = [["Yes", 2], ["I think so", 1], ["I'm not sure", 0]];
const VERDICTS = {
  go: { label: "Go", headline: "You look ready.", summary: "Your answers show a solid base. Confirm the remaining gaps are risks you accept." },
  caution: { label: "Caution", headline: "Not so fast.", summary: "There are gaps that deserve a decision before you release." },
  nogo: { label: "No-Go", headline: "Hold the release.", summary: "Important risks are still open. Close them, or accept them knowingly, before going live." },
};

const form = document.getElementById("readiness");
const result = document.getElementById("result");
const missing = document.getElementById("missing");

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

document.getElementById("questions").append(...QUESTIONS.map((question, i) =>
  element("li", {},
    element("fieldset", {},
      element("legend", { textContent: `${i + 1}. ${question.text}` }),
      element("div", { className: "options" }, ...ANSWERS.map(([label, value]) =>
        element("label", {},
          element("input", { type: "radio", name: `q${i}`, value }),
          element("span", { textContent: label }))))))));
form.hidden = false;

function judge(scores) {
  const total = scores.reduce((sum, score) => sum + score, 0);
  const blocked = scores.some((score, i) => score === 0 && QUESTIONS[i].critical);
  if (blocked || total < 8) return { key: "nogo", total };
  return { key: total >= 13 ? "go" : "caution", total };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const open = QUESTIONS.map((_, i) => i).filter((i) => !data.has(`q${i}`));
  if (open.length) {
    missing.textContent = `Please answer question ${open.map((i) => i + 1).join(", ")}.`;
    form.elements[`q${open[0]}`][0].focus();
    return;
  }
  missing.textContent = "";

  const scores = QUESTIONS.map((_, i) => Number(data.get(`q${i}`)));
  const { key, total } = judge(scores);
  const verdict = VERDICTS[key];
  // Weakest first, critical areas ahead of others with the same score.
  const gaps = QUESTIONS
    .map((question, i) => ({ ...question, score: scores[i] }))
    .filter((question) => question.score < 2)
    .sort((a, b) => a.score - b.score || Number(!!b.critical) - Number(!!a.critical))
    .slice(0, 3);

  const chip = document.getElementById("verdict");
  chip.className = `chip ${key}`;
  chip.textContent = `${verdict.label} · ${total} of ${QUESTIONS.length * 2}`;
  document.getElementById("headline").textContent = verdict.headline;
  document.getElementById("summary").textContent = verdict.summary;
  document.getElementById("gaps-block").hidden = gaps.length === 0;
  document.getElementById("gaps").replaceChildren(...gaps.map((gap) =>
    element("li", {}, element("strong", { textContent: `${gap.area}: ` }), gap.text)));

  const lines = QUESTIONS.map((question, i) =>
    `${question.area}: ${ANSWERS.find(([, value]) => value === scores[i])[0]}`);
  const body = `Our readiness check result: ${verdict.label} (${total} of ${QUESTIONS.length * 2})\n\n${lines.join("\n")}\n\nOur release date: `;
  document.getElementById("send").href =
    `mailto:info@canigolive.com?subject=${encodeURIComponent("Readiness check: " + verdict.label)}&body=${encodeURIComponent(body)}`;

  form.hidden = true;
  result.hidden = false;
  result.focus();
});

document.getElementById("again").addEventListener("click", () => {
  form.reset();
  result.hidden = true;
  form.hidden = false;
  form.scrollIntoView();
});
