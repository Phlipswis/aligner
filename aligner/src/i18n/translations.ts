type Principles7 = [string, string, string, string, string, string, string];
type Effect = {title: string; body: string};
type Effects3 = [Effect, Effect, Effect];

export type Translations = {
  home: {
    eyebrow: string;
    wordmark: string;
    begin: string;
  };
  journey: {
    eyebrow: string;
    title: string;
    masteredOf: string;
    masteredSuffix: string;
    principles: Principles7;
    statusComplete: string;
    statusCurrent: string;
    statusLocked: string;
  };
  settings: {
    eyebrow: string;
    title: string;
    music: string;
    sound: string;
    language: string;
    credits: string;
    resetProgress: string;
    version: string;
    resetDialog: {
      title: string;
      body: string;
      confirm: string;
      cancel: string;
    };
    creditsDialog: {
      title: string;
      madeBy: string;
      close: string;
    };
    languageDialog: {
      title: string;
      body: string;
      close: string;
    };
  };
  congrats: {
    eyebrow: string;
    title: string;
    body: string;
    close: string;
  };
  emphasis: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    blendsIn: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  emphasisComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
  balance: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    heavyLeft: string;
    heavyRight: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  balanceComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
  contrast: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    lowContrast: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  contrastComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
  repetition: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    noPattern: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      scattered: string;
      grouped: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  repetitionComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
  proportion: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    noHierarchy: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      mostImportant: string;
      leastImportant: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  proportionComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
  movement: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    noFlow: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      zEnter: string;
      zTag: string;
      zExit: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  movementComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
  whiteSpace: {
    chapterEyebrow: string;
    chapterTitle: string;
    scoreLabel: string;
    tooTight: string;
    hint: string;
    reset: string;
    finish: string;
    hintSheet: {
      eyebrow: string;
      title: string;
      body: string;
      body2Prefix: string;
      body2Highlight: string;
      body2Suffix: string;
      gotIt: string;
    };
  };
  whiteSpaceComplete: {
    matchSuffix: string;
    levelComplete: string;
    principleTitle: string;
    body: string;
    effectsLabel: string;
    effects: Effects3;
    continueBtn: string;
    replayBtn: string;
  };
};

