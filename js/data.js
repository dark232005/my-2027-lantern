/* ============================================================
   Default wishes, promises, notes & vibe presets
   Exact copy matched from screenshots (default = romantic)
   ============================================================ */

export const VIBE_PRESETS = {
  romantic: {
    label: 'Partner',
    openingLine: 'I wanted to be the first to wish you this year, because my 2027 starts with you.',
    noteTemplate: (to) =>
      `${to}, thank you for making 2026 so happy.\nLoving you is my favourite thing in the world.\nIn 2027 I just want more of us: same love, and me right next to you.`,
    psLine: 'P.S. I sent three more wishes up with it, just for you.',
    toastSub: 'And to every dream\nI have for us in 2027.',
    finaleGold: 'You are my love.',
    finaleClosing: 'Walking into 2027 by your side\nis the best thing on my list.',
    wishCategories: [
      {
        id: 'peace',
        label: 'PEACE & LOVE',
        options: [
          'Blessed with peace and love',
          'A calm and peaceful heart',
          'Peace in every single day',
        ],
      },
      {
        id: 'success',
        label: 'SUCCESS & HEALTH',
        options: [
          'Success in all you do',
          'Every dream come true',
          'Good health all year',
        ],
      },
      {
        id: 'joy',
        label: 'JOY',
        options: [
          'Joy in every little thing you do',
          'Joy in all the big and small',
          'A smile in each and every day',
        ],
      },
    ],
    promiseCategories: [
      {
        id: 'choosing',
        label: 'CHOOSING YOU',
        options: [
          'Choosing you, every day',
          'Putting you first, always',
          'Showing up, every day',
        ],
      },
      {
        id: 'close',
        label: 'BEING CLOSE',
        options: [
          'Holding your hand, always',
          'Listening to you, always',
          'Calling you first, always',
        ],
      },
      {
        id: 'cheering',
        label: 'CHEERING YOU ON',
        options: [
          'Cheering loudest for you',
          'Your biggest fan, always',
          'Believing in you, always',
        ],
      },
    ],
  },

  friend: {
    label: 'Bestie',
    openingLine: 'I wanted to be the first to wish you this year, because my 2027 is better with you in it.',
    noteTemplate: (to) =>
      `${to}, thank you for every laugh and late-night talk in 2026.\nHaving you in my corner is the best gift.\nIn 2027 I just want more adventures, chaos, and memories with you.`,
    psLine: 'P.S. I sent three more wishes up with it, just for you.',
    toastSub: 'And to every wild plan\nwe’ll pull off in 2027.',
    finaleGold: 'You are my favorite person.',
    finaleClosing: 'Walking into 2027 with my best friend\nis the best thing on my list.',
    wishCategories: [
      {
        id: 'peace',
        label: 'PEACE & VIBE',
        options: [
          'Blessed with peace and good vibes',
          'Calm mornings and cozy nights',
          'Good energy in every room',
        ],
      },
      {
        id: 'success',
        label: 'WINS & HEALTH',
        options: [
          'Success in all you do',
          'Every big dream unlocked',
          'Good health all year long',
        ],
      },
      {
        id: 'joy',
        label: 'JOY & LAUGHS',
        options: [
          'Unstoppable laughter every week',
          'Joy in all the big and small',
          'Trips we’ll talk about forever',
        ],
      },
    ],
    promiseCategories: [
      {
        id: 'choosing',
        label: 'ALWAYS THERE',
        options: [
          'Picking up your call, always',
          'Showing up when it counts',
          'Having your back, no matter what',
        ],
      },
      {
        id: 'close',
        label: 'MAKING MEMORIES',
        options: [
          'Planning more spontaneous trips',
          'Sharing memes every single day',
          'Never missing your big moments',
        ],
      },
      {
        id: 'cheering',
        label: 'CHEERING YOU ON',
        options: [
          'Cheering loudest for you',
          'Hype squad president, always',
          'Reminding you how awesome you are',
        ],
      },
    ],
  },

  family: {
    label: 'Family',
    openingLine: 'I wanted to be the first to wish you this year, because home feels like wherever you are.',
    noteTemplate: (to) =>
      `${to}, thank you for filling 2026 with so much warmth and care.\nI’m endlessly grateful to have you in my life.\nIn 2027 I wish you light, health, and every happiness you deserve.`,
    psLine: 'P.S. I sent three more wishes up with it, just for you.',
    toastSub: 'And to every happy gathering\nwaiting for us in 2027.',
    finaleGold: 'You are my blessing.',
    finaleClosing: 'Walking into 2027 grateful for you\nis the best thing on my list.',
    wishCategories: [
      {
        id: 'peace',
        label: 'PEACE & LOVE',
        options: [
          'Blessed with peace and love',
          'A calm and restful year ahead',
          'Warmth in every single day',
        ],
      },
      {
        id: 'success',
        label: 'HEALTH & HAPPINESS',
        options: [
          'Good health all year long',
          'Success in all you do',
          'Ease and grace in every step',
        ],
      },
      {
        id: 'joy',
        label: 'JOY',
        options: [
          'Joy in every little thing you do',
          'More family dinners and smiles',
          'Reasons to celebrate every month',
        ],
      },
    ],
    promiseCategories: [
      {
        id: 'choosing',
        label: 'BEING PRESENT',
        options: [
          'Calling more often, always',
          'Making time to visit you',
          'Listening with my whole heart',
        ],
      },
      {
        id: 'close',
        label: 'CARING',
        options: [
          'Being right there when you need me',
          'Saving all my best stories for you',
          'Cherishing every moment together',
        ],
      },
      {
        id: 'cheering',
        label: 'CHEERING YOU ON',
        options: [
          'Always proud of everything you do',
          'Cheering loudest for you',
          'Bringing more laughter home',
        ],
      },
    ],
  },
};

