import type { Localized } from "@shared/i18n";
import type { NodeId } from "./graph";

export interface RouteStop {
  readonly at: NodeId;
  readonly also?: NodeId;
  readonly say: Localized;
}

export const RETURN_PATH =
  "M838 296H826Q815 296 815 307V423Q815 434 804 434H436Q425 434 425 423V247Q425 236 414 236H402";

export const ROUTE: readonly RouteStop[] = [
  {
    at: "app",
    say: { ru: "Сообщение уходит из приложения на Flutter", en: "The message leaves the Flutter app" },
  },
  {
    at: "gw",
    say: {
      ru: "API gateway принимает его по WebSocket и передаёт сервису",
      en: "The API gateway takes it over WebSocket and hands it to the service",
    },
  },
  {
    at: "chat",
    say: {
      ru: "chat-service сохраняет сообщение и событие в outbox одной транзакцией",
      en: "chat-service saves the message and an outbox event in one transaction",
    },
  },
  {
    at: "kafka",
    say: {
      ru: "Событие попадает в Kafka: порядок сохранён, при сбое будет повтор",
      en: "The event reaches Kafka: order is kept, a failure means a retry",
    },
  },
  {
    at: "redis",
    also: "scylla",
    say: {
      ru: "ScyllaDB хранит историю, Redis рассылает новость по серверам",
      en: "ScyllaDB keeps the history, Redis spreads the news across servers",
    },
  },
  {
    at: "gw",
    say: {
      ru: "Gateway находит собеседника на открытом соединении",
      en: "The gateway finds the other person on an open connection",
    },
  },
  {
    at: "app",
    say: { ru: "Доставлено", en: "Delivered" },
  },
];