const en: Translations = {
  home: {
    eyebrow: 'SEVEN PRINCIPLES OF DESIGN',
    wordmark: 'ALIGNER',
    begin: 'BEGIN',
  },
  journey: {
    eyebrow: 'YOUR JOURNEY',
    title: 'PRINCIPLES',
    masteredOf: 'OF',
    masteredSuffix: 'MASTERED',
    principles: [
      'EMPHASIS',
      'BALANCE &\nALIGNMENT',
      'CONTRAST',
      'REPETITION',
      'PROPORTION',
      'MOVEMENT',
      'WHITE SPACE',
    ],
    statusComplete: 'COMPLETE',
    statusCurrent: 'CONTINUE',
    statusLocked: 'LOCKED',
  },
  settings: {
    eyebrow: 'PREFERENCES',
    title: 'SETTINGS',
    music: 'MUSIC',
    sound: 'SOUND',
    language: 'LANGUAGE',
    credits: 'CREDITS',
    resetProgress: 'RESET PROGRESS',
    version: 'ALIGNER  ·  1.0.0',
    resetDialog: {
      title: 'RESET PROGRESS',
      body: 'Are you sure? This will delete all your progress and lock all levels.',
      confirm: 'YES, RESET',
      cancel: 'CANCEL',
    },
    creditsDialog: {
      title: 'ALIGNER',
      madeBy: 'made by',
      close: 'CLOSE',
    },
    languageDialog: {
      title: 'LANGUAGE',
      body: 'Choose your preferred language.',
      close: 'CLOSE',
    },
  },
  congrats: {
    eyebrow: 'ALL PRINCIPLES MASTERED',
    title: 'CONGRATULATIONS',
    body: "You've mastered all seven principles of design. Thank you for playing Aligner.",
    close: 'CONTINUE',
  },
  emphasis: {
    chapterEyebrow: 'CHAPTER I',
    chapterTitle: 'EMPHASIS',
    scoreLabel: 'FOCAL STRENGTH',
    blendsIn: 'BLENDS IN',
    hint: 'Make one element stand out from the rest.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'Emphasis',
      body: 'Drag the large shape away from the cluster. Emphasis works through isolation. The focal point needs open space around it to command attention.',
      body2Prefix: 'The score climbs to',
      body2Highlight: '100%',
      body2Suffix: 'once the large shape is clearly separated from the rest.',
      gotIt: 'GOT IT',
    },
  },
  emphasisComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'EMPHASIS',
    body: 'One element can speak louder than everything else. By giving a single shape room to dominate, the composition gains a clear focal point. The viewer knows instantly where to look.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Directs attention',
        body: 'A strong focal point tells the viewer exactly where to look first.',
      },
      {
        title: 'Improves message clarity',
        body: 'When one element leads, the hierarchy of information becomes immediately readable.',
      },
      {
        title: 'Strengthens calls-to-action',
        body: 'Isolated, prominent elements drive higher click-through and engagement rates.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
  balance: {
    chapterEyebrow: 'CHAPTER II',
    chapterTitle: 'BALANCE & ALIGNMENT',
    scoreLabel: 'VISUAL BALANCE',
    heavyLeft: 'HEAVY LEFT',
    heavyRight: 'HEAVY RIGHT',
    hint: 'Distribute visual weight across the composition.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'Balance & Alignment',
      body: 'Drag shapes across the centre line until both sides feel equally weighted. Bigger shapes carry more visual weight. A small cluster can balance a single large form.',
      body2Prefix: 'The score reaches',
      body2Highlight: '100%',
      body2Suffix: 'when the left and right halves are in equilibrium.',
      gotIt: 'GOT IT',
    },
  },
  balanceComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'BALANCE &\nALIGNMENT',
    body: 'Visual weight does not mean physical weight. By distributing elements so no single side feels heavier, the composition becomes stable and professional. The eye moves through it with ease.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Professional appearance',
        body: 'Balanced layouts signal care and craft, increasing viewer trust.',
      },
      {
        title: 'Better readability',
        body: 'Good alignment creates visual relationships that make information easier to parse.',
      },
      {
        title: 'Easier navigation',
        body: 'Structured layouts let users find what they need without effort.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
  contrast: {
    chapterEyebrow: 'CHAPTER III',
    chapterTitle: 'CONTRAST',
    scoreLabel: 'CONTRAST SCORE',
    lowContrast: 'LOW CONTRAST',
    hint: 'Bring each small shape close to a large one.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'Contrast',
      body: 'Drag each small shape next to a large one. Contrast only works when differently-sized elements are placed close together. The comparison is what creates the visual difference.',
      body2Prefix: 'The score reaches',
      body2Highlight: '100%',
      body2Suffix: 'when every large shape is paired with a small one nearby.',
      gotIt: 'GOT IT',
    },
  },
  contrastComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'CONTRAST',
    body: 'Difference is what makes things visible. By ensuring elements are clearly distinct from one another, contrast improves readability, accessibility, and visual hierarchy all at once.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Easier reading',
        body: 'Clear contrast between elements reduces eye strain and improves scanning.',
      },
      {
        title: 'Better accessibility',
        body: 'Strong contrast ensures content is legible for users with visual impairments.',
      },
      {
        title: 'Strong visual hierarchy',
        body: 'Contrasting sizes, colors, and weights guide the eye from most to least important.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
  repetition: {
    chapterEyebrow: 'CHAPTER IV',
    chapterTitle: 'REPETITION',
    scoreLabel: 'PATTERN SCORE',
    noPattern: 'NO PATTERN',
    hint: 'Group each type of shape together.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'Repetition',
      scattered: 'SCATTERED',
      grouped: 'GROUPED',
      body: 'Drag the teal circles together and the clay squares together. When the same element repeats in a cluster, the viewer recognises it as intentional that recognition is what repetition creates.',
      body2Prefix: 'The score reaches',
      body2Highlight: '100%',
      body2Suffix: 'when both families are tightly grouped.',
      gotIt: 'GOT IT',
    },
  },
  repetitionComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'REPETITION',
    body: 'Familiarity breeds trust. By repeating colors, shapes, and spacing throughout a design, the composition feels unified and users learn the visual language faster.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Builds brand recognition',
        body: 'Consistent visual elements make a brand immediately identifiable across contexts.',
      },
      {
        title: 'Improves usability',
        body: 'Users quickly learn where things are and what they look like, speeding navigation.',
      },
      {
        title: 'Creates consistency',
        body: 'Repeated patterns give layouts a polished, intentional appearance.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
  proportion: {
    chapterEyebrow: 'CHAPTER V',
    chapterTitle: 'PROPORTION',
    scoreLabel: 'HIERARCHY SCORE',
    noHierarchy: 'NO HIERARCHY',
    hint: 'Place the largest shape at the top, smallest at the bottom.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'Proportion',
      mostImportant: 'Most important',
      leastImportant: 'Least important',
      body: 'Larger shapes carry more visual weight. The viewer looks at them first. Drag the biggest shape to the top and arrange each one below in descending size.',
      body2Prefix: 'The score reaches',
      body2Highlight: '100%',
      body2Suffix: 'when every shape is above all smaller shapes in the canvas.',
      gotIt: 'GOT IT',
    },
  },
  proportionComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'PROPORTION',
    body: 'Size is a signal. Larger elements naturally demand more attention, so proportion is how a designer communicates what matters most without needing a single word.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Better information hierarchy',
        body: 'Proportion tells viewers which content is primary and which is secondary.',
      },
      {
        title: 'Easier scanning',
        body: 'Well-proportioned layouts let users quickly find what they need.',
      },
      {
        title: 'More engaging layouts',
        body: 'Varied proportions create visual rhythm and prevent monotony.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
  movement: {
    chapterEyebrow: 'CHAPTER VI',
    chapterTitle: 'MOVEMENT',
    scoreLabel: 'FLOW SCORE',
    noFlow: 'NO FLOW',
    hint: 'Place each shape at a waypoint to build the Z reading path.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'Movement',
      zEnter: 'Eye enters\ntop-left',
      zTag: 'Z-PATTERN',
      zExit: 'Eye exits\nbottom-right',
      body: 'Western audiences scan in a Z-shape top-left to top-right, diagonally down through the middle, then across to the bottom-right. The arrows on the canvas show this path.',
      body2Prefix: 'Place a shape at each waypoint to light up the arrows. The score reaches',
      body2Highlight: '100%',
      body2Suffix: 'when all five waypoints are filled and the full Z glows.',
      gotIt: 'GOT IT',
    },
  },
  movementComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'MOVEMENT',
    body: 'The eye is never still. By arranging elements intentionally, a designer guides attention from the headline to supporting details to the call-to-action turning a layout into a story.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Guides attention naturally',
        body: 'Deliberate flow leads users through content without confusion or effort.',
      },
      {
        title: 'Improves storytelling',
        body: 'Sequential arrangement helps communicate a clear narrative arc.',
      },
      {
        title: 'Increases conversions',
        body: 'Designs that lead the eye toward a call-to-action drive measurably higher results.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
  whiteSpace: {
    chapterEyebrow: 'CHAPTER VII',
    chapterTitle: 'WHITE SPACE',
    scoreLabel: 'SIMILARITY TO SOLUTION',
    tooTight: 'TOO TIGHT',
    hint: 'Give each element room to breathe.',
    reset: 'RESET',
    finish: 'FINISH',
    hintSheet: {
      eyebrow: 'HINT',
      title: 'White Space',
      body: 'Drag each shape until all five have room to breathe. No two pieces should crowd each other.',
      body2Prefix: 'The score climbs to',
      body2Highlight: '100%',
      body2Suffix: 'once every pair of shapes is sufficiently far apart.',
      gotIt: 'GOT IT',
    },
  },
  whiteSpaceComplete: {
    matchSuffix: '% MATCH',
    levelComplete: 'LEVEL COMPLETE',
    principleTitle: 'WHITE SPACE',
    body: 'The empty area around and between elements is not wasted space. By giving each shape room to breathe, the composition becomes calmer and every element reads on its own.',
    effectsLabel: 'POTENTIAL EFFECTS',
    effects: [
      {
        title: 'Clearer hierarchy',
        body: 'Separation lets the eye group and rank elements without effort.',
      },
      {
        title: 'Stronger focus',
        body: 'Emptiness around an object pulls attention straight to it.',
      },
      {
        title: 'A calmer, premium feel',
        body: 'Generous spacing reads as considered, quiet and high-quality.',
      },
    ],
    continueBtn: 'CONTINUE',
    replayBtn: 'REPLAY LEVEL',
  },
};