export const PHOTO_CAPTIONS = [
  'Moment 01 ✨',
  'Moment 02 🏮',
  'Moment 03 💫',
];

/**
 * Generates 3 gorgeous night-sky / polaroid sample artworks as data URLs
 * so users can test the complete photo manifestation flow instantly.
 */
export function generateSamplePhotos() {
  const specs = [
    { title: 'Midnight', sub: 'Sky Lanterns', c1: '#231043', c2: '#6b328f', c3: '#f7c976', glyph: 'lantern' },
    { title: 'Golden', sub: 'Firework Skies', c1: '#1a0c38', c2: '#8a2f63', c3: '#ffd79a', glyph: 'spark' },
    { title: 'Together', sub: 'More of 2027', c1: '#1f103d', c2: '#553294', c3: '#f6d4a8', glyph: 'hearts' },
  ];

  return specs.map((s) => {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 480;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 480, 480);
    grad.addColorStop(0, s.c1);
    grad.addColorStop(0.55, s.c2);
    grad.addColorStop(1, '#120726');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 480);

    // Glow
    const rad = ctx.createRadialGradient(240, 210, 20, 240, 210, 220);
    rad.addColorStop(0, 'rgba(255, 220, 145, 0.55)');
    rad.addColorStop(1, 'rgba(255, 220, 145, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 480, 480);

    // Stars
    for (let i = 0; i < 42; i++) {
      const x = (i * 97 + 41) % 480;
      const y = (i * 173 + 29) % 420;
      const r = (i % 3) + 1.1;
      ctx.fillStyle = `rgba(255, 244, 214, ${0.4 + (i % 5) * 0.12})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center motif
    ctx.save();
    ctx.translate(240, 205);
    if (s.glyph === 'lantern') {
      ctx.fillStyle = '#f8c56b';
      ctx.shadowColor = '#ffbe55';
      ctx.shadowBlur = 32;
      roundRect(ctx, -56, -72, 112, 140, 22);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#c45b38';
      drawHeart(ctx, 0, -4, 28);
      ctx.fill();
      ctx.fillStyle = '#fff6cf';
      ctx.beginPath();
      ctx.ellipse(0, 68, 36, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.glyph === 'spark') {
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24;
        const len = i % 2 === 0 ? 96 : 62;
        ctx.strokeStyle = i % 2 === 0 ? '#ffe7a6' : '#ff9ec7';
        ctx.lineWidth = i % 2 === 0 ? 4 : 2.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 18, Math.sin(ang) * 18);
        ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffd996';
      ctx.shadowColor = '#ffd996';
      ctx.shadowBlur = 24;
      drawHeart(ctx, -26, 6, 36);
      ctx.fill();
      ctx.fillStyle = '#ffb5d0';
      drawHeart(ctx, 30, -18, 28);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#fff6dc';
    ctx.textAlign = 'center';
    ctx.font = 'italic 600 44px Georgia, serif';
    ctx.fillText(s.title, 240, 368);
    ctx.fillStyle = 'rgba(255, 232, 184, 0.85)';
    ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText(s.sub.toUpperCase(), 240, 408);

    return c.toDataURL('image/jpeg', 0.8);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.45);
  ctx.bezierCurveTo(x - size * 1.1, y - size * 0.3, x - size * 0.55, y - size * 1.05, x, y - size * 0.4);
  ctx.bezierCurveTo(x + size * 0.55, y - size * 1.05, x + size * 1.1, y - size * 0.3, x, y + size * 0.45);
  ctx.closePath();
}
