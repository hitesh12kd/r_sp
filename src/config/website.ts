// =============================================================================
// CENTRALIZED PERSONALIZATION CONFIGURATION
// Edit this single file to customize names, photos, messages, backgrounds,
// and music without touching any UI component.
// =============================================================================

export type DateActivityId = "cafe" | "movie" | "dinner" | "surprise";

export interface HerPhotoConfig {
  id: string;
  /**
   * Drop her real photograph into /public/images/her/ and set src to
   * e.g. "/images/her/photo-1.jpg". Leave null to show the archival placeholder.
   */
  src: string | null;
  alt: string;
  caption: string;
  dateLabel: string;
  rotation: number;
  /** Optional focal point inside the Polaroid frame (e.g. "50% 35%") */
  objectPosition?: string;
}

export interface DateVibeOption {
  id: DateActivityId;
  label: string;
  emoji: string;
  description: string;
}

export interface StageBackgroundConfig {
  src: string;
  alt: string;
  overlayClassName: string;
  /** Subtle focal positioning for responsive framing */
  objectPosition?: string;
}

export const websiteConfig = {
  // ---------------------------------------------------------------------------
  // Personal Identity
  // ---------------------------------------------------------------------------
  herName: "Riyuu",
  herNickname: "Riyuu",
  senderName: "Me",
  year: 2027,

  meta: {
    title: "A Surprise For You",
    description: "A quiet little New Year 2027 journey made just for you.",
  },

  // ---------------------------------------------------------------------------
  // Stage Labels (shown subtly in the top progress indicator)
  // ---------------------------------------------------------------------------
  stageLabels: [
    "The Surprise",
    "2027",
    "About You",
    "A Letter",
    "The Question",
    "Our Date",
    "Yay",
    "Something Else",
    "Forever",
  ],

  // ---------------------------------------------------------------------------
  // Stage 1 — The Surprise
  // ---------------------------------------------------------------------------
  welcome: {
    eyebrow: "A private little gift",
    heading: "A Surprise For You",
    greetingPrefix: "Hey",
    lines: ["I made something special for you.", "Will you open it?"],
    buttonLabel: "Open Your Surprise",
  },

  // ---------------------------------------------------------------------------
  // Stage 2 — Happy New Year 2027
  // ---------------------------------------------------------------------------
  newYear: {
    eyebrow: "January 1, 2027",
    heading: "Happy New Year 2027",
    paragraphs: [
      "May this new year bring you more happiness, peace, success and a lot of beautiful moments.",
      "And I really hope I get to be a part of them.",
    ],
    buttonLabel: "Continue",
  },

  // ---------------------------------------------------------------------------
  // Stage 3 — A Little About You
  // Replace `src: null` with "/images/her/photo-1.jpg", etc. when ready.
  // Never put stock or AI-generated human portraits here.
  // ---------------------------------------------------------------------------
  aboutHer: {
    eyebrow: "Just a few truths",
    heading: "A Little About You",
    subtitle: "The small things that make you quietly unforgettable.",
    photos: [
      {
        id: "photo-1",
        src: "/images/her/photo-1.jpg",
        alt: "Close-up smiling portrait in a cream hoodie with a white hibiscus flower",
        caption: "My favorite smile",
        dateLabel: "Memory 01",
        rotation: -2.2,
        objectPosition: "50% 35%",
      },
      {
        id: "photo-2",
        src: "/images/her/photo-2.jpg",
        alt: "Smiling in the desert beside a decorated camel",
        caption: "A moment worth keeping",
        dateLabel: "Memory 02",
        rotation: 1.8,
        objectPosition: "50% 38%",
      },
      {
        id: "photo-3",
        src: "/images/her/photo-3.jpg",
        alt: "Standing outside a desert camp tent with arms open wide",
        caption: "Pure warmth",
        dateLabel: "Memory 03",
        rotation: -1.4,
        objectPosition: "50% 72%",
      },
    ] satisfies HerPhotoConfig[],
    compliments: [
      "You're kind and caring.",
      "Your smile can make my whole day better.",
      "You always bring positive energy.",
      "You're simply you... and that's special.",
    ],
    buttonLabel: "I wrote you something",
  },

  // ---------------------------------------------------------------------------
  // Stage 4 — A Letter For You
  // ---------------------------------------------------------------------------
  letter: {
    eyebrow: "Unfold slowly",
    heading: "A Letter For You",
    envelopeHint: "Tap the seal to open",
    salutation: "Dear",
    paragraphs: [
      "As we step into 2027, I just want to say...",
      "I'm really glad you're in my life.",
      "You make everything feel a little brighter, a little calmer and a lot happier.",
      "I hope this year brings you countless reasons to smile.",
    ],
    closing: "With lots of happiness,",
    buttonLabel: "One more thing",
  },

  // ---------------------------------------------------------------------------
  // Stage 5 — The Date Invitation
  // ---------------------------------------------------------------------------
  dateInvitation: {
    eyebrow: "A quiet invitation",
    heading: "I have a very important question...",
    question: "Will you go on a date with me in 2027?",
    options: {
      yes: {
        label: "YES!",
        emoji: "❤️",
        responseTitle: "You just made my whole week.",
        responseBody: "I'm already smiling. Let's pick a day that works best for you.",
      },
      obviouslyYes: {
        label: "Obviously YES",
        emoji: "😂",
        responseTitle: "Haha, I was hoping you'd say that!",
        responseBody: "Now let's make it official and plan something lovely.",
      },
      tellMeMore: {
        label: "Tell me more first",
        emoji: "👀",
        responseTitle: "Of course — take your time.",
        responseBody:
          "Nothing complicated, nothing rushed. Just good coffee or food, unhurried conversation, your favorite vibe, and a calm evening I promise you'll enjoy. Whenever you're ready, the choice is completely yours.",
      },
    },
    continueToPlannerLabel: "Let's plan it",
  },

  // ---------------------------------------------------------------------------
  // Stage 6 — Let's Plan Our Date
  // IMPORTANT: Intentionally NO long-drive option.
  // ---------------------------------------------------------------------------
  datePlanner: {
    eyebrow: "Make it yours",
    heading: "Let's Plan Our Date!",
    subtitle: "Pick whatever feels most like you. Every little detail matters.",
    dateLabel: "Preferred date",
    vibeLabel: "Choose a date vibe",
    foodLabel: "Favourite food",
    foodPlaceholder: "Pasta, sushi, spicy ramen, dessert first...",
    messageLabel: "Any special request or message",
    messagePlaceholder: "Optional — a place you love, timing, or just a note...",
    submitLabel: "Confirm My Answer",
    submittingLabel: "Saving your answer...",
    confirmedTitle: "Your answer made my day!",
    confirmedBody: "Everything is safely saved. I'll be counting down the days.",
    continueLabel: "Continue",
    vibes: [
      {
        id: "cafe",
        label: "Café",
        emoji: "☕",
        description: "Warm coffee, soft music, unhurried conversation.",
      },
      {
        id: "movie",
        label: "Movie",
        emoji: "🎬",
        description: "A great film, snacks, and easy laughs after.",
      },
      {
        id: "dinner",
        label: "Dinner",
        emoji: "🍽️",
        description: "Candlelit table, good food, and nowhere else to be.",
      },
      {
        id: "surprise",
        label: "Surprise",
        emoji: "🎁",
        description: "Trust me with the plan — I'll make it thoughtful.",
      },
    ] satisfies DateVibeOption[],
  },

  // ---------------------------------------------------------------------------
  // Stage 7 — The Happy Moment
  // ---------------------------------------------------------------------------
  celebration: {
    eyebrow: "Saved in memory",
    heading: "Yayyy!",
    subheading: "You said YES!",
    paragraphs: [
      "I'm seriously so happy right now.",
      "Can't wait to make beautiful memories together.",
    ],
    polaroidCaption: "Our 2027 date",
    buttonLabel: "Before you go...",
  },

  // ---------------------------------------------------------------------------
  // Stage 8 — There's Something Else...
  // ---------------------------------------------------------------------------
  confession: {
    eyebrow: "Honesty, quietly",
    headingLine1: "There's something else...",
    headingLine2: "I've been wanting to tell you...",
    lines: [
      "I really enjoy talking to you.",
      "I feel a special connection with you.",
      "I look forward to our conversations.",
      "And I can genuinely see us creating many more beautiful memories together.",
    ],
    buttonLabel: "Continue",
  },

  // ---------------------------------------------------------------------------
  // Stage 9 — The Final Proposal
  // Completely customizable and respectful of her answer.
  // ---------------------------------------------------------------------------
  proposal: {
    eyebrow: "From my whole heart",
    leadIn: "So...",
    question: "Will you Marry Me?",
    messagePlaceholder: "Add a personal note if you'd like (optional)...",
    yesLabel: "Yes, I will!",
    needTimeLabel: "I need some time",
    yesResponse: {
      heading: "You just changed my whole world.",
      paragraphs: [
        "Thank you for trusting me with your heart.",
        "I promise to cherish you, listen to you, stand beside you, and keep choosing you through every season ahead.",
      ],
      signaturePrefix: "Forever grateful,",
    },
    needTimeResponse: {
      heading: "Take all the time you need.",
      paragraphs: [
        "Take your time. There's no pressure. Your happiness and comfort matter to me.",
        "Your answer has been saved with care. You're always welcome to come back to this page whenever you feel ready.",
      ],
      signaturePrefix: "Always respecting you,",
    },
    revisitLabel: "Revisit my response",
  },

  // ---------------------------------------------------------------------------
  // Realistic Photographic Backgrounds (replaceable files in /public/images/backgrounds/)
  // ---------------------------------------------------------------------------
  backgrounds: {
    welcome: {
      src: "/images/backgrounds/stage-1-window.jpg",
      alt: "Warm nighttime room window overlooking city lights",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(14,8,25,0.68)_0%,rgba(22,12,35,0.58)_45%,rgba(12,7,20,0.88)_100%)]",
      objectPosition: "center center",
    },
    newYear: {
      src: "/images/backgrounds/stage-2-fireworks.jpg",
      alt: "Golden fireworks glowing over a quiet night skyline",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(12,8,26,0.58)_0%,rgba(24,13,38,0.62)_52%,rgba(12,7,20,0.90)_100%)]",
      objectPosition: "center 35%",
    },
    aboutHer: {
      src: "/images/backgrounds/stage-3-twilight.jpg",
      alt: "Soft purple twilight sky at dusk",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(18,10,32,0.72)_0%,rgba(28,16,44,0.68)_50%,rgba(14,8,24,0.88)_100%)]",
      objectPosition: "center center",
    },
    letter: {
      src: "/images/backgrounds/stage-4-candle-letter.jpg",
      alt: "Warm candlelit wooden table with delicate flowers and paper",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(18,9,24,0.72)_0%,rgba(26,12,28,0.64)_50%,rgba(13,7,18,0.88)_100%)]",
      objectPosition: "center center",
    },
    dateInvitation: {
      src: "/images/backgrounds/stage-5-sunset.jpg",
      alt: "Soft purple and muted rose sunset clouds",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(18,9,30,0.66)_0%,rgba(34,15,44,0.60)_52%,rgba(14,7,22,0.88)_100%)]",
      objectPosition: "center center",
    },
    datePlanner: {
      src: "/images/backgrounds/stage-6-cafe.jpg",
      alt: "Cozy romantic evening café interior with warm lights",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(15,9,24,0.78)_0%,rgba(24,12,32,0.74)_50%,rgba(12,7,19,0.92)_100%)]",
      objectPosition: "center center",
    },
    celebration: {
      src: "/images/backgrounds/stage-7-roses.jpg",
      alt: "Natural rose bouquet bathed in warm evening light",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(20,9,26,0.66)_0%,rgba(36,13,34,0.58)_50%,rgba(14,7,20,0.88)_100%)]",
      objectPosition: "center center",
    },
    confession: {
      src: "/images/backgrounds/stage-8-couple-stars.jpg",
      alt: "Couple silhouette standing quietly beneath a starry night sky",
      overlayClassName:
        "bg-[linear-gradient(180deg,rgba(10,6,22,0.58)_0%,rgba(18,10,32,0.50)_48%,rgba(10,6,18,0.82)_100%)]",
      objectPosition: "center 82%",
    },
    proposal: {
      src: "/images/backgrounds/stage-9-proposal.jpg",
      alt: "Deep velvet dark red rose petals in moody candlelight",
      overlayClassName:
        "bg-[radial-gradient(circle_at_50%_40%,rgba(74,18,44,0.48)_0%,rgba(22,8,28,0.78)_55%,rgba(11,5,16,0.94)_100%)]",
      objectPosition: "center center",
    },
  } satisfies Record<string, StageBackgroundConfig>,

  // ---------------------------------------------------------------------------
  // Optional Background Music
  // Drop your licensed MP3 at /public/music/our-song.mp3 and set src to
  // "/music/our-song.mp3". While null, a gentle synthesized piano/pad plays
  // cleanly with zero copyright issues (and only starts on user interaction).
  // ---------------------------------------------------------------------------
  music: {
    src: "/music/song.mp3" as string | null,
    title: "Our Song",
    targetVolume: 0.4,
  },
};

export type WebsiteConfig = typeof websiteConfig;