const de: Translations = {
  home: {
    eyebrow: 'SIEBEN PRINZIPIEN DES DESIGNS',
    wordmark: 'ALIGNER',
    begin: 'START',
  },
  journey: {
    eyebrow: 'DEINE REISE',
    title: 'PRINZIPIEN',
    masteredOf: 'VON',
    masteredSuffix: 'GEMEISTERT',
    principles: [
      'BETONUNG',
      'BALANCE &\nAUSRICHTUNG',
      'KONTRAST',
      'WIEDERHOLUNG',
      'PROPORTION',
      'BEWEGUNG',
      'WEISSRAUM',
    ],
    statusComplete: 'ABGESCHLOSSEN',
    statusCurrent: 'WEITER',
    statusLocked: 'GESPERRT',
  },
  settings: {
    eyebrow: 'PRÄFERENZEN',
    title: 'EINSTELLUNGEN',
    music: 'MUSIK',
    sound: 'TON',
    language: 'SPRACHE',
    credits: 'MITWIRKENDE',
    resetProgress: 'FORTSCHRITT ZURÜCKSETZEN',
    version: 'ALIGNER  ·  1.0.0',
    resetDialog: {
      title: 'FORTSCHRITT ZURÜCKSETZEN',
      body: 'Bist du sicher? Dadurch werden dein gesamter Fortschritt gelöscht und alle Level wieder gesperrt.',
      confirm: 'JA, ZURÜCKSETZEN',
      cancel: 'ABBRECHEN',
    },
    creditsDialog: {
      title: 'ALIGNER',
      madeBy: 'erstellt von',
      close: 'SCHLIESSEN',
    },
    languageDialog: {
      title: 'SPRACHE',
      body: 'Wähle deine bevorzugte Sprache.',
      close: 'SCHLIESSEN',
    },
  },
  congrats: {
    eyebrow: 'ALLE PRINZIPIEN GEMEISTERT',
    title: 'GLÜCKWUNSCH',
    body: 'Du hast alle sieben Gestaltungsprinzipien gemeistert. Danke, dass du Aligner gespielt hast.',
    close: 'WEITER',
  },
  emphasis: {
    chapterEyebrow: 'KAPITEL I',
    chapterTitle: 'BETONUNG',
    scoreLabel: 'FOKUSSTÄRKE',
    blendsIn: 'GEHT UNTER',
    hint: 'Lass ein Element deutlich aus der Masse hervortreten.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Betonung',
      body: 'Ziehe die große Form aus der Gruppe heraus. Betonung entsteht durch Isolation. Der Blickfang braucht freien Raum um sich herum, um Aufmerksamkeit zu erregen.',
      body2Prefix: 'Der Wert steigt auf',
      body2Highlight: '100%',
      body2Suffix: 'sobald die große Form klar von den übrigen getrennt ist.',
      gotIt: 'VERSTANDEN',
    },
  },
  emphasisComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'BETONUNG',
    body: 'Ein Element kann lauter sprechen als alle anderen zusammen. Wenn eine einzelne Form den Raum dominieren darf, erhält die Komposition einen klaren Blickfang. Der Betrachter weiß sofort, wohin er schauen soll.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Lenkt die Aufmerksamkeit',
        body: 'Ein starker Blickfang zeigt dem Betrachter genau, wohin er zuerst schauen soll.',
      },
      {
        title: 'Verbessert die Klarheit der Botschaft',
        body: 'Führt ein Element die Komposition an, wird die Informationshierarchie sofort lesbar.',
      },
      {
        title: 'Stärkt Handlungsaufforderungen',
        body: 'Isolierte, hervorgehobene Elemente steigern Klickrate und Interaktion.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
  balance: {
    chapterEyebrow: 'KAPITEL II',
    chapterTitle: 'BALANCE & AUSRICHTUNG',
    scoreLabel: 'VISUELLE BALANCE',
    heavyLeft: 'LINKS SCHWER',
    heavyRight: 'RECHTS SCHWER',
    hint: 'Verteile das visuelle Gewicht über die gesamte Komposition.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Balance & Ausrichtung',
      body: 'Ziehe die Formen über die Mittellinie, bis sich beide Seiten gleich schwer anfühlen. Größere Formen tragen mehr visuelles Gewicht. Eine kleine Gruppe kann eine einzelne große Form ausgleichen.',
      body2Prefix: 'Der Wert erreicht',
      body2Highlight: '100%',
      body2Suffix: 'sobald die linke und rechte Hälfte im Gleichgewicht sind.',
      gotIt: 'VERSTANDEN',
    },
  },
  balanceComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'BALANCE &\nAUSRICHTUNG',
    body: 'Visuelles Gewicht ist nicht dasselbe wie physisches Gewicht. Wenn Elemente so verteilt sind, dass sich keine Seite schwerer anfühlt, wirkt die Komposition stabil und professionell. Das Auge bewegt sich mühelos hindurch.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Professionelle Wirkung',
        body: 'Ausgewogene Layouts signalisieren Sorgfalt und Handwerk und stärken das Vertrauen der Betrachter.',
      },
      {
        title: 'Bessere Lesbarkeit',
        body: 'Gute Ausrichtung schafft visuelle Beziehungen, die Informationen leichter erfassbar machen.',
      },
      {
        title: 'Einfachere Navigation',
        body: 'Strukturierte Layouts helfen Nutzern, mühelos zu finden, was sie suchen.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
  contrast: {
    chapterEyebrow: 'KAPITEL III',
    chapterTitle: 'KONTRAST',
    scoreLabel: 'KONTRASTWERT',
    lowContrast: 'GERINGER KONTRAST',
    hint: 'Bringe jede kleine Form nah an eine große heran.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Kontrast',
      body: 'Ziehe jede kleine Form neben eine große. Kontrast funktioniert nur, wenn unterschiedlich große Elemente nah beieinander stehen. Der Vergleich erzeugt den visuellen Unterschied.',
      body2Prefix: 'Der Wert erreicht',
      body2Highlight: '100%',
      body2Suffix: 'sobald jede große Form eine kleine Partnerin in der Nähe hat.',
      gotIt: 'VERSTANDEN',
    },
  },
  contrastComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'KONTRAST',
    body: 'Unterschied macht Dinge sichtbar. Wenn Elemente klar voneinander unterscheidbar sind, verbessert Kontrast gleichzeitig Lesbarkeit, Zugänglichkeit und visuelle Hierarchie.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Leichteres Lesen',
        body: 'Klarer Kontrast zwischen Elementen reduziert die Augenbelastung und verbessert das Überfliegen von Inhalten.',
      },
      {
        title: 'Bessere Zugänglichkeit',
        body: 'Starker Kontrast sorgt dafür, dass Inhalte auch für sehbeeinträchtigte Nutzer lesbar bleiben.',
      },
      {
        title: 'Starke visuelle Hierarchie',
        body: 'Kontrastierende Größen, Farben und Gewichte lenken den Blick vom Wichtigsten zum Unwichtigsten.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
  repetition: {
    chapterEyebrow: 'KAPITEL IV',
    chapterTitle: 'WIEDERHOLUNG',
    scoreLabel: 'MUSTERWERT',
    noPattern: 'KEIN MUSTER',
    hint: 'Gruppiere jeden Formtyp für sich.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Wiederholung',
      scattered: 'VERSTREUT',
      grouped: 'GRUPPIERT',
      body: 'Ziehe die türkisen Kreise zusammen und die tonfarbenen Quadrate zusammen. Wiederholt sich dasselbe Element in einer Gruppe, erkennt der Betrachter darin Absicht genau dieses Erkennen erzeugt Wiederholung.',
      body2Prefix: 'Der Wert erreicht',
      body2Highlight: '100%',
      body2Suffix: 'sobald beide Familien eng gruppiert sind.',
      gotIt: 'VERSTANDEN',
    },
  },
  repetitionComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'WIEDERHOLUNG',
    body: 'Vertrautheit schafft Vertrauen. Wiederholen sich Farben, Formen und Abstände im gesamten Design, wirkt die Komposition einheitlich, und Nutzer lernen die visuelle Sprache schneller.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Stärkt den Wiedererkennungswert',
        body: 'Konsistente visuelle Elemente machen eine Marke über verschiedene Kontexte hinweg sofort erkennbar.',
      },
      {
        title: 'Verbessert die Benutzerfreundlichkeit',
        body: 'Nutzer lernen schnell, wo sich Dinge befinden und wie sie aussehen, was die Navigation beschleunigt.',
      },
      {
        title: 'Schafft Konsistenz',
        body: 'Wiederkehrende Muster verleihen Layouts ein poliertes, durchdachtes Erscheinungsbild.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
  proportion: {
    chapterEyebrow: 'KAPITEL V',
    chapterTitle: 'PROPORTION',
    scoreLabel: 'HIERARCHIEWERT',
    noHierarchy: 'KEINE HIERARCHIE',
    hint: 'Platziere die größte Form oben, die kleinste unten.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Proportion',
      mostImportant: 'Am wichtigsten',
      leastImportant: 'Am wenigsten wichtig',
      body: 'Größere Formen tragen mehr visuelles Gewicht. Der Betrachter sieht sie zuerst. Ziehe die größte Form nach oben und ordne die übrigen darunter in absteigender Größe an.',
      body2Prefix: 'Der Wert erreicht',
      body2Highlight: '100%',
      body2Suffix: 'sobald jede Form über allen kleineren Formen im Bereich liegt.',
      gotIt: 'VERSTANDEN',
    },
  },
  proportionComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'PROPORTION',
    body: 'Größe ist ein Signal. Größere Elemente verlangen von Natur aus mehr Aufmerksamkeit, weshalb Proportion einem Designer erlaubt, das Wichtigste zu kommunizieren, ohne ein einziges Wort zu benötigen.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Bessere Informationshierarchie',
        body: 'Proportion zeigt Betrachtern, welcher Inhalt primär und welcher sekundär ist.',
      },
      {
        title: 'Leichteres Überfliegen',
        body: 'Gut proportionierte Layouts lassen Nutzer schnell finden, was sie brauchen.',
      },
      {
        title: 'Ansprechendere Layouts',
        body: 'Unterschiedliche Proportionen erzeugen visuellen Rhythmus und verhindern Monotonie.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
  movement: {
    chapterEyebrow: 'KAPITEL VI',
    chapterTitle: 'BEWEGUNG',
    scoreLabel: 'FLUSSWERT',
    noFlow: 'KEIN FLUSS',
    hint: 'Platziere jede Form an einem Wegpunkt, um den Z-Lesepfad zu bilden.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Bewegung',
      zEnter: 'Blick beginnt\noben links',
      zTag: 'Z-MUSTER',
      zExit: 'Blick endet\nunten rechts',
      body: 'Im westlichen Kulturkreis scannt der Blick in einem Z oben links nach oben rechts, diagonal durch die Mitte, dann quer nach unten rechts. Die Pfeile auf der Fläche zeigen diesen Pfad.',
      body2Prefix: 'Platziere an jedem Wegpunkt eine Form, um die Pfeile aufleuchten zu lassen. Der Wert erreicht',
      body2Highlight: '100%',
      body2Suffix: 'sobald alle fünf Wegpunkte besetzt sind und das ganze Z leuchtet.',
      gotIt: 'VERSTANDEN',
    },
  },
  movementComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'BEWEGUNG',
    body: 'Das Auge steht nie still. Durch die bewusste Anordnung von Elementen lenkt ein Designer die Aufmerksamkeit von der Überschrift über unterstützende Details bis zum Handlungsaufruf und macht so aus einem Layout eine Geschichte.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Lenkt die Aufmerksamkeit auf natürliche Weise',
        body: 'Bewusster Fluss führt Nutzer ohne Verwirrung oder Anstrengung durch den Inhalt.',
      },
      {
        title: 'Verbessert das Storytelling',
        body: 'Eine sequenzielle Anordnung hilft dabei, einen klaren erzählerischen Bogen zu vermitteln.',
      },
      {
        title: 'Erhöht die Konversionsrate',
        body: 'Designs, die den Blick zu einem Handlungsaufruf führen, erzielen messbar bessere Ergebnisse.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
  whiteSpace: {
    chapterEyebrow: 'KAPITEL VII',
    chapterTitle: 'WEISSRAUM',
    scoreLabel: 'ÄHNLICHKEIT ZUR LÖSUNG',
    tooTight: 'ZU ENG',
    hint: 'Gib jedem Element Raum zum Atmen.',
    reset: 'ZURÜCKSETZEN',
    finish: 'FERTIG',
    hintSheet: {
      eyebrow: 'HINWEIS',
      title: 'Weißraum',
      body: 'Ziehe jede Form, bis alle fünf Raum zum Atmen haben. Keine zwei Elemente sollten sich bedrängen.',
      body2Prefix: 'Der Wert steigt auf',
      body2Highlight: '100%',
      body2Suffix: 'sobald jedes Formenpaar ausreichend weit auseinander liegt.',
      gotIt: 'VERSTANDEN',
    },
  },
  whiteSpaceComplete: {
    matchSuffix: '% ÜBEREINSTIMMUNG',
    levelComplete: 'LEVEL ABGESCHLOSSEN',
    principleTitle: 'WEISSRAUM',
    body: 'Die leere Fläche um und zwischen Elementen ist keine verschwendete Fläche. Wenn jede Form Raum zum Atmen bekommt, wirkt die Komposition ruhiger und jedes Element steht für sich.',
    effectsLabel: 'MÖGLICHE WIRKUNGEN',
    effects: [
      {
        title: 'Klarere Hierarchie',
        body: 'Trennung lässt das Auge Elemente mühelos gruppieren und einordnen.',
      },
      {
        title: 'Stärkerer Fokus',
        body: 'Leere um ein Objekt herum lenkt die Aufmerksamkeit direkt darauf.',
      },
      {
        title: 'Ruhigere, hochwertige Wirkung',
        body: 'Großzügiger Abstand wirkt durchdacht, ruhig und hochwertig.',
      },
    ],
    continueBtn: 'WEITER',
    replayBtn: 'LEVEL WIEDERHOLEN',
  },
};

export const translations = {en, de};
export type Language = keyof typeof translations;
