import type { ProjectId } from "@entities/project";
import { highlight, type Line } from "./highlight";

export type TermKind = "cmd" | "out" | "ok";

export interface Live {
  readonly product: ProjectId;
  readonly device: "desktop" | "mobile";
  readonly url: string;
}

export interface Scene {
  readonly project: string;
  readonly folder: string;
  readonly file: string;
  readonly lang: string;
  readonly lines: Line[];
  readonly term: readonly (readonly [TermKind, string])[];
  readonly live: Live;
}

const RELAY = `package outbox

func (r *Relay) Run(ctx context.Context) error {
	for {
		batch, err := r.store.Claim(ctx, 256)
		if err != nil {
			return fmt.Errorf("claim batch: %w", err)
		}
		for _, ev := range batch {
			if err := r.bus.Publish(ctx, ev); err != nil {
				r.store.Retry(ctx, ev.ID, backoff(ev.Attempt))
				continue
			}
			r.store.Ack(ctx, ev.ID)
		}
	}
}`;

const CHAT = `class ChatScreen extends ConsumerWidget {
  const ChatScreen({super.key, required this.chatId});

  final String chatId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final messages = ref.watch(messagesProvider(chatId));
    return messages.when(
      data: (list) => MessageList(items: list),
      loading: () => const ChatSkeleton(),
      error: (e, _) => RetryView(onRetry: () => ref.invalidate(messagesProvider)),
    );
  }
}`;

const HOME = `export default async function HomePage() {
  const cases = await cms.cases.list({ locale: "ru" });

  return (
    <main>
      <HeroScene model="/scene/core.glb" />
      <CaseGrid items={cases} />
      <ContactForm action={sendLead} />
    </main>
  );
}`;

export const SCENES: readonly Scene[] = [
  {
    project: "chat-service",
    folder: "internal/outbox",
    file: "relay.go",
    lang: "Go",
    lines: highlight(RELAY),
    term: [
      ["cmd", "go test ./internal/outbox/..."],
      ["ok", "ok   chat-service/internal/outbox   0.84s"],
      ["cmd", "git push origin main"],
      ["ok", "deploy   chat-service   prod   200 OK"],
    ],
    live: { product: "p2p", device: "desktop", url: "p2pchat.io" },
  },
  {
    project: "send-app",
    folder: "lib/chat",
    file: "chat_screen.dart",
    lang: "Dart",
    lines: highlight(CHAT),
    term: [
      ["cmd", "flutter test"],
      ["ok", "00:06 +42: All tests passed!"],
      ["cmd", "flutter build ipa --release"],
      ["ok", "uploaded to App Store Connect"],
    ],
    live: { product: "send", device: "mobile", url: "Send" },
  },
  {
    project: "mervey-site",
    folder: "app",
    file: "page.tsx",
    lang: "TypeScript JSX",
    lines: highlight(HOME),
    term: [
      ["cmd", "git push origin main"],
      ["out", "build    passed   41s"],
      ["ok", "deploy   mervey.io   200 OK"],
    ],
    live: { product: "mervey", device: "desktop", url: "mervey.io" },
  },
];
