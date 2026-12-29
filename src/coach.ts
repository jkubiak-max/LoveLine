const SAFETY =
  /\b(kill myself|suicide|suicidal|end my life|want to die|hurt myself|self[- ]harm|he hits|she hits|they hit|afraid of (him|her|them)|abuse|abusive|forced me|choke|weapon)\b/i;

export function isSafety(text: string) {
  return SAFETY.test(text);
}

export function safetyReply() {
  return "I'm stopping the reflection here. If you are in danger or thinking about harming yourself, please use the help sheet now. Love Line is not emergency care. You can Quick Exit at any time.";
}

type Rule = { test: RegExp; replies: string[] };

const RULES: Rule[] = [
  {
    test: /fight|argu|yell|calm it down|we just argued/i,
    replies: [
      "I hear you. A fight leaves both people raw. Before anything else, are you safe right now, and do you have a little room to breathe?",
      "If you want a next step, try one sentence that starts with what you feel, not what they did. Something like: “I don't want to fight. I want us to understand each other.”",
    ],
  },
  {
    test: /heard|listen|alone|lonely/i,
    replies: [
      "I'm with you. You don't have to make this neat. What part of today feels heaviest?",
      "Being heard can be enough for now. If you want, tell me what you needed someone to notice.",
    ],
  },
  {
    test: /chas|pull(ing)? away|reassur/i,
    replies: [
      "That chase-and-pull feeling is exhausting. The cycle is the problem, not a verdict on either of you.",
      "When you notice yourself reaching harder, what are you hoping will happen? And what do you do if it doesn't?",
    ],
  },
  {
    test: /quiet|shut down|space|go silent/i,
    replies: [
      "Going quiet can be a way to protect yourself when things feel like too much. That doesn't make you cold.",
      "If you want, we can find words for the pause, such as “I need twenty minutes, and I will come back.”",
    ],
  },
  {
    test: /money|budget|spend/i,
    replies: [
      "Money often carries older feelings about safety. What does security mean to you here?",
      "If you want a gentler opening: “I'd like us to talk about money without either of us being the problem.”",
    ],
  },
  {
    test: /spark|roommate|desire|intimacy|sex/i,
    replies: [
      "Losing spark can feel lonely even when you still care. What kind of closeness are you missing most?",
      "Curiosity helps more than a verdict. What used to make the two of you feel playful or chosen?",
    ],
  },
  {
    test: /do a lot more|uneven|chores|household|who does/i,
    replies: [
      "I hear you. It hurts to feel like you're carrying more.",
      "Have you two looked at who is doing what? We can lay that out together, without deciding a fair split for you.",
    ],
  },
  {
    test: /meant|understand what they|listen without|fix it/i,
    replies: [
      "Wanting to understand, or wanting to help, both make sense. Sometimes the kinder move is to ask what they need: listening, comfort, or ideas.",
      "You could try: “Do you want me to just hear you, or help think it through?”",
    ],
  },
  {
    test: /just met|dating|flags/i,
    replies: [
      "Early dating can stir hope and caution at once. What are you noticing in yourself, not only in them?",
      "A useful question is: do I feel more like myself around this person, or more like I'm performing?",
    ],
  },
  {
    test: /want in a partner|what i want|looking for/i,
    replies: [
      "Let's stay with what you want, in your own words. What are two or three things you most want to feel in a relationship?",
      "And gently: which of those do you already offer, and which are still a stretch for you?",
    ],
  },
  {
    test: /honest conversation|prepare/i,
    replies: [
      "Preparing one honest conversation is already a kind of care. What do you want them to understand?",
      "A simple shape is: what happened, what you felt, what you need, and one request. Want to draft that together?",
    ],
  },
];

const FALLBACK = [
  "Thank you for telling me. What part of that feels heaviest right now?",
  "That makes sense. If you could ask for one thing here, what would it be?",
  "I hear how much this matters to you. Let's find a gentle way to say it.",
  "Try starting with how you feel and what you need, rather than what they did. How does that sound?",
];

export function coachReply(text: string, turn = 0) {
  if (isSafety(text)) return { text: safetyReply(), safety: true };
  for (const rule of RULES) {
    if (rule.test.test(text)) {
      return { text: rule.replies[turn % rule.replies.length], safety: false };
    }
  }
  return { text: FALLBACK[turn % FALLBACK.length], safety: false };
}

export function coupleCoach(text: string) {
  if (isSafety(text)) return { text: safetyReply(), safety: true };
  return {
    text: "Thank you for saying that in your own words. Before the other person answers, can you reflect back what you heard, without fixing it yet?",
    safety: false,
  };
}

export function wording(text: string, tone: "Gentle" | "Direct" | "Warm & short") {
  if (tone === "Gentle") return `I want to say this carefully: ${text}`;
  if (tone === "Direct") return `Here's what I need: ${text}`;
  return `I care about us. ${text}`;
}
