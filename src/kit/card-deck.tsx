import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

/* Floating 3D card deck — three cards at different Z depths, tap to cycle.
   Uses generated macro photography as card art. */

const CARDS = [
  { src: '/images/hero-glyph.jpg', title: 'Glyph Array', sub: 'LED matrix', accent: true },
  { src: '/images/comp-dots.jpg', title: 'Dot Field', sub: 'Pixel grid', accent: false },
  { src: '/images/comp-aurora.jpg', title: 'Light Paint', sub: 'Aurora red', accent: false },
];

export default function CardDeck() {
  const [top, setTop] = useState(0);

  const cycle = () => { setTop((t) => (t + 1) % CARDS.length); sfx.click(); };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative grid place-items-center" style={{ width: 220, height: 170, perspective: 600 }}>
        <span className="pointer-events-none absolute bottom-4 h-8 w-36 rounded-[50%]"
          style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,.55), transparent 72%)', filter: 'blur(3px)' }} />

        {CARDS.map((card, i) => {
          const rel = (i - top + CARDS.length) % CARDS.length;
          const isTop = rel === 0;
          return (
            <button key={card.src} onClick={() => { if (isTop) cycle(); else setTop(i); sfx.click(); }}
              aria-label={card.title} aria-current={isTop}
              className="absolute overflow-hidden rounded-[18px] border transition-all duration-500"
              style={{
                width: 170, height: 118,
                transform: isTop
                  ? 'translateZ(46px) translateY(0) scale(1)'
                  : `translateZ(${rel === 1 ? 8 : -14}px) translateY(${rel * 9}px) scale(${1 - rel * 0.07}) rotate(${rel === 1 ? 2.4 : -2.4}deg)`,
                zIndex: CARDS.length - rel,
                opacity: rel > 1 ? 0.45 : 1,
                borderColor: isTop ? `color-mix(in srgb, ${ACC} 55%, transparent)` : 'rgba(255,255,255,.12)',
                boxShadow: isTop
                  ? `0 18px 42px -14px rgba(0,0,0,.85), 0 0 20px color-mix(in srgb, ${ACC} 25%, transparent)`
                  : '0 8px 22px -10px rgba(0,0,0,.7)',
                transitionTimingFunction: 'cubic-bezier(.34,1.35,.5,1)',
              }}>
              <img src={card.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 45%, rgba(0,0,0,.72))' }} />
              <div className="absolute bottom-2 left-2.5">
                <div className="text-[11px] font-medium text-white/95">{card.title}</div>
                <div className="font-mono text-[7.5px] uppercase tracking-[.14em]" style={{ color: card.accent ? ACC : 'rgba(255,255,255,.5)' }}>{card.sub}</div>
              </div>
              {isTop && <span className="absolute right-2.5 top-2.5 size-1.5 rounded-full led" />}
            </button>
          );
        })}
      </div>

      <div className="flex gap-1.5">
        {CARDS.map((c, i) => (
          <button key={c.src} onClick={() => { setTop(i); sfx.tick(); }} aria-label={`Go to ${c.title}`}
            className="h-1.5 rounded-full transition-all duration-300"
            style={{ width: i === top ? 20 : 7, background: i === top ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)' }} />
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'card-deck', title: '3D Card Deck', group: 'depth',
  desc: 'Three photo cards at different Z depths with rotation — tap the top card to cycle, or tap a lower card to raise it.',
  android: `@Composable
fun CardDeck() {
    var top by remember { mutableIntStateOf(0) }
    Box(Modifier.size(220.dp, 170.dp), contentAlignment = Alignment.Center) {
        cards.forEachIndexed { i, card ->
            val rel = (i - top + cards.size) % cards.size
            Box(Modifier.graphicsLayer {
                translationZ = if (rel == 0) 46.dp.toPx() else (8 - rel * 11).dp.toPx()
                translationY = rel * 9.dp.toPx()
                scaleX = 1 - rel * .07f; scaleY = scaleX
                rotationZ = if (rel == 1) 2.4f else if (rel == 2) -2.4f else 0f
                alpha = if (rel > 1) .45f else 1f
            }.size(170.dp, 118.dp).clip(RoundedCornerShape(18.dp))
                .border(1.dp, if (rel == 0) Accent else Color.White.copy(.12f), RoundedCornerShape(18.dp))
                .clickable { top = (top + 1) % cards.size })) {
                Image(painter = painterResource(card.res), null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            }
        }
    }
}`,
  ios: `struct CardDeck: View {
    @State private var top = 0
    var body: some View {
        ZStack {
            ForEach(Array(cards.enumerated()), id: \\.offset) { i, card in
                let rel = (i - top + cards.count) % cards.count
                CardArt(card).frame(width: 170, height: 118)
                    .scaleEffect(1 - CGFloat(rel) * 0.07)
                    .offset(y: CGFloat(rel) * 9)
                    .rotationEffect(.degrees(rel == 1 ? 2.4 : rel == 2 ? -2.4 : 0))
                    .zIndex(Double(cards.count - rel))
                    .opacity(rel > 1 ? 0.45 : 1)
                    .onTapGesture { withAnimation(.spring(duration: 0.5, bounce: 0.3)) { top = (top + 1) % cards.count } }
            }
        }
        .frame(width: 220, height: 170)
        .sensoryFeedback(.impact(weight: .medium), trigger: top)
    }
}`,
};
