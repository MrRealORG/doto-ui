import { useState } from 'react';
import { Heart } from 'lucide-react';
import { ACC, FAINT, tint } from './tokens';
import type { KitMeta } from './registry';

export default function LikeBurst() {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(2481);
  const [burst, setBurst] = useState(0);
  const [dir, setDir] = useState<'up' | 'down'>('up');

  const toggle = () => {
    setDir(liked ? 'down' : 'up');
    setCount((c) => c + (liked ? -1 : 1));
    if (!liked) { setBurst((b) => b + 1); navigator.vibrate?.(10); }
    setLiked(!liked);
  };

  return (
    <div className="flex items-center gap-5">
      <button onClick={toggle} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'}
        className="relative grid size-[64px] place-items-center rounded-full transition-[transform,background-color] duration-300 active:scale-90"
        style={{ background: liked ? tint(ACC, 14) : FAINT }}>
        {liked && burst > 0 && (
          <span key={burst} className="pointer-events-none absolute inset-0" aria-hidden>
            <span className="absolute inset-0 rounded-full" style={{ boxShadow: `0 0 0 2px ${ACC}`, animation: 'ring-out .55s cubic-bezier(.16,1,.3,1) both' }} />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2, d = i % 2 ? 40 : 32;
              return (
                <span key={i} className="absolute left-1/2 top-1/2 rounded-full"
                  style={{
                    width: i % 2 ? 5 : 7, height: i % 2 ? 5 : 7, margin: i % 2 ? -2.5 : -3.5,
                    background: i % 3 === 0 ? 'var(--fg)' : ACC,
                    ['--bx' as string]: `${(Math.cos(a) * d).toFixed(1)}px`, ['--by' as string]: `${(Math.sin(a) * d).toFixed(1)}px`,
                    animation: 'burst .62s cubic-bezier(.2,.8,.3,1) both',
                  }} />
              );
            })}
          </span>
        )}
        <Heart key={liked ? 'on' : 'off'} size={26} strokeWidth={liked ? 0 : 2}
          fill={liked ? ACC : 'none'} className={liked ? 'morph-in' : ''} style={{ color: liked ? ACC : undefined }} />
      </button>
      <div>
        <div className="relative h-[30px] overflow-hidden font-dot text-[27px] leading-[30px] tabular-nums">
          <span key={count} className="block" style={{ animation: `${dir === 'up' ? 'rollUp' : 'rollDown'} .42s cubic-bezier(.16,1,.3,1) both` }}>
            {count.toLocaleString()}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[.22em] opacity-40">likes</span>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'like-burst', title: 'Like Burst', group: 'feedback',
  desc: 'Twelve dots burst from the heart; the counter rolls up or down to match.',
  android: `@Composable
fun LikeBurst() {
    var liked by remember { mutableStateOf(false) }
    var count by remember { mutableIntStateOf(2481) }
    val burst = remember { Animatable(0f) }
    LaunchedEffect(liked) { if (liked) { burst.snapTo(0f); burst.animateTo(1f, tween(620, easing = FastOutSlowInEasing)) } }
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(64.dp).clip(CircleShape).background(if (liked) Accent.copy(0.14f) else fg.copy(0.08f))
            .clickable { liked = !liked; count += if (liked) 1 else -1 }
            .drawBehind {
                if (liked && burst.value < 1f) repeat(12) { i ->
                    val a = i / 12f * 2 * PI; val d = (if (i % 2 == 0) 32 else 40).dp.toPx() * burst.value
                    drawCircle(if (i % 3 == 0) Color.White else Accent, 3.dp.toPx() * (1 - burst.value),
                        center + Offset(cos(a).toFloat() * d, sin(a).toFloat() * d))
                }
            }, contentAlignment = Alignment.Center) {
            Icon(if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, null, tint = if (liked) Accent else fg)
        }
        AnimatedContent(count, transitionSpec = { slideInVertically { it } togetherWith slideOutVertically { -it } }) {
            Text("%,d".format(it), fontFamily = DotMatrix, fontSize = 27.sp, modifier = Modifier.padding(start = 20.dp)) }
    }
}`,
  ios: `struct LikeBurst: View {
    @State private var liked = false
    @State private var count = 2481
    var body: some View {
        HStack(spacing: 20) {
            Button {
                liked.toggle(); count += liked ? 1 : -1
            } label: {
                Image(systemName: liked ? "heart.fill" : "heart").font(.system(size: 24))
                    .foregroundStyle(liked ? .red : .primary)
                    .symbolEffect(.bounce, value: liked)
                    .frame(width: 64, height: 64)
                    .background(liked ? Color.red.opacity(0.14) : .primary.opacity(0.08), in: Circle())
                    .overlay { if liked { BurstDots().transition(.identity) } }
            }.buttonStyle(.plain)
            Text(count.formatted()).font(.custom("Doto", size: 27)).contentTransition(.numericText(value: Double(count)))
        }
        .animation(.spring(duration: 0.42), value: count)
        .sensoryFeedback(.impact(weight: .light), trigger: liked)
    }
}`,
};
