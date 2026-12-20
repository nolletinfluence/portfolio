import { highlight, type Line } from "./highlight";

export type TermKind = "cmd" | "out" | "ok";

export interface Scene {
  readonly project: string;
  readonly folder: string;
  readonly file: string;
  readonly lang: string;
  readonly lines: Line[];
  readonly term: readonly (readonly [TermKind, string])[];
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

const WALLET = `export default async function WalletPage() {
  const balances = await api.wallet.balances();

  return (
    <Screen title="Wallet">
      {balances.map((b) => (
        <AssetRow key={b.chain} chain={b.chain} amount={b.amount} />
      ))}
    </Screen>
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
    ],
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
    ],
  },
  {
    project: "p2pchat-web",
    folder: "app/wallet",
    file: "page.tsx",
    lang: "TypeScript JSX",
    lines: highlight(WALLET),
    term: [
      ["cmd", "git push origin main"],
      ["out", "build    passed   41s"],
      ["out", "test     passed   1m 12s"],
      ["ok", "deploy   prod   200 OK"],
    ],
  },
];
